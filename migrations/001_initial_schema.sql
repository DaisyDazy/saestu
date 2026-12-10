-- ============================================================================
-- Saestu IoT Baby Scale System - Initial Schema
-- Database: PostgreSQL 15+ (Supabase)
-- Version: 1.0
-- Created: 2026-12-10
-- ============================================================================

-- Enable Row Level Security on all tables
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

-- ============================================================================
-- Table: children (Balita Profiles)
-- ============================================================================
CREATE TABLE IF NOT EXISTS children (
  id SERIAL PRIMARY KEY,
  nik VARCHAR(16) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  gender CHAR(1) NOT NULL CHECK (gender IN ('L', 'P')),
  birth_date DATE NOT NULL,
  birth_place VARCHAR(255),
  birth_weight_kg DECIMAL(5,2) CHECK (birth_weight_kg > 0 AND birth_weight_kg < 20),
  birth_height_cm DECIMAL(5,2) CHECK (birth_height_cm > 0 AND birth_height_cm < 100),
  parent_name VARCHAR(255),
  parent_type VARCHAR(10) CHECK (parent_type IN ('ibu', 'ayah', 'wali')),
  address TEXT,
  email VARCHAR(255),
  phone VARCHAR(20),
  account_status VARCHAR(20) DEFAULT 'Aktif' CHECK (account_status IN ('Aktif', 'Nonaktif', 'Pindah')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for children table
CREATE INDEX IF NOT EXISTS idx_children_nik ON children(nik);
CREATE INDEX IF NOT EXISTS idx_children_status ON children(account_status) WHERE account_status = 'Aktif';
CREATE INDEX IF NOT EXISTS idx_children_birth_date ON children(birth_date DESC);

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_children_updated_at ON children;
CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON children
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: measurements (Pengukuran Bayi)
-- ============================================================================
CREATE TABLE IF NOT EXISTS measurements (
  id SERIAL PRIMARY KEY,
  child_id INTEGER REFERENCES children(id) ON DELETE CASCADE,
  device_id VARCHAR(50) NOT NULL,
  measurement_date DATE NOT NULL DEFAULT CURRENT_DATE,
  age_months INTEGER,
  weight_kg DECIMAL(5,2) NOT NULL CHECK (weight_kg > 0 AND weight_kg < 100),
  height_cm DECIMAL(5,2) CHECK (height_cm > 0 AND height_cm < 300),
  head_circumference_cm DECIMAL(4,1) CHECK (head_circumference_cm > 0 AND head_circumference_cm < 100),
  photo_url TEXT,
  status VARCHAR(20) CHECK (status IN ('baik', 'kurang', 'risiko', 'unknown')),
  method VARCHAR(50),
  source VARCHAR(10) DEFAULT 'real' CHECK (source IN ('real', 'mock')),
  notes TEXT,
  kia_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for measurements table
CREATE INDEX IF NOT EXISTS idx_measurements_child_date ON measurements(child_id, measurement_date DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_device ON measurements(device_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_status ON measurements(status) WHERE status IN ('kurang', 'risiko');
CREATE INDEX IF NOT EXISTS idx_measurements_source ON measurements(source, created_at DESC) WHERE source = 'real';
CREATE INDEX IF NOT EXISTS idx_measurements_created_at ON measurements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_child_created ON measurements(child_id, created_at DESC);

-- ============================================================================
-- Table: devices (IoT Device Registry)
-- ============================================================================
CREATE TABLE IF NOT EXISTS devices (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(50) UNIQUE NOT NULL,
  device_type VARCHAR(20) CHECK (device_type IN ('scale', 'camera', 'combo')),
  location VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  firmware_version VARCHAR(20),
  last_seen TIMESTAMPTZ,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_devices_status ON devices(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_devices_last_seen ON devices(last_seen DESC);

-- ============================================================================
-- View: children_summary (Dashboard Stats)
-- ============================================================================
CREATE OR REPLACE VIEW children_summary AS
SELECT 
  c.id,
  c.nik,
  c.name,
  c.gender,
  c.birth_date,
   (EXTRACT(YEAR FROM AGE(c.birth_date)) * 12 +
     EXTRACT(MONTH FROM AGE(c.birth_date)))::INTEGER AS age_months,
  c.parent_name,
  c.account_status,
  COUNT(m.id) AS measurement_count,
  MAX(m.measurement_date) AS last_measurement_date,
  (SELECT m2.weight_kg FROM measurements m2 
   WHERE m2.child_id = c.id 
   ORDER BY m2.measurement_date DESC, m2.created_at DESC 
   LIMIT 1) AS latest_weight_kg,
  (SELECT m2.height_cm FROM measurements m2 
   WHERE m2.child_id = c.id 
   ORDER BY m2.measurement_date DESC, m2.created_at DESC 
   LIMIT 1) AS latest_height_cm,
  (SELECT m2.status FROM measurements m2 
   WHERE m2.child_id = c.id 
   ORDER BY m2.measurement_date DESC, m2.created_at DESC 
   LIMIT 1) AS latest_status
FROM children c
LEFT JOIN measurements m ON m.child_id = c.id
WHERE c.account_status = 'Aktif'
GROUP BY c.id, c.nik, c.name, c.gender, c.birth_date, c.parent_name, c.account_status;

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Policy: Allow service role full access (for backend API)
DROP POLICY IF EXISTS "Service role has full access to children" ON children;
CREATE POLICY "Service role has full access to children" ON children
  FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "Service role has full access to measurements" ON measurements;
CREATE POLICY "Service role has full access to measurements" ON measurements
  FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "Service role has full access to devices" ON devices;
CREATE POLICY "Service role has full access to devices" ON devices
  FOR ALL USING (auth.role() = 'service_role');

-- Policy: Anon role read-only (for public dashboard if needed)
DROP POLICY IF EXISTS "Public read access to active children" ON children;
CREATE POLICY "Public read access to active children" ON children
  FOR SELECT USING (account_status = 'Aktif');

DROP POLICY IF EXISTS "Public read access to real measurements" ON measurements;
CREATE POLICY "Public read access to real measurements" ON measurements
  FOR SELECT USING (source = 'real');

-- ============================================================================
-- Database Functions
-- ============================================================================

-- Function: Calculate child age in months
CREATE OR REPLACE FUNCTION calculate_age_months(birth_date DATE)
RETURNS INTEGER AS $$
BEGIN
  RETURN EXTRACT(YEAR FROM AGE(birth_date)) * 12 + 
         EXTRACT(MONTH FROM AGE(birth_date));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function: Get child growth status
CREATE OR REPLACE FUNCTION get_growth_status(
  weight_kg DECIMAL,
  height_cm DECIMAL,
  age_months INTEGER
)
RETURNS VARCHAR AS $$
DECLARE
  expected_weight DECIMAL;
  expected_height DECIMAL;
  weight_z DECIMAL;
  height_z DECIMAL;
BEGIN
  -- Simplified WHO growth standard approximation
  expected_height := 50 + LEAST(age_months, 24) * 1.45 + GREATEST(0, age_months - 24) * 0.65;
  expected_weight := 3.3 + LEAST(age_months, 12) * 0.55 + GREATEST(0, age_months - 12) * 0.2;
  
  weight_z := (weight_kg - expected_weight) / 1.1;
  height_z := (height_cm - expected_height) / 3.2;
  
  IF height_z < -2 OR weight_z < -2.2 THEN
    RETURN 'risiko';
  ELSIF height_z < -1.2 OR weight_z < -1.2 THEN
    RETURN 'kurang';
  ELSE
    RETURN 'baik';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function: Update device last_seen timestamp
CREATE OR REPLACE FUNCTION update_device_last_seen(p_device_id VARCHAR)
RETURNS VOID AS $$
BEGIN
  UPDATE devices 
  SET last_seen = NOW() 
  WHERE device_id = p_device_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Seed Data (Test Device)
-- ============================================================================
INSERT INTO devices (device_id, device_type, location, status)
VALUES ('ESP32-SCALE-01', 'combo', 'Posyandu Melati RW 05', 'active')
ON CONFLICT (device_id) DO NOTHING;

-- ============================================================================
-- Comments
-- ============================================================================
COMMENT ON TABLE children IS 'Balita (baby/toddler) profiles with identity and birth information';
COMMENT ON TABLE measurements IS 'Growth measurements from IoT scale and AI vision system';
COMMENT ON TABLE devices IS 'IoT device registry for scales and cameras';
COMMENT ON VIEW children_summary IS 'Dashboard summary with latest measurements per child';
