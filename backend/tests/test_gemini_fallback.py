
import asyncio
import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services import gemini


async def test_gemini_timeout_fallback():
    forecast_items = [
        {
            "nama_bahan": "Biji Kopi Arabika",
            "satuan": "kg",
            "stok_prediksi_7_hari": 2,
            "estimasi_biaya_satuan": 185000,
            "status_prioritas": "Tinggi",
        },
        {
            "nama_bahan": "Susu UHT",
            "satuan": "liter",
            "stok_prediksi_7_hari": 14,
            "estimasi_biaya_satuan": 19500,
            "status_prioritas": "Tinggi",
        },
    ]

    print("\n=== PENGUJIAN FALLBACK API TIMEOUT ===")

    # Simulasi API Gemini mengalami timeout
    mock_generate = AsyncMock(
        side_effect=TimeoutError("Simulasi API timeout")
    )

    mock_client = type("MockClient", (), {})()
    mock_client.aio = type("MockAio", (), {})()
    mock_client.aio.models = type("MockModels", (), {})()
    mock_client.aio.models.generate_content = mock_generate

    with (
        patch.object(
            gemini.settings,
            "GEMINI_API_KEY",
            "dummy-test-key",
        ),
        patch.object(
            gemini.genai,
            "Client",
            return_value=mock_client,
        ),
        patch.object(
            gemini,
            "_get_candidate_models",
            return_value=["model-test"],
        ),
    ):
        result = await gemini.get_procurement_advice(
            forecast_items,
            business_context={"skenario_penjualan": "normal"},
        )

    expected_budget = (2 * 185000) + (14 * 19500)

    print("Simulasi Gemini API: TimeoutError")
    print("Sumber respons:", result["mode_sumber"])
    print("Total anggaran:", result["total_anggaran_estimasi"])
    print("Rekomendasi tersedia:", bool(result["jadwal_belanja_disarankan"]))

    assert result["mode_sumber"] == "rule_based_fallback"
    assert result["total_anggaran_estimasi"] == expected_budget
    assert result["jadwal_belanja_disarankan"]

    print("Status fallback: BERHASIL")


if __name__ == "__main__":
    asyncio.run(test_gemini_timeout_fallback())
