# Saestu Database Migrations

## Migration Files

### 001_initial_schema.sql
Schema awal database:
- Table: `children` - Data balita
- Table: `measurements` - Riwayat pengukuran
- Table: `devices` - Registry IoT devices
- View: `children_summary` - Summary dashboard
- Functions: Helper functions untuk kalkulasi
- RLS Policies: Row Level Security
- Seed: 1 device test (ESP32-SCALE-01)

### 002_seed_data.sql
Data seed untuk development dan testing:
- **Children**: 5 balita sample (ID 1-5)
  - Muhammad Arka Pratama
  - Aisyah Huwwaida
  - Bima Sakti Nugroho
  - Siti Zahra Ramadhani
  - Rayyan Alfarizi

- **Measurements**: 7 pengukuran sample (ID 101-501)
  - 3 pengukuran untuk child_id=1
  - 1 pengukuran untuk child_id=2,3,4,5

- **New Table: monthly_reports** - Arsip laporan bulanan posyandu
  - 6 laporan bulan: Juni-November 2026
  - Fields: period, kader, coverage, status counts

- **New Table: posyandu_info** - Informasi posyandu
  - Nama posyandu
  - Kader names
  - Location
  - Active period

## Changes from Hardcoded to Database

### Frontend Files Changed

#### 1. `frontend/src/utils/saestuStorage.js`
**Before**: SEED_CHILDREN dan SEED_MEASUREMENTS arrays hardcoded
**After**: Empty arrays, data fetch from API/database
```js
// REMOVED:
const SEED_CHILDREN = [/* 5 children */]
const SEED_MEASUREMENTS = [/* 7 measurements */]

// NOW: 
ensureInitialized() returns empty arrays
Data fetched via api.getChildren(), api.getChildMeasurements()
```

#### 2. `frontend/src/pages/Laporan.jsx`
**Before**: REPORT_CHILDREN dan MONTHLY_ARCHIVES hardcoded
**After**: Fetch from API
```js
// REMOVED:
const REPORT_CHILDREN = [/* 5 children */]
const MONTHLY_ARCHIVES = [/* 6 archives */]

// NOW:
useEffect(() => {
  const children = await getChildren()
  const reports = await api.getMonthlyReports()
  const info = await api.getPosyanduInfo()
})
```

#### 3. `frontend/src/pages/DetailBalita.jsx`
**Before**: "Posyandu Melati 04" hardcoded
**After**: Fetch from api.getPosyanduInfo()

#### 4. `frontend/src/api/client.js`
**Added new API functions:**
- `getPosyanduInfo()` - GET /posyandu/info
- `updatePosyanduInfo(data)` - PUT /posyandu/info
- `getMonthlyReports(params)` - GET /reports/monthly
- `getMonthlyReport(period)` - GET /reports/monthly/:period

## Running Migrations

### On Supabase

1. Connect to Supabase SQL Editor
2. Run `001_initial_schema.sql` first
3. Run `002_seed_data.sql` second

### Local PostgreSQL

```bash
psql -U postgres -d saestu < migrations/001_initial_schema.sql
psql -U postgres -d saestu < migrations/002_seed_data.sql
```

## Backend API TODO

Backend needs to implement endpoints:

1. **GET /api/v1/posyandu/info**
   - Return posyandu_info record
   
2. **PUT /api/v1/posyandu/info**
   - Update posyandu info
   
3. **GET /api/v1/reports/monthly**
   - Return all monthly_reports
   - Support query params: limit, offset
   
4. **GET /api/v1/reports/monthly/:period**
   - Return specific monthly report by period (YYYY-MM)

## Data Flow

```
Before:
Frontend → Hardcoded Arrays → localStorage → Display

After:
Frontend → API Client → Backend → Supabase → Display
         ↓ (fallback)
     localStorage (empty by default)
```

## Notes

- localStorage still used as fallback when API unavailable
- USE_API flag in .env controls API usage: `VITE_USE_API=true`
- Seed data includes realistic NIK, names, measurements
- All timestamps use ISO 8601 format with timezone
- Sequences auto-updated after seed inserts
