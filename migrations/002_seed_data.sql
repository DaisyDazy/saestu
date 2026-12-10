-- ============================================================================
-- Saestu IoT Baby Scale System - Seed Data
-- Database: PostgreSQL 15+ (Supabase)
-- Version: 1.0
-- Created: 2026-12-10
-- ============================================================================

-- ============================================================================
-- Seed: Children (Balita Profiles)
-- ============================================================================
INSERT INTO children (
  nik, name, gender, birth_date, birth_place, 
  birth_weight_kg, birth_height_cm, parent_name, parent_type,
  address, email, phone, account_status, created_at
) VALUES
  (
    '3404071505250001', 'Muhammad Arka Pratama', 'L', '2025-05-15', 'Sleman',
    3.1, 49.0, 'Ibu Rina Kusuma', 'ibu',
    'Jalan Melati A7, Bandung', 'rinakusuma@saestu.com', '085320202017',
    'Aktif', '2026-11-30T08:00:00Z'
  ),
  (
    '3404072009250002', 'Aisyah Huwwaida', 'P', '2025-09-20', 'Yogyakarta',
    2.9, 48.0, 'Ibu Arinal Khusna', 'ibu',
    'Jl. Kenanga No. 12, Sleman', 'arinalkhusna@saestu.com', '081234567890',
    'Aktif', '2026-11-29T08:00:00Z'
  ),
  (
    '3404071002250003', 'Bima Sakti Nugroho', 'L', '2025-02-10', 'Bantul',
    3.3, 50.0, 'Bapak Hendra Nugroho', 'ayah',
    'Jl. Parangtritis KM 6, Bantul', 'hendra.nugroho@saestu.com', '081328001122',
    'Aktif', '2026-11-28T08:00:00Z'
  ),
  (
    '3404070507250004', 'Siti Zahra Ramadhani', 'P', '2025-07-05', 'Sleman',
    2.8, 47.5, 'Ibu Dewi Lestari', 'ibu',
    'Jl. Kaliurang KM 8, Sleman', 'dewi.lestari@saestu.com', '085712345678',
    'Aktif', '2026-11-27T08:00:00Z'
  ),
  (
    '3404071811250005', 'Rayyan Alfarizi', 'L', '2025-11-18', 'Yogyakarta',
    2.7, 46.8, 'Ibu Fitriani', 'ibu',
    'Jl. Magelang No. 45, Yogyakarta', 'fitriani@saestu.com', '082198765432',
    'Aktif', '2026-11-26T08:00:00Z'
  )
ON CONFLICT (nik) DO NOTHING;

-- Update sequence for children table
SELECT setval('children_id_seq', (SELECT MAX(id) FROM children), true);

-- ============================================================================
-- Seed: Measurements (Pengukuran Bayi)
-- ============================================================================
INSERT INTO measurements (
  child_id, device_id, measurement_date, age_months,
  weight_kg, height_cm, head_circumference_cm, status, method, source,
  kia_data, created_at
) VALUES
  (
    (SELECT id FROM children WHERE nik = '3404071505250001'), 'ESP32-SCALE-01', '2026-11-15', 18,
    9.8, 76.2, 46.5, 'baik', 'Timbangan IoT & AI Vision', 'real',
    '{"asiStatus": "dilanjutkan", "mpasiStatus": "sudah", "vitaminAStatus": "sudah", "vitaminADose": "biru", "immunizationStatus": "lengkap"}',
    '2026-11-15T09:00:00Z'
  ),
  (
    (SELECT id FROM children WHERE nik = '3404071505250001'), 'ESP32-SCALE-01', '2026-10-15', 17,
    9.5, 75.1, 46.2, 'baik', 'Timbangan IoT', 'real',
    NULL,
    '2026-10-15T09:00:00Z'
  ),
  (
    (SELECT id FROM children WHERE nik = '3404071505250001'), 'ESP32-SCALE-01', '2026-09-15', 16,
    9.2, 73.9, 45.9, 'baik', 'Timbangan IoT', 'real',
    NULL,
    '2026-09-15T09:00:00Z'
  ),
  (
    (SELECT id FROM children WHERE nik = '3404072009250002'), 'ESP32-SCALE-01', '2026-11-14', 14,
    9.2, 72.2, 45.0, 'kurang', 'AI Vision', 'real',
    '{"asiStatus": "dilanjutkan", "mpasiStatus": "sudah", "vitaminAStatus": "sudah", "vitaminADose": "biru", "immunizationStatus": "lengkap"}',
    '2026-11-14T09:00:00Z'
  ),
  (
    (SELECT id FROM children WHERE nik = '3404071002250003'), 'ESP32-SCALE-01', '2026-11-12', 21,
    10.6, 81.0, 47.4, 'baik', 'Timbangan IoT & AI Vision', 'real',
    '{"asiStatus": "berhenti", "mpasiStatus": "sudah", "vitaminAStatus": "sudah", "vitaminADose": "merah", "immunizationStatus": "lengkap"}',
    '2026-11-12T09:00:00Z'
  ),
  (
    (SELECT id FROM children WHERE nik = '3404070507250004'), 'ESP32-SCALE-01', '2026-11-10', 16,
    8.6, 72.8, 44.8, 'kurang', 'AI Vision', 'real',
    '{"asiStatus": "dilanjutkan", "mpasiStatus": "sudah", "vitaminAStatus": "belum", "vitaminADose": "biru", "immunizationStatus": "belum"}',
    '2026-11-10T09:00:00Z'
  ),
  (
    (SELECT id FROM children WHERE nik = '3404071811250005'), 'ESP32-SCALE-01', '2026-11-08', 12,
    8.5, 69.8, 44.2, 'risiko', 'AI Vision', 'real',
    '{"asiStatus": "dilanjutkan", "mpasiStatus": "sudah", "vitaminAStatus": "sudah", "vitaminADose": "biru", "immunizationStatus": "belum"}',
    '2026-11-08T09:00:00Z'
  )
