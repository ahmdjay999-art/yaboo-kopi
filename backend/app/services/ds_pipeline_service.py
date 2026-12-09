import os
from pathlib import Path
from app.ds.csv_parser import DataQualityError, YabooPOSPreprocessor
from app.ds.build_timeseries_features import build_advanced_timeseries_dataset
from app.schemas.ds_schema import POSUploadPipelineResponse

BASE_DIR = Path(__file__).resolve().parents[2]
PROCESSED_DIR = BASE_DIR / "data" / "processed"


def run_full_pos_ingestion_pipeline(
    uploaded_file_path: str,
    min_quality_score: float = 85.0,
) -> dict:
    """
    Antarmuka resmi (interface) DS 1 untuk dipanggil oleh Backend saat menerima unggahan file POS.

    Alur eksekusi:
    1. Validasi keberadaan file & muat berkas POS (.xlsx / .xls / .csv).
    2. Jalankan Data Quality Gate (skor minimum 85%), sanitasi kolom PII, deduplikasi, dan konversi BOM.
    3. Simpan dataset transaksi bersih ke `data/processed/01_yaboo_real_transaksi_clean.csv`.
    4. Bangun agregasi harian & matriks fitur time-series 68 kolom ke `data/processed/05_yaboo_stok_harian_ml_ready.csv`.
    5. Kembalikan payload JSON tervalidasi sesuai kontrak `POSUploadPipelineResponse`.
    """
    if not os.path.exists(uploaded_file_path):
        raise FileNotFoundError(f"File POS tidak ditemukan pada jalur: {uploaded_file_path}")

    os.makedirs(PROCESSED_DIR, exist_ok=True)

    clean_trx_path = str(PROCESSED_DIR / "01_yaboo_real_transaksi_clean.csv")
    ml_ready_path = str(PROCESSED_DIR / "05_yaboo_stok_harian_ml_ready.csv")

    # 1. Preprocessing, Sanitasi PII, & Data Quality Gate
    processor = YabooPOSPreprocessor(min_quality_score=min_quality_score)
    raw_df = processor.load_pos_file(uploaded_file_path)
    clean_df, audit_report = processor.clean_and_validate(raw_df)

    # 2. Simpan dataset transaksi bersih (untuk analitik Ellen & backend)
    clean_df.to_csv(clean_trx_path, index=False)

    # 3. Bangun fitur harian dasar & tingkatkan ke 68 fitur time-series (untuk model regresi Aril)
    daily_basic_df = processor.build_daily_ml_features(clean_df)
    daily_basic_df.to_csv(ml_ready_path, index=False)
    df_ml_final = build_advanced_timeseries_dataset(ml_ready_path, ml_ready_path)

    # 4. Validasi output terhadap kontrak JSON Pydantic sebelum dikembalikan ke Backend
    response_payload = POSUploadPipelineResponse(
        message="Data POS berhasil divalidasi, dibersihkan dari PII, dan diperbarui ke dataset ML.",
        audit_report=audit_report,
        ml_dataset_days=int(df_ml_final.shape[0]),
        ml_dataset_features=int(df_ml_final.shape[1]),
    )
    return response_payload.model_dump()


if __name__ == "__main__":
    # Pengujian mandiri (smoke test) menggunakan data POS asli lokal
    sample_raw_path = str(BASE_DIR / "data" / "raw" / "rekap_per_transaksi_2026-11-23.xlsx")
    try:
        output = run_full_pos_ingestion_pipeline(sample_raw_path)
        print("=== SMOKE TEST SERVICE INTERFACE DS 1 BERHASIL ===")
        print(output)
    except DataQualityError as err:
        print(f"Quality Gate menolak data: {err}")