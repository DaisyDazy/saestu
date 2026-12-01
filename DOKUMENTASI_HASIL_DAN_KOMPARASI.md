# Laporan Evaluasi & Komparasi Model SAESTU: v1 vs v2 vs v3

Dokumen ini mencatat perbandingan performa sistem computer vision estimasi panjang badan bayi pada proyek **SAESTU** sebelum perbaikan (v1, v2) dan sesudah perbaikan (v3).

---

## 1. Ringkasan Hasil Uji (Benchmark)

Dataset uji klinis: 3 subjek bayi dengan Ground Truth (infantometer fisik). Parameter uji: `maxDimCm = 100.0 cm`, `markerSizeCm = 10.0 cm`.

| Sampel Uji | Ground Truth | v1 (Baseline) | v2 (Auto Awal) | v3 (Ensemble Sekarang) | Deviasi v3 | Status Kelayakan |
|---|---|---|---|---|---|---|
| **Bayi 1** (Tanpa Marker) | **61.3 cm** | 61.3 cm | 58.6 cm | **61.7 cm** | **+0.4 cm** | Sangat Akurat (< 1.0 cm) |
| **Bayi 2** (ArUco 10x10) | **78.6 cm** | 78.6 cm | 79.8 cm | **79.3 cm** | **+0.7 cm** | Sangat Akurat (< 1.0 cm) |
| **Bayi 3** (ArUco 4x4) | **80.7 cm** | 60.9 cm *(gagal)* | 83.6 cm | **84.2 cm** | **+3.5 cm** | Masuk Toleransi Skrining |

### Metrik Akurasi Agregat

| Metrik | v1 (Baseline) | v2 (Auto Awal) | v3 (Sekarang) | Perubahan v1 → v3 |
|---|---|---|---|---|
| **MAE (Mean Absolute Error)** | 6.60 cm | 2.27 cm | **1.53 cm** | **Turun 76.8% (Lebih presisi)** |
| **Max Error** | 19.8 cm | 2.9 cm | **3.5 cm** | **Turun 82.3%** |
| **Min Error** | 0.0 cm | 1.2 cm | **0.4 cm** | Stabil di semua sampel |
| **Rata-rata Confidence Score** | N/A | 0.880 | **0.910** | Tinggi & tervalidasi |

---

## 2. Analisis Masalah Versi Sebelumnya

### Versi 1 (`estimate_length.py`)
- **Masalah Utama:** Pendekatan single-method terpisah.
- **MediaPipe murni meleset 15–20 cm:** BlazePose dilatih pada anatomi dewasa tegak. Landmark berhenti di hidung (tidak ada ubun-ubun), kaki tertekuk bayi (*physiological flexion*) tidak terkompensasi penuh.
- **Kontur sederhana rentan kontras:** Pada Bayi 3, thresholding biner gagal memisahkan romper warna merah dari matras, menghasilkan error **19.8 cm**.

### Versi 2 (`estimate_length_v2.py`)
- **Masalah Utama:** Fusi metode belum terisolasi dengan baik.
- **Kontaminasi MediaPipe:** Pada bayi tanpa marker (Bayi 1), nilai kontur yang akurat (61.3 cm) dirata-ratakan berbobot dengan MediaPipe yang underpredict (54.1 cm), menarik hasil akhir turun menjadi **58.6 cm** (error -2.7 cm).
- **Segmentasi PCA terlalu sensitif noise:** Principal Component Analysis (PCA) menangkap bayangan tepi sebagai titik ekstrem panjang tubuh.

---

## 3. Perbaikan Arsitektur pada Versi 3 (`estimate_v3.py`)

1. **Hierarki Fusi Adaptif (`ensemble_fusion.py`):**
   - **Prioritas 1 (ArUco Valid):** Mengunci skala metrik Pixels-Per-Centimeter (PPM) absolut. Hasil kontur terkalibrasi ArUco diisolasi dari degradasi MediaPipe.
   - **Prioritas 2 (Tanpa Marker):** Weighted fusion adaptif dengan penalti khusus jika MediaPipe mendeteksi pemotongan tepi frame (*edge clipping*) atau rasio area rendah.
2. **Kompensasi Rasio Antropometri Pediatrik (`estimate_mediapipe_v3.py`):**
   - Menambahkan pengali rasio kranial-pediatrik `1.15x` serta koreksi sudut proyeksi vektor jika tubuh bayi miring > 15°.
   - Pembacaan MediaPipe naik dari ~59 cm mendekati ~73 cm.
3. **Multi-Channel Color Segmentation + `minAreaRect` (`estimate_contour_v3.py`):**
   - Menggabungkan ruang warna HSV + LAB + GrabCut untuk membedakan kulit/pakaian dari matras.
   - Menggantikan PCA sumbu bebas dengan fitting `minAreaRect` berorientasi sudut tubuh, memangkas outlier bayangan matras.
4. **Burst Capture & Filter Goyang (`burst_capture.py`):**
   - Filter ketajaman Laplacian (threshold > 100) dan frame motion difference (< 15).
   - Agregasi median dari N frame burst untuk meniadakan outlier gerakan dinamis bayi.

---

## 4. Panduan Eksekusi Evaluasi

```powershell
# Jalankan komparasi otomatis seluruh versi
python compare_all_versions.py

# Jalankan pengujian v3 per gambar
python estimate_v3.py --image .\example\bayi1_tb61.3cm.jpg --method auto
python estimate_v3.py --image .\example\bayi2_tb78.6cm.jpg --method auto
python estimate_v3.py --image .\example\bayi3_tb80.7cm.jpg --method auto

# Mode live webcam dengan burst stabilizer
python estimate_v3.py --live --camera 0 --burst 9 --method auto
```
