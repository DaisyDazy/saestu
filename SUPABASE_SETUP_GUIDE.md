# Supabase Setup Guide

Complete guide untuk setup Supabase PostgreSQL database untuk Saestu IoT Baby Scale System.

---

## 1. Create Supabase Project

### Windows
```powershell
# 1. Buka browser ke https://supabase.com/dashboard
# 2. Klik "New Project"
# 3. Configure:
#    - Name: saestu-iot-production
#    - Database Password: [Generate strong password - save it!]
#    - Region: Southeast Asia (Singapore)
#    - Pricing Plan: Free tier (500MB storage)
# 4. Wait 2-3 minutes untuk provisioning
```

### Linux / macOS
```bash
# Same steps as Windows, menggunakan web browser
# https://supabase.com/dashboard
```

---

## 2. Get Database Connection String

1. Navigate ke **Settings → Database** di Supabase Dashboard
2. Copy **Connection String** dengan mode **Transaction** (untuk Go backend)

### Format Connection String:
```
postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

**Important:** Ganti `[PASSWORD]` dengan password yang dibuat saat setup project.

### Connection Modes:
- **Transaction mode (port 6543)**: Untuk Go backend (recommended)
- **Session mode (port 5432)**: Untuk migrations/debugging
- **Direct connection**: Untuk pgAdmin/tools

---

## 3. Run Database Migration

### Option A: Supabase SQL Editor (Recommended)

**Windows / Linux / macOS:**

1. Buka Supabase Dashboard → **SQL Editor**
2. Klik **New Query**
3. Copy paste isi file `migrations/001_initial_schema.sql`
4. Klik **Run**
5. Wait sampai success (biasanya < 10 detik)

### Option B: Supabase CLI

**Windows:**
```powershell
# Install Supabase CLI
scoop install supabase

# Login
supabase login

# Link project
supabase link --project-ref [PROJECT_REF]

# Apply migration
supabase db push
```

**Linux:**
```bash
# Install Supabase CLI
curl -sL https://github.com/supabase/cli/releases/download/v1.123.4/supabase_linux_amd64.deb -o supabase.deb
sudo dpkg -i supabase.deb

# Login
supabase login

# Link project
supabase link --project-ref [PROJECT_REF]

# Apply migration
supabase db push
```

**macOS:**
```bash
# Install Supabase CLI
brew install supabase/tap/supabase

# Login
supabase login

# Link project
supabase link --project-ref [PROJECT_REF]

# Apply migration
supabase db push
```

---

## 4. Get API Keys

1. Navigate ke **Settings → API** di Supabase Dashboard
2. Copy keys:
   - **Project URL**: `https://[PROJECT_REF].supabase.co`
   - **anon public key**: For frontend (read-only via RLS)
   - **service_role key**: For backend (full access)

**⚠️ WARNING:** `service_role` key bypass RLS policies. Never expose ke frontend!

---

## 5. Setup Environment Variables

### Backend (.env)

**Windows:**
```powershell
# Copy template
copy .env.example .env

# Edit .env dengan Notepad atau VS Code
notepad .env
```

**Linux / macOS:**
```bash
# Copy template
cp .env.example .env

# Edit .env
nano .env
# or
code .env
```

**Isi .env:**
```bash
# Database
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require

# Supabase
SUPABASE_URL=https://[PROJECT_REF].supabase.co
SUPABASE_ANON_KEY=[ANON_KEY]
SUPABASE_SERVICE_KEY=[SERVICE_ROLE_KEY]

# Backend API
PORT=8080
DEVICE_API_KEY=[GENERATE_RANDOM_32_CHAR]
ALLOWED_ORIGINS=https://your-frontend.vercel.app,http://localhost:3000

# Python MediaPipe
PYTHON_BIN=python

# Feature Flags
ENABLE_MOCK=false
```

### Generate Device API Key

**Windows:**
```powershell
# PowerShell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

**Linux / macOS:**
```bash
# Generate 32-byte random key
openssl rand -base64 32
```

### Frontend (.env.local)

**All platforms:**
```bash
VITE_API_URL=http://localhost:8080/api/v1
VITE_USE_API=true
```

For production:
```bash
VITE_API_URL=https://your-backend-domain.com/api/v1
VITE_USE_API=true
```

---

## 6. Setup Supabase Storage (Photo Upload)

### Create Storage Bucket

1. Navigate ke **Storage** di Supabase Dashboard
2. Klik **New Bucket**
3. Configure:
   - **Name:** `photos`
   - **Public:** Yes (for CDN access)
   - **File size limit:** 10 MB
   - **Allowed MIME types:** `image/jpeg,image/png,image/webp`
4. Klik **Create Bucket**

### Set Storage Policies

1. Go to **Storage → Policies**
2. Klik **New Policy** untuk bucket `photos`
3. Add policies:

**Policy 1: Public read access**
```sql
CREATE POLICY "Public read access to photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'photos');
```

**Policy 2: Service role upload**
```sql
CREATE POLICY "Service role can upload photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'photos' AND
  auth.role() = 'service_role'
);
```

**Policy 3: Service role delete**
```sql
CREATE POLICY "Service role can delete photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'photos' AND
  auth.role() = 'service_role'
);
```

---

## 7. Test Connection

### Backend Test

**Windows:**
```powershell
# Run backend
go run main.go

