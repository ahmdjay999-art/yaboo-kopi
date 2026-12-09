
# Yaboo Kopi Analytics

Web-based analytics dashboard untuk membantu UMKM Yaboo Kopi mengoptimalkan arus kas dan efisiensi belanja bahan baku melalui pendekatan berbasis data.

## Project Information

| Item | Description |
|---|---|
| Program | Asah 2026 Capstone Project |
| Team ID | A26-CS216 |
| Business | Yaboo Kopi |
| Business Category | Food & Beverages (F&B) |
| Use Case | Optimalisasi Arus Kas dan Efisiensi Belanja Bahan Baku UMKM Yaboo Melalui Pendekatan Berbasis Data |

## Overview

Yaboo Kopi Analytics merupakan aplikasi web dashboard yang dirancang untuk membantu pemilik Yaboo Kopi menganalisis transaksi penjualan, memprediksi kebutuhan stok bahan baku, serta memperoleh rekomendasi jadwal dan estimasi anggaran belanja mingguan.

## Main Features

- **Financial Analytics Dashboard** — visualisasi analitik keuangan dan transaksi penjualan.
- **CSV Upload** — mengunggah data transaksi POS untuk diproses oleh sistem.
- **Stock Demand Forecasting** — memprediksi kebutuhan stok bahan baku.
- **AI Advisor** — memberikan rekomendasi jadwal dan estimasi anggaran belanja mingguan.

## Application Workflow

1. Pengguna mengunggah file CSV transaksi POS.
2. Sistem memproses data dan menampilkan analitik keuangan.
3. Sistem melakukan prediksi kebutuhan stok bahan baku.
4. AI Advisor mengolah hasil prediksi menjadi rekomendasi belanja mingguan.
5. Pengguna melihat rekomendasi untuk membantu perencanaan pengadaan bahan baku.

## Technology Stack

- **Frontend:** To be determined
- **Backend:** Python, FastAPI
- **Data Processing:** Pandas, NumPy
- **Machine Learning:** Scikit-learn, Statsmodels
- **Generative AI:** Google Gemini API

## Team Members

| Name | Role |
|---|---|
| Nur Ainun | Next Gen-AI Engineer |
| Ahmad Jayadi | AI Full-stack Developer |
| Olivia Danga | AI Full-stack Developer |
| Gaida Muthmainnah | Data Science Specialist |
| Moh. Syahril A. Kadili | Data Science Specialist |
| Muhammad Firmansyah | Next Gen-AI Engineer |

## Project Scope

The project focuses on:
- Web-based analytics dashboard.
- CSV transaction upload and processing.
- Stock demand forecasting.
- AI-based purchasing recommendations.
- End-to-end integration and public deployment.

The project does not include real-time POS integration, native mobile applications, multi-branch management, employee performance evaluation, or marketing content generation.

## Project Status

In Development — Asah 2026

## Backend API & Deployment

- **Base URL:** `https://yaboo-kopi-production.up.railway.app`
- **Swagger Docs:** `https://yaboo-kopi-production.up.railway.app/docs`

### Endpoints
- `GET /` — Health check
- `POST /api/v1/analyze-pos` — Upload CSV transaksi POS & prediksi stok 7 hari
- `POST /api/v1/chat-advisor` — Konsultasi stok & strategi bisnis (Gemini AI + fallback)

### Run Locally
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8080
```

## Pengujian GenAI dan System Prompt

Pengujian dilakukan untuk memastikan AI Procurement & Cashflow Advisor dapat memberikan rekomendasi pengadaan bahan baku berdasarkan tiga kondisi penjualan Yaboo Kopi, yaitu sepi, normal, dan ramai.

### 1. Pengujian Variasi Skenario Penjualan

Pengujian menggunakan data simulasi dengan rincian berikut:

| Parameter | Sepi | Normal | Ramai |
|---|---:|---:|---:|
| Total omzet | Rp3.500.000 | Rp7.000.000 | Rp12.000.000 |
| Jumlah transaksi | 70 | 140 | 240 |
| Jumlah bahan baku | 5 | 5 | 5 |

Setiap skenario memiliki instruksi system prompt tambahan yang disesuaikan dengan kondisi penjualan.

Hasil pengujian pemilihan system prompt:

| Skenario | Hasil |
|---|---|
| Sepi | Berhasil |
| Normal | Berhasil |
| Ramai | Berhasil |

### 2. Pengujian Gemini API

Ketiga skenario diuji menggunakan Gemini API dengan hasil berikut:

| Skenario | Sumber Respons | Total Anggaran | Potensi Hemat |
|---|---|---:|---:|
| Sepi | gemini_live | Rp440.000 | Rp22.000 (5%) |
| Normal | gemini_live | Rp919.600 | Rp64.372 (7%) |
| Ramai | gemini_live | Rp1.576.500 | Rp126.120 (8%) |

Model `gemini-3.6-flash` berhasil menghasilkan respons setelah beberapa model kandidat sebelumnya mengalami `ServerError`.

Respons yang dihasilkan mencakup ringkasan kondisi penjualan, jadwal belanja yang disarankan, estimasi anggaran, potensi penghematan grosir, dan catatan strategis.

### 3. Pengujian Fallback API Timeout

Pengujian fallback dilakukan menggunakan simulasi `TimeoutError` dengan mock, tanpa mengirim permintaan ke Gemini API sungguhan.

Hasil pengujian:

| Parameter | Hasil |
|---|---|
| Simulasi kondisi | TimeoutError |
| Sumber respons | rule_based_fallback |
| Total anggaran | Rp643.000 |
| Rekomendasi belanja | Tersedia |
| Status pengujian | Berhasil |

Ketika Gemini API mengalami timeout, sistem berhasil beralih ke fungsi `generate_rule_based_advice()` sehingga rekomendasi tetap dapat diberikan tanpa bergantung pada layanan AI eksternal.

**Catatan:** Seluruh angka omzet, transaksi, dan kebutuhan bahan baku pada pengujian skenario merupakan data simulasi, bukan data transaksi aktual Yaboo Kopi.
