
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

- **Frontend:** React (Vite), deployed on Vercel `https://yaboo-kopi.vercel.app/`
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

Deployed / MVP Completed — Asah 2026.

## Backend API & Deployment

- **Base URL:** `https://yaboo-kopi-production.up.railway.app`
- **Swagger Docs:** `https://yaboo-kopi-production.up.railway.app/docs`

### Endpoints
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

## Sumber Data, Dataset, Library & API

Berikut sumber seluruh data, dataset pengujian, *library*, *framework*, dan API eksternal yang digunakan pada **Yaboo Kopi Analytics**:

### 1. Sumber Data & Dataset

| Kategori | Item | Sumber & Keterangan | Penggunaan |
| :--- | :--- | :--- | :--- |
| Data Transaksi (Pribadi/Mitra) | Ekspor POS **Santai Scale** (`.csv` / `.xlsx` / `.xls`) | Data historis riil milik mitra **UMKM Yaboo Kopi** (Palu, diperoleh melalui wawancara & observasi pemilik, Kak Dani) dengan izin penggunaan untuk *capstone* Asah 2026. Empat data sensitif (nama pelanggan, no. HP, alamat, nama kasir) disamarkan otomatis; hasil *preprocessing* membentuk **132 hari × 68 fitur**. | Analitik omzet/menu & pelatihan model prediksi stok 7 hari |
| Data Operasional Mitra | Konversi Resep / *Bill of Materials* (BOM) 5 Bahan Baku Inti | Informasi takaran operasional dari mitra Yaboo Kopi (biji kopi, susu UHT, powder gula aren, krimer, dan sirup). | Mengubah jumlah cup terjual menjadi kebutuhan bahan baku |
| Data Simulasi Pengujian | Skenario Penjualan *Sepi, Normal, Ramai* & *Mock Timeout* | Data sintetis/simulasi internal tim (bukan data transaksi aktual mitra) untuk menguji variasi *system prompt*, respons `gemini_live`, dan mekanisme `rule_based_fallback`. | Pengujian GenAI & ketahanan API (*fallback*) |

### 2. API Eksternal, Library & Framework

| Kategori | Item | Sumber Resmi | Fungsi |
| :--- | :--- | :--- | :--- |
| Generative AI API | Google Gemini API (model `gemini-3.6-flash`) | https://ai.google.dev/ | Menghasilkan rekomendasi pengadaan, jadwal belanja & anggaran mingguan (`AI & Chat Advisor`) |
| Bahasa & Runtime | Python | https://www.python.org/ | Bahasa utama pemrosesan data, ML, dan backend |
| Backend & API | FastAPI | https://fastapi.tiangolo.com/ | Framework REST API (`/api/v1/analyze-pos`, `/api/v1/chat-advisor`) |
| Validasi Skema | Pydantic | https://pydantic.dev/ | Validasi kontrak input/output JSON API |
| ASGI Server | Uvicorn | Dokumentasi resmi Uvicorn | Menjalankan server FastAPI |
| Pengolahan Data | Pandas | https://pandas.pydata.org/ | Data wrangling, pembersihan data & agregasi harian |
| Komputasi Numerik | NumPy | https://numpy.org/ | Operasi numerik & rekayasa fitur |
| Machine Learning | Scikit-learn | https://scikit-learn.org/ | Pelatihan & evaluasi model regresi (`Ridge`, `RandomForest`, `GradientBoosting`) |
| Analisis Statistik | Statsmodels | https://www.statsmodels.org/ | Pemodelan statistik / deret waktu |
| Frontend Web | React & Vite | https://react.dev/ (plus dokumentasi resmi Vite) | Antarmuka web dashboard, upload file, prediksi stok & chat advisor |
| Deployment / Hosting | Railway (Backend API) & Vercel (Frontend Web) | Dokumentasi resmi masing-masing platform | Hosting produksi API (`https://yaboo-kopi-production.up.railway.app`) & aplikasi web |


### 3. Pengujian Variasi Skenario Penjualan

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

### 4. Pengujian Gemini API

Ketiga skenario diuji menggunakan Gemini API dengan hasil berikut:

| Skenario | Sumber Respons | Total Anggaran | Potensi Hemat |
|---|---|---:|---:|
| Sepi | gemini_live | Rp440.000 | Rp22.000 (5%) |
| Normal | gemini_live | Rp919.600 | Rp64.372 (7%) |
| Ramai | gemini_live | Rp1.576.500 | Rp126.120 (8%) |

Model `gemini-3.6-flash` berhasil menghasilkan respons setelah beberapa model kandidat sebelumnya mengalami `ServerError`.

Respons yang dihasilkan mencakup ringkasan kondisi penjualan, jadwal belanja yang disarankan, estimasi anggaran, potensi penghematan grosir, dan catatan strategis.

## 3. Evaluasi Model

Evaluasi dilakukan pada dataset hasil *preprocessing* dan *feature engineering* (**132 hari × 68 fitur**) untuk memprediksi kebutuhan **5 bahan baku inti selama 7 hari ke depan** menggunakan metrik yang sama (`MAE`, `RMSE`, dan `R²`).

