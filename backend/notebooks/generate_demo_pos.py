import os
import random
from datetime import datetime, timedelta
import pandas as pd

# Seed agar hasil demo konsisten & mudah dipresentasikan
random.seed(42)

# Menu asli Yaboo Kopi (sesuai katalog Santai Scale)
MENU_ITEMS = [
    {"nama_produk": "Aren", "harga": 13000, "bobot": 0.30},
    {"nama_produk": "Ice Kopsu", "harga": 15000, "bobot": 0.25},
    {"nama_produk": "Caramel", "harga": 15000, "bobot": 0.18},
    {"nama_produk": "Butterscotch Seasalt", "harga": 18000, "bobot": 0.15},
    {"nama_produk": "Eskopi Alcho", "harga": 18000, "bobot": 0.12},
]

# Simpan di backend/data/demo/ (relatif dari root repositori yaboo-kopi)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "data", "demo")
os.makedirs(OUTPUT_DIR, exist_ok=True)


def generate_pos_dataframe(end_date: datetime, num_days: int) -> pd.DataFrame:
    rows = []
    start_date = end_date - timedelta(days=num_days - 1)
    trx_counter = 1
    menu_weights = [m["bobot"] for m in MENU_ITEMS]

    for day_offset in range(num_days):
        current_date = start_date + timedelta(days=day_offset)
        is_weekend = current_date.weekday() >= 5
        is_payday = current_date.day in (25, 26, 27, 28, 29, 30, 1, 2)

        base_trx = random.randint(28, 42)
        if is_weekend:
            base_trx += random.randint(8, 15)
        if is_payday:
            base_trx += random.randint(5, 10)

        for _ in range(base_trx):
            menu = random.choices(MENU_ITEMS, weights=menu_weights, k=1)[0]
            qty = random.choices([1, 2, 3], weights=[0.75, 0.20, 0.05], k=1)[0]
            total_transaksi = menu["harga"] * qty

            rows.append(
                {
                    "transaction_id": f"TRX-{current_date.strftime('%Y%m%d')}-{trx_counter:04d}",
                    "tanggal": current_date.strftime("%Y-%m-%d"),
                    "nama_produk": menu["nama_produk"],
                    "qty": qty,
                    "harga_satuan": menu["harga"],
                    "total_transaksi": total_transaksi,
                }
            )
            trx_counter += 1

    return pd.DataFrame(rows)


def main():
    end_date = datetime(2026, 12, 19)

    configs = [
        ("demo_pos_1_minggu_terakhir.csv", 7),
        ("demo_pos_2_minggu_terakhir.csv", 14),
        ("demo_pos_1_bulan_terakhir.csv", 30),
    ]

    print("=== GENERATE DATA DEMO POS YABOO KOPI ===")
    for filename, days in configs:
        df = generate_pos_dataframe(end_date, days)
        filepath = os.path.join(OUTPUT_DIR, filename)
        df.to_csv(filepath, index=False, encoding="utf-8")
        print(
            f"[OK] {filename} | {days} hari | {len(df)} baris | "
            f"Omset: Rp {df['total_transaksi'].sum():,.0f}"
        )


if __name__ == "__main__":
    main()
