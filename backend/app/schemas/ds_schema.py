from typing import List, Optional
from pydantic import BaseModel, Field


class DataQualityAuditReport(BaseModel):
    """Kontrak JSON hasil audit Data Quality Gate & sanitasi PII dari csv_parser.py."""

    status: str = Field(..., description="Status kelulusan Quality Gate", example="PASSED")
    initial_rows: int = Field(..., description="Jumlah baris awal di file POS mentah", example=4800)
    final_rows: int = Field(..., description="Jumlah baris valid setelah cleaning & deduplikasi", example=4748)
    duplicate_rows_removed: int = Field(..., description="Jumlah baris duplikat yang dihapus", example=32)
    invalid_rows_removed: int = Field(..., description="Jumlah baris rusak/tidak valid yang dibuang", example=20)
    pii_columns_stripped: List[str] = Field(
        default_factory=list,
        description="Daftar kolom PII sensitif yang otomatis dihapus",
        example=["pelanggan", "no_hp"],
    )
    quality_score_pct: float = Field(..., description="Persentase skor kualitas data (minimum 85.0%)", example=98.92)
    date_range: str = Field(..., description="Rentang tanggal transaksi valid", example="2026-07-01 s/d 2026-11-23")
    total_revenue_idr: int = Field(..., description="Total omset kotor dalam Rupiah", example=85450000)
    total_profit_idr: int = Field(..., description="Total laba bersih dalam Rupiah", example=41200000)


class POSUploadPipelineResponse(BaseModel):
    """Kontrak JSON utama yang dikembalikan endpoint POST /api/ds/upload-pos ke Frontend."""

    message: str = Field(
        ...,
        example="Data POS berhasil divalidasi, dibersihkan dari PII, dan diperbarui ke dataset ML.",
    )
    audit_report: DataQualityAuditReport
    ml_dataset_days: int = Field(..., description="Jumlah hari kalender latih pada dataset time-series", example=132)
    ml_dataset_features: int = Field(..., description="Jumlah kolom fitur pada dataset ML-ready", example=68)


class DailyMaterialSummaryItem(BaseModel):
    """Kontrak JSON opsional per baris harian pemakaian bahan baku (untuk grafik dashboard)."""

    tanggal: str = Field(..., example="2026-11-23")
    total_cup_terjual: int = Field(..., example=42)
    total_omset_idr: float = Field(..., example=756000.0)
    kopi_kg: float = Field(..., example=0.365)
    susu_liter: float = Field(..., example=3.28)
    krimer_kg: float = Field(..., example=0.42)
    powder_aren_kg: float = Field(..., example=0.45)
    sirup_liter: float = Field(..., example=0.25)
    susu_karton: Optional[float] = Field(None, example=0.273)
    sirup_botol: Optional[float] = Field(None, example=0.25)