> Keterangan arah metrik: **MAE** dan **RMSE** semakin kecil semakin baik `(↓)`; **R²** semakin mendekati `1` semakin baik `(↑)`.

### 1. Perbandingan Rata-Rata (5 Target Bahan Baku)

| Model | Mean MAE `(↓)` | Mean RMSE `(↓)` | Mean R² `(↑)` | Status |
| :--- | :---: | :---: | :---: | :--- |
| **Ridge** | **1.0090** | **1.3518** | **-0.7013** | **Terpilih (Baseline)** |
| GradientBoosting | 1.3256 | 1.7294 | -1.2132 | Pembanding |
| RandomForest | 1.3934 | 1.7704 | -1.2369 | Pembanding |

*\*Nilai rata-rata (`Mean MAE` dan `Mean RMSE`) merupakan gabungan satuan campuran (`kg` dan `liter`). Rincian per bahan baku ditampilkan pada tabel berikut.*

### 2. Rincian Evaluasi per Bahan Baku (Target 7 Hari)

| Target Bahan Baku (7 Hari) | Ridge *(MAE / RMSE / R²)* | GradientBoosting *(MAE / RMSE / R²)* | RandomForest *(MAE / RMSE / R²)* |
| :--- | :---: | :---: | :---: |
| `target_kopi_kg_7d` (kg) | **0.4217** / **0.5460** / **-0.6459** | 0.5141 / 0.6766 / -1.5267 | 0.5090 / 0.6604 / -1.4072 |
| `target_susu_liter_7d` (L) | **3.3389** / **4.5808** / **-0.4797** | 4.7883 / 6.2610 / -1.7643 | 5.1240 / 6.4690 / -1.9511 |
| `target_krimer_kg_7d` (kg) | **0.4166** / **0.5501** / **-0.6675** | 0.4871 / 0.6568 / -1.3771 | 0.5010 / 0.6572 / -1.3799 |
| `target_powder_aren_kg_7d` (kg) | 0.3944 / 0.5121 / -1.4166 | 0.3688 / 0.4720 / -1.0523 | **0.3536** / **0.4689** / **-1.0255** |
| `target_sirup_liter_7d` (L) | 0.4734 / **0.5699** / **-0.2969** | **0.4695** / 0.5804 / -0.3453 | 0.4793 / 0.5965 / -0.4209 |

### 3. Alasan Pemilihan Model Terbaik (`Ridge`)

- **Error rata-rata paling rendah:** `Ridge` menurunkan **Mean MAE sebesar 27.6%** dibandingkan `RandomForest` (**23.9%** vs `GradientBoosting`) dan **Mean RMSE sebesar 23.6%** dibandingkan `RandomForest` (**21.8%** vs `GradientBoosting`).
- **Unggul di bahan bervolume terbesar dan konsisten lintas bahan:** `Ridge` mencatat nilai terbaik di seluruh metrik pada `target_kopi_kg_7d`, `target_krimer_kg_7d`, dan terutama `target_susu_liter_7d` (MAE turun **1.7851 liter** dibanding `RandomForest` dan **1.4494 liter** dibanding `GradientBoosting`), serta memperoleh RMSE dan R² terbaik pada `target_sirup_liter_7d`.
- **Pipeline seragam dengan kompromi sangat kecil:** Pada `target_powder_aren_kg_7d`, selisih MAE `Ridge` hanya **0.0408 kg** (~41 gram) dari `RandomForest`, dan pada `target_sirup_liter_7d` hanya **0.0039 liter** (~4 ml) dari `GradientBoosting`, sehingga penggunaan satu keluarga model (`Ridge`) menjaga alur produksi tetap sederhana dan stabil.
- **Lebih tahan *overfitting* pada data terbatas:** Dengan **132 hari observasi dan 68 fitur**, regularisasi L2 pada `Ridge` lebih stabil terhadap *noise* dibandingkan model berbasis pohon (`GradientBoosting` dan `RandomForest`).

### 4. Catatan Keterbatasan & Rencana Perbaikan

- **Nilai `R²` masih negatif:** Ketiga model masih menghasilkan `R²` negatif (`-0.7013` pada `Ridge`) karena keterbatasan panjang data historis (132 hari), rasio jumlah fitur yang relatif besar (68 fitur), serta fluktuasi penjualan harian kedai yang tinggi. Karena itu, model saat ini diposisikan sebagai ***baseline* produksi** dan rekomendasi belanja akhir tetap perlu dicocokkan dengan sisa stok fisik.
- **Langkah peningkatan berikutnya:** Menambah cakupan data historis (>132 hari), melakukan seleksi fitur, membandingkan hasil terhadap *naive baseline* (*moving average* 7 hari), serta mengevaluasi pendekatan model spesifik per bahan baku (khususnya untuk `target_susu_liter_7d` dan `target_powder_aren_kg_7d`).

---
*Catatan kolaborasi: Eksperimen dan pelatihan model dijalankan oleh tim Data Science (Gaida Muthmainnah & Moh. Syahril A. Kadili), sedangkan dokumentasi evaluasi serta integrasi output prediksi ke lapisan AI Advisor dikerjakan bersama tim AI Engineer (Nur Ainun & Muhammad Firmansyah).*

### 5. Pengujian Fallback API Timeout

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