# Check logs untuk:
# ✅ Connected to PostgreSQL
# 🐘 Using PostgreSQL database
```

**Linux / macOS:**
```bash
# Run backend
go run main.go

# Check logs
```

Expected output:
```
🐘 Using PostgreSQL database
✅ Connected to PostgreSQL (attempt 1)
📸 Uploads path  : ./uploads
==================================================
👶 Saestu IoT Baby Scale Server v2.0 running on http://localhost:8080
```

### Frontend Test

**All platforms:**
```bash
cd frontend
npm install
npm run dev
```

Expected output:
```
VITE v8.4.2  ready in X ms

➜  Local:   http://localhost:5173/
```

### API Test

**Windows (PowerShell):**
```powershell
# Test children endpoint
Invoke-RestMethod -Uri http://localhost:8080/api/v1/children
```

**Linux / macOS:**
```bash
# Test children endpoint
curl http://localhost:8080/api/v1/children
```

Expected: `[]` (empty array karena belum ada data)

---

## 8. Migrate Seed Data (Optional)

Migrate localStorage seed data ke PostgreSQL:

**All platforms:**
```bash
cd scripts
go run migrate_seed_data.go
```

Atau manual via SQL Editor:

```sql
-- Insert test children
INSERT INTO children (nik, name, gender, birth_date, birth_place, birth_weight_kg, birth_height_cm, parent_name, parent_type, address, email, phone)
VALUES 
  ('3404071505250001', 'Muhammad Arka Pratama', 'L', '2025-05-15', 'Sleman', 3.1, 49.0, 'Ibu Rina Kusuma', 'ibu', 'Jalan Melati A7, Bandung', 'rinakusuma@saestu.com', '085320202017'),
  ('3404072009250002', 'Aisyah Huwwaida', 'P', '2025-09-20', 'Yogyakarta', 2.9, 48.0, 'Ibu Arinal Khusna', 'ibu', 'Jl. Kenanga No. 12, Sleman', 'arinalkhusna@saestu.com', '081234567890');
```

---

## 9. Verify Setup

### Database Check

1. Go to **Table Editor** di Supabase Dashboard
2. Check tables ada:
   - `children`
   - `measurements`
   - `devices`
3. Check view:
   - `children_summary`

### API Check

**All platforms:**
Test all endpoints:

```bash
# List children
curl http://localhost:8080/api/v1/children

# Create child (need service key)
curl -X POST http://localhost:8080/api/v1/children \
  -H "Content-Type: application/json" \
  -d '{
    "nik": "3404070101260001",
    "name": "Test Baby",
    "gender": "L",
    "birth_date": "2026-01-01",
    "birth_weight_kg": 3.2,
    "birth_height_cm": 50.0,
    "parent_name": "Ibu Test"
  }'
```

---

## 10. Production Deployment

### Backend (Railway / Render / Fly.io)

Set environment variables di dashboard:

```bash
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require
SUPABASE_URL=https://[PROJECT_REF].supabase.co
SUPABASE_SERVICE_KEY=[SERVICE_ROLE_KEY]
DEVICE_API_KEY=[YOUR_SECURE_KEY]
PORT=8080
ALLOWED_ORIGINS=https://your-frontend.vercel.app
ENABLE_MOCK=false
```

### Frontend (Vercel / Netlify)

Set environment variables:

```bash
VITE_API_URL=https://your-backend-domain.com/api/v1
VITE_USE_API=true
```

---

## Troubleshooting

### Connection Refused
- Check DATABASE_URL format correct
- Pastikan `?sslmode=require` ada di akhir connection string
- Check Supabase project status (not paused)

### Authentication Failed
- Verify password correct (no typo)
- Regenerate password di Supabase dashboard jika lupa

### RLS Policy Errors
- Backend harus pakai `service_role` key (bukan `anon` key)
- Check policies enabled via Table Editor → Policies

### Migration Failed
- Check SQL syntax (PostgreSQL vs SQLite berbeda)
- Run migrations satu per satu untuk debug
- Check Supabase logs di Dashboard → Logs

### Photo Upload Failed
- Check storage bucket `photos` exists
- Verify policies correct
- Check SUPABASE_SERVICE_KEY set correctly

---

## Support

- Supabase Docs: https://supabase.com/docs
- Saestu Docs: See `README.md`
- Issues: Create GitHub issue

---

**Setup complete!** Backend sekarang pakai PostgreSQL dengan children management API.
