from __future__ import annotations

from pathlib import Path
import re
from typing import Any

import numpy as np
import pandas as pd


RECIPE_KEYWORDS: dict[str, list[str]] = {
    "kopi_susu": ["kopi susu", "kopsus", "latte", "aren"],
    "americano_espresso": ["americano", "espresso", "long black"],
    "matcha": ["matcha", "greentea", "green tea"],
    "coklat_non_kopi": ["coklat", "chocolate", "cocoa", "red velvet", "taro", "strawberry"],
    "snack_makanan": ["croissant", "cake", "cheesecuit", "rot", "kentang", "dimsum", "snack"],
}

COLUMN_ALIASES: dict[str, list[str]] = {
    "transaction_id": ["transaction_id", "trx_id", "id_transaksi", "no_struk", "struk", "invoice", "kode_transaksi", "order_id"],
    "tanggal": ["tanggal", "date", "tgl", "order_date", "transaction_date", "waktu", "timestamp", "created_at"],
    "jam": ["jam", "time", "hour", "pukul", "waktu_transaksi"],
    "menu": ["menu", "produk", "product", "product_name", "nama_produk", "item", "nama_item", "barang"],
    "qty": ["qty", "jumlah", "quantity", "kuantitas", "pcs"],
    "harga": ["harga", "price", "unit_price", "harga_satuan", "rate"],
    "total_transaksi": ["total_transaksi", "total", "subtotal", "grand_total", "omzet", "pendapatan", "revenue", "amount"],
    "metode_bayar": ["metode_bayar", "payment_method", "pembayaran", "metode", "channel"],
}

PII_PATTERNS: list[str] = [
    "customer", "pelanggan", "nama_pembeli", "buyer", "phone", "hp",
    "telepon", "wa", "whatsapp", "email", "alamat", "address", "nik", "member_id",
]


