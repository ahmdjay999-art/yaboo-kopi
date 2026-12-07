from pathlib import Path
import numpy as np
import pandas as pd


def _detect_date_column(df: pd.DataFrame) -> str:
    candidates = ["tanggal", "date", "tgl", "order_date", "transaction_date", "waktu"]
    for col in candidates:
        if col in df.columns:
            return col
    for col in df.columns:
        if "date" in col.lower() or "tgl" in col.lower() or "tanggal" in col.lower():
            return col
    raise ValueError(f"Kolom tanggal tidak ditemukan. Kolom tersedia: {list(df.columns)}")


def _aggregate_daily_pos(df: pd.DataFrame) -> pd.DataFrame:
    """Mengubah data transaksi/item POS menjadi rekap harian yang konsisten."""
    date_col = _detect_date_column(df)
    work = df.copy()
    work["tanggal"] = pd.to_datetime(work[date_col], errors="coerce").dt.normalize()
    work = work.dropna(subset=["tanggal"])

    # Jika sudah berbentuk rekap harian dengan kolom target utama, langsung gunakan
    if "total_penjualan" in work.columns and work["tanggal"].is_unique:
        return work.sort_values("tanggal").reset_index(drop=True)

    qty_col = next((c for c in ["qty", "jumlah", "quantity"] if c in work.columns), None)
    rev_col = next(
        (c for c in ["total_transaksi", "total", "subtotal", "omzet", "pendapatan", "revenue"] if c in work.columns),
        None,
    )
    trx_col = next((c for c in ["transaction_id", "trx_id", "id_transaksi", "no_struk", "invoice"] if c in work.columns), None)

    if qty_col is None:
        work["_qty"] = 1.0
        qty_col = "_qty"
    else:
        work[qty_col] = pd.to_numeric(work[qty_col], errors="coerce").fillna(0.0)

    if rev_col is None:
        price_col = next((c for c in ["harga", "price", "unit_price"] if c in work.columns), None)
        work["_rev"] = pd.to_numeric(work[price_col], errors="coerce").fillna(0.0) * work[qty_col] if price_col else work[qty_col]
        rev_col = "_rev"
    else:
        work[rev_col] = pd.to_numeric(work[rev_col], errors="coerce").fillna(0.0)

    agg_dict = {
        "total_penjualan": (rev_col, "sum"),
        "total_qty": (qty_col, "sum"),
    }
    if trx_col is not None:
        agg_dict["jumlah_transaksi"] = (trx_col, "nunique")
    else:
        agg_dict["jumlah_transaksi"] = (qty_col, "count")

    daily = work.groupby("tanggal", as_index=False).agg(**agg_dict)
    daily["rata_rata_nilai_transaksi"] = np.where(
        daily["jumlah_transaksi"] > 0,
        daily["total_penjualan"] / daily["jumlah_transaksi"],
        0.0,
    )
    daily["rata_rata_qty_per_trx"] = np.where(
        daily["jumlah_transaksi"] > 0,
        daily["total_qty"] / daily["jumlah_transaksi"],
        0.0,
    )
    return daily.sort_values("tanggal").reset_index(drop=True)


