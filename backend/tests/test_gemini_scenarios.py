import sys
from pathlib import Path
import asyncio

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services.gemini import (
    _get_procurement_system_prompt,
    get_procurement_advice,
)

SCENARIOS = {
    "sepi": {
        "business_context": {
            "skenario_penjualan": "sepi",
            "total_omset_periode": 3500000,
            "total_laba_bersih": 1050000,
            "jumlah_transaksi": 70,
            "top_menu": [
                {
                    "nama_produk": "Kopi Susu Aren",
                    "total_cup": 35,
                    "jumlah_transaksi": 30,
                    "total_omset_idr": 700000,
                    "kontribusi_cup_pct": 50.0,
                }
            ],
        },
        "forecast_items": [
            {
                "nama_bahan": "Biji Kopi Arabika House Blend",
                "satuan": "kg",
                "stok_prediksi_7_hari": 1.0,
                "estimasi_biaya_satuan": 185000.0,
                "status_prioritas": "Sedang",
            },
            {
                "nama_bahan": "Susu UHT Full Cream",
                "satuan": "liter",
                "stok_prediksi_7_hari": 7.0,
                "estimasi_biaya_satuan": 19500.0,
                "status_prioritas": "Sedang",
            },
            {
                "nama_bahan": "Powder Gula Aren",
                "satuan": "kg",
                "stok_prediksi_7_hari": 0.8,
                "estimasi_biaya_satuan": 65000.0,
                "status_prioritas": "Sedang",
            },
            {
                "nama_bahan": "Krimer Nabati",
                "satuan": "kg",
                "stok_prediksi_7_hari": 0.5,
                "estimasi_biaya_satuan": 48000.0,
                "status_prioritas": "Aman",
            },
            {
                "nama_bahan": "Sirup Perisa",
                "satuan": "liter",
                "stok_prediksi_7_hari": 0.5,
                "estimasi_biaya_satuan": 85000.0,
                "status_prioritas": "Aman",
            },
        ],
    },

    "normal": {
        "business_context": {
            "skenario_penjualan": "normal",
            "total_omset_periode": 7000000,
            "total_laba_bersih": 2450000,
            "jumlah_transaksi": 140,
            "top_menu": [
                {
                    "nama_produk": "Kopi Susu Aren",
                    "total_cup": 70,
                    "jumlah_transaksi": 60,
                    "total_omset_idr": 1400000,
                    "kontribusi_cup_pct": 50.0,
                }
            ],
        },
        "forecast_items": [
            {
                "nama_bahan": "Biji Kopi Arabika House Blend",
                "satuan": "kg",
                "stok_prediksi_7_hari": 2.0,
                "estimasi_biaya_satuan": 185000.0,
                "status_prioritas": "Tinggi",
            },
            {
                "nama_bahan": "Susu UHT Full Cream",
                "satuan": "liter",
                "stok_prediksi_7_hari": 14.0,
                "estimasi_biaya_satuan": 19500.0,
                "status_prioritas": "Tinggi",
            },
            {
                "nama_bahan": "Powder Gula Aren",
                "satuan": "kg",
                "stok_prediksi_7_hari": 1.8,
                "estimasi_biaya_satuan": 65000.0,
                "status_prioritas": "Tinggi",
            },
            {
                "nama_bahan": "Krimer Nabati",
                "satuan": "kg",
                "stok_prediksi_7_hari": 1.2,
                "estimasi_biaya_satuan": 48000.0,
                "status_prioritas": "Sedang",
            },
            {
                "nama_bahan": "Sirup Perisa",
                "satuan": "liter",
                "stok_prediksi_7_hari": 1.2,
                "estimasi_biaya_satuan": 85000.0,
                "status_prioritas": "Sedang",
            },
        ],
    },

    "ramai": {
        "business_context": {
            "skenario_penjualan": "ramai",
            "total_omset_periode": 12000000,
            "total_laba_bersih": 4800000,
            "jumlah_transaksi": 240,
            "top_menu": [
                {
                    "nama_produk": "Kopi Susu Aren",
                    "total_cup": 120,
                    "jumlah_transaksi": 100,
                    "total_omset_idr": 2400000,
                    "kontribusi_cup_pct": 50.0,
                }
            ],
        },
        "forecast_items": [
            {
                "nama_bahan": "Biji Kopi Arabika House Blend",
                "satuan": "kg",
                "stok_prediksi_7_hari": 3.5,
                "estimasi_biaya_satuan": 185000.0,
                "status_prioritas": "Tinggi",
            },
            {
                "nama_bahan": "Susu UHT Full Cream",
                "satuan": "liter",
                "stok_prediksi_7_hari": 24.0,
                "estimasi_biaya_satuan": 19500.0,
                "status_prioritas": "Tinggi",
            },
            {
                "nama_bahan": "Powder Gula Aren",
                "satuan": "kg",
                "stok_prediksi_7_hari": 3.0,
                "estimasi_biaya_satuan": 65000.0,
                "status_prioritas": "Tinggi",
            },
            {
                "nama_bahan": "Krimer Nabati",
                "satuan": "kg",
                "stok_prediksi_7_hari": 2.0,
                "estimasi_biaya_satuan": 48000.0,
                "status_prioritas": "Sedang",
            },
            {
                "nama_bahan": "Sirup Perisa",
                "satuan": "liter",
                "stok_prediksi_7_hari": 2.0,
                "estimasi_biaya_satuan": 85000.0,
                "status_prioritas": "Sedang",
            },
        ],
    },
}


if __name__ == "__main__":
    for name, scenario in SCENARIOS.items():
        print(f"\n=== SKENARIO {name.upper()} ===")
        print("Omzet:", scenario["business_context"]["total_omset_periode"])
        print("Transaksi:", scenario["business_context"]["jumlah_transaksi"])
        print("Jumlah bahan:", len(scenario["forecast_items"]))

print("\n=== PENGUJIAN SYSTEM PROMPT ===")

for name, scenario in SCENARIOS.items():
    business_context = scenario["business_context"]

    prompt = _get_procurement_system_prompt(business_context)

    expected_instruction = f"KONDISI PENJUALAN: {name.upper()}"
    is_correct = expected_instruction in prompt

    print(f"Skenario {name.upper()}: {'BERHASIL' if is_correct else 'GAGAL'}")

async def test_gemini_scenarios():
    print("\n=== PENGUJIAN GEMINI API ===")

    for name, scenario in SCENARIOS.items():
        print(f"\n--- MENGUJI SKENARIO {name.upper()} ---")

        result = await get_procurement_advice(
            forecast_items=scenario["forecast_items"],
            business_context=scenario["business_context"],
        )

        print("Sumber respons:", result["mode_sumber"])
        print("Ringkasan:", result["ringkasan_kondisi"])
        print("Jadwal belanja:")

        for jadwal in result["jadwal_belanja_disarankan"]:
            print("-", jadwal)

        print(
            "Total anggaran:",
            f"Rp{result['total_anggaran_estimasi']:,.0f}"
        )

        print(
            "Potensi hemat grosir:",
            f"Rp{result['potensi_hemat_grosir']:,.0f}"
        )

        print("Catatan strategis:", result["catatan_strategis"])


if __name__ == "__main__":
    asyncio.run(test_gemini_scenarios())