ON CONFLICT (id) DO NOTHING;

-- Update sequence for measurements table
SELECT setval('measurements_id_seq', (SELECT MAX(id) FROM measurements), true);

-- ============================================================================
-- Table: monthly_reports (Laporan Bulanan Posyandu)
-- ============================================================================
CREATE TABLE IF NOT EXISTS monthly_reports (
  id SERIAL PRIMARY KEY,
  report_period VARCHAR(7) UNIQUE NOT NULL, -- YYYY-MM format
  period_label VARCHAR(50) NOT NULL,
  archived_at DATE NOT NULL,
  kader_name VARCHAR(255),
  total_children INTEGER DEFAULT 0,
  measured_children INTEGER DEFAULT 0,
  coverage_percentage DECIMAL(5,2),
  status_baik INTEGER DEFAULT 0,
  status_kurang INTEGER DEFAULT 0,
  status_risiko INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_monthly_reports_period ON monthly_reports(report_period DESC);

-- ============================================================================
-- Seed: Monthly Reports (Arsip Laporan Bulanan)
-- ============================================================================
INSERT INTO monthly_reports (
  report_period, period_label, archived_at, kader_name,
  total_children, measured_children, coverage_percentage,
  status_baik, status_kurang, status_risiko
) VALUES
  ('2026-11', 'November 2026', '2026-11-30', 'Siti Aminah', 143, 126, 88.1, 94, 21, 11),
  ('2026-10', 'Oktober 2026', '2026-10-31', 'Dewi Kartika', 146, 124, 84.7, 90, 22, 12),
  ('2026-09', 'September 2026', '2026-09-30', 'Nurhayati', 148, 123, 82.9, 88, 23, 12),
  ('2026-08', 'Agustus 2026', '2026-08-31', 'Siti Aminah', 134, 121, 90.1, 85, 24, 12),
  ('2026-07', 'Juli 2026', '2026-07-31', 'Dewi Kartika', 145, 118, 81.4, 80, 25, 13),
  ('2026-06', 'Juni 2026', '2026-06-30', 'Nurhayati', 146, 116, 79.3, 78, 24, 14)
ON CONFLICT (report_period) DO NOTHING;

-- ============================================================================
-- Table: posyandu_info (Informasi Posyandu)
-- ============================================================================
CREATE TABLE IF NOT EXISTS posyandu_info (
  id SERIAL PRIMARY KEY,
  posyandu_name VARCHAR(255) NOT NULL,
  kader_names TEXT,
  location TEXT,
  active_period VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS update_posyandu_info_updated_at ON posyandu_info;
CREATE TRIGGER update_posyandu_info_updated_at BEFORE UPDATE ON posyandu_info
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Seed: Posyandu Info
-- ============================================================================
INSERT INTO posyandu_info (
  posyandu_name, kader_names, location, active_period
) VALUES
  ('Posyandu Melati Putih', 'Siti Aminah, Dewi Kartika', 'Posyandu Melati RW 05', 'Desember 2026')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- Comments
-- ============================================================================
COMMENT ON TABLE monthly_reports IS 'Monthly archived reports with nutrition statistics';
COMMENT ON TABLE posyandu_info IS 'Posyandu (community health post) basic information';