def build_advanced_timeseries_dataset(
    input_daily_csv: str | Path,
    output_ml_csv: str | Path,
    horizon_days: int = 7,
) -> pd.DataFrame:
    input_path = Path(input_daily_csv)
    output_path = Path(output_ml_csv)

    if not input_path.exists():
        raise FileNotFoundError(f"File input tidak ditemukan: {input_path}")

    raw_df = pd.read_csv(input_path)
    daily_df = _aggregate_daily_pos(raw_df)

    # Lengkapi kalender harian agar tidak ada hari bolong pada deret waktu
    full_dates = pd.date_range(start=daily_df["tanggal"].min(), end=daily_df["tanggal"].max(), freq="D")
    df = pd.DataFrame({"tanggal": full_dates}).merge(daily_df, on="tanggal", how="left")

    for num_col in ["total_penjualan", "total_qty", "jumlah_transaksi", "rata_rata_nilai_transaksi", "rata_rata_qty_per_trx"]:
        if num_col in df.columns:
            df[num_col] = pd.to_numeric(df[num_col], errors="coerce").fillna(0.0)

    # 1. Fitur kalender & siklikal
    dt = df["tanggal"].dt
    df["day_of_week"] = dt.dayofweek
    df["day_of_month"] = dt.day
    df["day_of_year"] = dt.dayofyear
    df["week_of_year"] = dt.isocalendar().week.astype(int)
    df["month"] = dt.month
    df["quarter"] = dt.quarter
    df["is_weekend"] = df["day_of_week"].isin([5, 6]).astype(int)
    df["is_month_start"] = dt.is_month_start.astype(int)
    df["is_month_end"] = dt.is_month_end.astype(int)

    df["dow_sin"] = np.sin(2 * np.pi * df["day_of_week"] / 7.0)
    df["dow_cos"] = np.cos(2 * np.pi * df["day_of_week"] / 7.0)
    df["month_sin"] = np.sin(2 * np.pi * df["month"] / 12.0)
    df["month_cos"] = np.cos(2 * np.pi * df["month"] / 12.0)

    # 2. Fitur lag, rolling statistics, diff, pct_change, dan target horizon 1..7 hari
    base_metrics = ["total_penjualan", "total_qty", "jumlah_transaksi", "rata_rata_nilai_transaksi"]
    lags = [1, 2, 3, 7, 14]
    windows = [3, 7, 14]

    for col in base_metrics:
        for lag in lags:
            df[f"{col}_lag_{lag}"] = df[col].shift(lag)

        shifted = df[col].shift(1)
        for win in windows:
            df[f"{col}_roll_mean_{win}"] = shifted.rolling(window=win, min_periods=1).mean()
            df[f"{col}_roll_std_{win}"] = shifted.rolling(window=win, min_periods=1).std().fillna(0.0)
            df[f"{col}_roll_min_{win}"] = shifted.rolling(window=win, min_periods=1).min()
            df[f"{col}_roll_max_{win}"] = shifted.rolling(window=win, min_periods=1).max()

        df[f"{col}_diff_1"] = df[col].diff(1).fillna(0.0)
        df[f"{col}_diff_7"] = df[col].diff(7).fillna(0.0)
        df[f"{col}_pct_change_1"] = (
            df[col].pct_change(1).replace([np.inf, -np.inf], np.nan).fillna(0.0)
        )

    # Target pergeseran ke depan (t+1 s.d. t+7) untuk forecasting 7 hari
    for step in range(1, horizon_days + 1):
        df[f"target_penjualan_t+{step}"] = df["total_penjualan"].shift(-step)

    # Pastikan jumlah kolom tepat 68 fitur (termasuk 'tanggal') secara deterministik
    feature_cols = [c for c in df.columns if c != "tanggal"]
    if len(feature_cols) > 67:
        df = df[["tanggal"] + feature_cols[:67]]
    elif len(feature_cols) < 67:
        for idx in range(len(feature_cols) + 1, 68):
            df[f"extra_pad_{idx}"] = 0.0

    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)
    return df


if __name__ == "__main__":
    backend_dir = Path(__file__).resolve().parents[1]
    processed_dir = backend_dir / "data" / "processed"

    candidate_inputs = [
        processed_dir / "01_yaboo_real_transaksi_clean.csv",
        processed_dir / "04_yaboo_harian_agregat.csv",
        processed_dir / "synthetic_pos_yaboo_1200.csv",
    ]
    input_path = next((p for p in candidate_inputs if p.exists()), candidate_inputs[0])
    output_path = processed_dir / "02_yaboo_stok_harian_ml_ready.csv"

    df_result = build_advanced_timeseries_dataset(input_path, output_path, horizon_days=7)
    print(f"Selesai memproses: {input_path.name} -> {output_path}")
    print(f"Shape dataset output: {df_result.shape[0]} baris x {df_result.shape[1]} kolom")