class YabooPOSPreprocessor:
    def __init__(self, quality_threshold: float = 0.85) -> None:
        self.quality_threshold = quality_threshold
        self.last_quality_score: float = 0.0

    def load_pos_file(self, filepath: str | Path) -> pd.DataFrame:
        path = Path(filepath)
        if not path.exists():
            raise FileNotFoundError(f"File POS tidak ditemukan: {path}")

        suffix = path.suffix.lower()
        if suffix in {".xlsx", ".xls"}:
            return pd.read_excel(path, sheet_name=0)
        if suffix == ".csv":
            return pd.read_csv(path)
        raise ValueError(f"Format file tidak didukung: {suffix}")

    def _standardize_columns(self, df: pd.DataFrame) -> pd.DataFrame:
        work = df.copy()
        normalized_map: dict[str, str] = {}

        for col in work.columns:
            clean_col = re.sub(r"[^a-z0-9]+", "_", str(col).strip().lower()).strip("_")
            normalized_map[col] = clean_col

        work = work.rename(columns=normalized_map)

        # Hapus kolom yang berpotensi mengandung PII
        pii_cols = [
            col for col in work.columns
            if any(pat in col for pat in PII_PATTERNS)
        ]
        if pii_cols:
            work = work.drop(columns=pii_cols, errors="ignore")

        # Petakan alias ke nama kolom standar
        rename_target: dict[str, str] = {}
        for standard_name, aliases in COLUMN_ALIASES.items():
            if standard_name in work.columns:
                continue
            for alias in aliases:
                if alias in work.columns:
                    rename_target[alias] = standard_name
                    break

        work = work.rename(columns=rename_target)
        return work

    def _detect_recipe_group(self, menu_name: Any) -> str:
        text = str(menu_name or "").lower()
        for group, keywords in RECIPE_KEYWORDS.items():
            if any(kw in text for kw in keywords):
                return group
        return "lainnya"

    def clean_and_validate(self, raw_df: pd.DataFrame) -> pd.DataFrame:
        if raw_df is None or raw_df.empty:
            raise ValueError("DataFrame POS kosong.")

        df = self._standardize_columns(raw_df)

        # Pastikan kolom tanggal tersedia
        if "tanggal" not in df.columns:
            for col in df.columns:
                if "tgl" in col or "date" in col or "tanggal" in col or "waktu" in col:
                    df["tanggal"] = df[col]
                    break
        if "tanggal" not in df.columns:
            raise KeyError(f"Kolom tanggal tidak ditemukan. Kolom tersedia: {list(df.columns)}")

        parsed_dt = pd.to_datetime(df["tanggal"], errors="coerce")
        df["tanggal"] = parsed_dt.dt.normalize()

        if "jam" not in df.columns:
            extracted_time = parsed_dt.dt.strftime("%H:%M:%S")
            df["jam"] = extracted_time.where(parsed_dt.dt.hour.notna(), "12:00:00")
        else:
            df["jam"] = df["jam"].fillna("12:00:00").astype(str).str.strip()

        if "menu" not in df.columns:
            df["menu"] = "Menu Umum"
        else:
            df["menu"] = df["menu"].fillna("Menu Umum").astype(str).str.strip()

        if "qty" not in df.columns:
            df["qty"] = 1
        df["qty"] = pd.to_numeric(df["qty"], errors="coerce").fillna(1).clip(lower=0)

        if "harga" not in df.columns:
            df["harga"] = 0.0
        df["harga"] = pd.to_numeric(df["harga"], errors="coerce").fillna(0.0).clip(lower=0.0)

        if "total_transaksi" not in df.columns:
            df["total_transaksi"] = df["qty"] * df["harga"]
        else:
            df["total_transaksi"] = pd.to_numeric(df["total_transaksi"], errors="coerce")
            missing_total = df["total_transaksi"].isna()
            df.loc[missing_total, "total_transaksi"] = df.loc[missing_total, "qty"] * df.loc[missing_total, "harga"]
            df["total_transaksi"] = df["total_transaksi"].clip(lower=0.0)

        if "transaction_id" not in df.columns:
            df["transaction_id"] = [f"TRX-{i + 1:05d}" for i in range(len(df))]
        else:
            df["transaction_id"] = df["transaction_id"].fillna("").astype(str).str.strip()
            empty_trx = df["transaction_id"] == ""
            df.loc[empty_trx, "transaction_id"] = [
                f"TRX-{i + 1:05d}" for i in range(int(empty_trx.sum()))
            ]

        if "metode_bayar" not in df.columns:
            df["metode_bayar"] = "Kasir"
        else:
            df["metode_bayar"] = df["metode_bayar"].fillna("Kasir").astype(str).str.strip()

        df["kategori_resep"] = df["menu"].apply(self._detect_recipe_group)

        # Hitung skor kualitas data berdasarkan kelengkapan tanggal, menu, dan nilai transaksi valid
        valid_mask = (
            df["tanggal"].notna()
            & (df["menu"].str.len() > 0)
            & ((df["total_transaksi"] > 0) | (df["qty"] > 0))
        )
        self.last_quality_score = float(valid_mask.mean()) if len(df) > 0 else 0.0

        if self.last_quality_score < self.quality_threshold:
            raise ValueError(
                f"Kualitas data di bawah ambang batas ({self.last_quality_score:.2%} < {self.quality_threshold:.0%})."
            )

        cleaned = df[valid_mask].copy()
        cleaned = cleaned.sort_values(["tanggal", "transaction_id"]).reset_index(drop=True)
        cleaned["tanggal"] = cleaned["tanggal"].dt.strftime("%Y-%m-%d")

        ordered_cols = [
            "transaction_id",
            "tanggal",
            "jam",
            "menu",
            "kategori_resep",
            "qty",
            "harga",
            "total_transaksi",
            "metode_bayar",
        ]
        extra_cols = [c for c in cleaned.columns if c not in ordered_cols]
        return cleaned[ordered_cols + extra_cols]


if __name__ == "__main__":
    base_backend_dir = Path(__file__).resolve().parents[1]
    raw_dir = base_backend_dir / "data" / "raw"
    processed_dir = base_backend_dir / "data" / "processed"
    processed_dir.mkdir(parents=True, exist_ok=True)

    candidate_raw_files = [
        raw_dir / "rekap_per_transaksi_2026-11-23.xlsx",
        raw_dir / "rekap_per_produk_2026-11-23.xlsx",
    ]
    raw_excel_path = next((p for p in candidate_raw_files if p.exists()), candidate_raw_files[0])

    print(f"Membaca berkas POS asli Yaboo Kopi: {raw_excel_path}")
    processor = YabooPOSPreprocessor(quality_threshold=0.85)
    raw_pos = processor.load_pos_file(raw_excel_path)
    clean_pos = processor.clean_and_validate(raw_pos)

    output_clean_csv = processed_dir / "01_yaboo_real_transaksi_clean.csv"
    clean_pos.to_csv(output_clean_csv, index=False)

    print(f"Skor kualitas data : {processor.last_quality_score:.2%}")
    print(f"Total baris bersih : {len(clean_pos)}")
    print(f"Tersimpan ke       : {output_clean_csv}")