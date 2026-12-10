import { api } from '../api/client'

const CHILDREN_KEY = 'saestu_children_v1'
const MEASUREMENTS_KEY = 'saestu_measurements_v1'

// Check if backend supports PostgreSQL API
// Local/demo deploy uses seed data until backend is configured explicitly.
const USE_API = import.meta.env.VITE_USE_API === 'true'

const SEED_CHILDREN = [
  {
    id: 1,
    name: 'Muhammad Arka Pratama',
    nik: '3404071505250001',
    gender: 'L',
    birthPlace: 'Sleman',
    birthDate: '2025-05-15',
    birthWeight: 3.1,
    birthHeight: 49.0,
    parentName: 'Ibu Rina Kusuma',
    parentType: 'ibu',
    address: 'Jalan Melati A7, Bandung',
    email: 'rinakusuma@saestu.com',
    phone: '085320202017',
    accountStatus: 'Aktif',
    createdAt: '2026-11-30T08:00:00Z'
  },
  {
    id: 2,
    name: 'Aisyah Huwwaida',
    nik: '3404072009250002',
    gender: 'P',
    birthPlace: 'Yogyakarta',
    birthDate: '2025-09-20',
    birthWeight: 2.9,
    birthHeight: 48.0,
    parentName: 'Ibu Arinal Khusna',
    parentType: 'ibu',
    address: 'Jl. Kenanga No. 12, Sleman',
    email: 'arinalkhusna@saestu.com',
    phone: '081234567890',
    accountStatus: 'Aktif',
    createdAt: '2026-11-29T08:00:00Z'
  },
  {
    id: 3,
    name: 'Bima Sakti Nugroho',
    nik: '3404071002250003',
    gender: 'L',
    birthPlace: 'Bantul',
    birthDate: '2025-02-10',
    birthWeight: 3.3,
    birthHeight: 50.0,
    parentName: 'Bapak Hendra Nugroho',
    parentType: 'ayah',
    address: 'Jl. Parangtritis KM 6, Bantul',
    email: 'hendra.nugroho@saestu.com',
    phone: '081328001122',
    accountStatus: 'Aktif',
    createdAt: '2026-11-28T08:00:00Z'
  },
  {
    id: 4,
    name: 'Siti Zahra Ramadhani',
    nik: '3404070507250004',
    gender: 'P',
    birthPlace: 'Sleman',
    birthDate: '2025-07-05',
    birthWeight: 2.8,
    birthHeight: 47.5,
    parentName: 'Ibu Dewi Lestari',
    parentType: 'ibu',
    address: 'Jl. Kaliurang KM 8, Sleman',
    email: 'dewi.lestari@saestu.com',
    phone: '085712345678',
    accountStatus: 'Aktif',
    createdAt: '2026-11-27T08:00:00Z'
  },
  {
    id: 5,
    name: 'Rayyan Alfarizi',
    nik: '3404071811250005',
    gender: 'L',
    birthPlace: 'Yogyakarta',
    birthDate: '2025-11-18',
    birthWeight: 2.7,
    birthHeight: 46.8,
    parentName: 'Ibu Fitriani',
    parentType: 'ibu',
    address: 'Jl. Magelang No. 45, Yogyakarta',
    email: 'fitriani@saestu.com',
    phone: '082198765432',
    accountStatus: 'Aktif',
    createdAt: '2026-11-26T08:00:00Z'
  }
]

const SEED_MEASUREMENTS = [
  {
    id: 101,
    childId: 1,
    date: '2026-11-15',
    ageMonths: 18,
    weight: 9.8,
    height: 76.2,
    headCircumference: 46.5,
    status: 'baik',
    method: 'Timbangan IoT & AI Vision',
    kia: { asiStatus: 'dilanjutkan', mpasiStatus: 'sudah', vitaminAStatus: 'sudah', vitaminADose: 'biru', immunizationStatus: 'lengkap' }
  },
  {
    id: 102,
    childId: 1,
    date: '2026-10-15',
    ageMonths: 17,
    weight: 9.5,
    height: 75.1,
    headCircumference: 46.2,
    status: 'baik',
    method: 'Timbangan IoT'
  },
  {
    id: 103,
    childId: 1,
    date: '2026-09-15',
    ageMonths: 16,
    weight: 9.2,
    height: 73.9,
    headCircumference: 45.9,
    status: 'baik',
    method: 'Timbangan IoT'
  },
  {
    id: 201,
    childId: 2,
    date: '2026-11-14',
    ageMonths: 14,
    weight: 9.2,
    height: 72.2,
    headCircumference: 45.0,
    status: 'kurang',
    method: 'AI Vision',
    kia: { asiStatus: 'dilanjutkan', mpasiStatus: 'sudah', vitaminAStatus: 'sudah', vitaminADose: 'biru', immunizationStatus: 'lengkap' }
  },
  {
    id: 301,
    childId: 3,
    date: '2026-11-12',
    ageMonths: 21,
    weight: 10.6,
    height: 81.0,
    headCircumference: 47.4,
    status: 'baik',
    method: 'Timbangan IoT & AI Vision',
    kia: { asiStatus: 'berhenti', mpasiStatus: 'sudah', vitaminAStatus: 'sudah', vitaminADose: 'merah', immunizationStatus: 'lengkap' }
  },
  {
    id: 401,
    childId: 4,
    date: '2026-11-10',
    ageMonths: 16,
    weight: 8.6,
    height: 72.8,
    headCircumference: 44.8,
    status: 'kurang',
    method: 'AI Vision',
    kia: { asiStatus: 'dilanjutkan', mpasiStatus: 'sudah', vitaminAStatus: 'belum', vitaminADose: 'biru', immunizationStatus: 'belum' }
  },
  {
    id: 501,
    childId: 5,
    date: '2026-11-08',
    ageMonths: 12,
    weight: 8.5,
    height: 69.8,
    headCircumference: 44.2,
    status: 'risiko',
    method: 'AI Vision',
    kia: { asiStatus: 'dilanjutkan', mpasiStatus: 'sudah', vitaminAStatus: 'sudah', vitaminADose: 'biru', immunizationStatus: 'belum' }
  }
]

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore quota/storage errors in restricted environments
  }
}

function ensureInitialized() {
  let children = readJson(CHILDREN_KEY)
  if (!children) {
    children = SEED_CHILDREN
    writeJson(CHILDREN_KEY, children)
  }
  let measurements = readJson(MEASUREMENTS_KEY)
  if (!measurements) {
    measurements = SEED_MEASUREMENTS
    writeJson(MEASUREMENTS_KEY, measurements)
  }
  return { children, measurements }
}

/** Hitung usia anak dalam bulan dari tanggal lahir ISO. */
export function calcAgeMonths(birthDateStr) {
  if (!birthDateStr) return 0
  const birth = new Date(birthDateStr)
  if (Number.isNaN(birth.getTime())) return 0
  const now = new Date()
  return Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  )
}

/** Format nama orang tua dengan sapaan Ibu/Bapak bila belum ada. */
export function formatParentName(parentName, parentType = 'ibu') {
  if (!parentName) return '-'
  if (/^(ibu|bapak|pak|bu)\s/i.test(parentName)) return parentName
  return `${parentType === 'ayah' ? 'Bapak' : 'Ibu'} ${parentName}`
}

/** Format tanggal ISO (YYYY-MM-DD) menjadi DD-MM-YYYY. */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return '-'
  if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) return dateStr
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}-${mm}-${yyyy}`
}

/** Kembalikan konfigurasi tampilan badge status gizi. */
export function getStatusMeta(status) {
  const map = {
    baik: {
      key: 'baik',
      shortLabel: 'Baik',
      fullLabel: 'Gizi Baik',
      bg: 'var(--color-success-100)',
      color: 'var(--color-success-700)'
    },
    kurang: {
      key: 'kurang',
      shortLabel: 'Kurang',
      fullLabel: 'Gizi Kurang',
      bg: 'var(--color-warning-100)',
      color: 'var(--color-warning-700)'
    },
    risiko: {
      key: 'risiko',
      shortLabel: 'Risiko',
      fullLabel: 'Risiko Stunting',
      bg: 'var(--color-error-200)',
      color: 'var(--color-error-700)'
    }
  }
  return map[status] || map.baik
}

/** Kembalikan konfigurasi tampilan badge jenis kelamin. */
export function getGenderMeta(gender) {
  if (gender === 'P') {
    return {
      code: 'P',
      label: 'Perempuan',
      containerBg: 'var(--color-error-50)',
      boxBg: 'var(--color-error-100)',
      color: 'var(--color-error-900)'
    }
  }
  return {
    code: 'L',
    label: 'Laki-laki',
    containerBg: 'var(--color-primary-50)',
    boxBg: 'var(--color-primary-100)',
    color: 'var(--color-primary-800)'
  }
}

/** Estimasi status pertumbuhan sederhana untuk konsistensi tampilan demo. */
export function computeGrowthAssessment({ weight, height, ageMonths }) {
  const w = parseFloat(weight) || 0
  const h = parseFloat(height) || 0
  const m = Math.max(1, parseInt(ageMonths, 10) || 12)

  // Referensi aproksimasi panjang/berat balita usia 0-60 bulan
  const expectedHeight = 50 + Math.min(m, 24) * 1.45 + Math.max(0, m - 24) * 0.65
  const expectedWeight = 3.3 + Math.min(m, 12) * 0.55 + Math.max(0, m - 12) * 0.2

  const pbZ = h > 0 ? Number(((h - expectedHeight) / 3.2).toFixed(2)) : 0
  const bbZ = w > 0 ? Number(((w - expectedWeight) / 1.1).toFixed(2)) : 0
  const bbPbZ = Number((((bbZ + pbZ) / 2) * 0.8).toFixed(2))

  let status = 'baik'
  if (pbZ < -2 || bbZ < -2.2) {
    status = 'risiko'
  } else if (pbZ < -1.2 || bbZ < -1.2) {
    status = 'kurang'
  }

  return {
    status,
    bbZ: `${bbZ >= 0 ? '+' : ''}${bbZ.toFixed(1)} SD`,
    pbZ: `${pbZ >= 0 ? '+' : ''}${pbZ.toFixed(1)} SD`,
    bbPbZ: `${bbPbZ >= 0 ? '+' : ''}${bbPbZ.toFixed(1)} SD`
  }
}

/** Ambil seluruh pengukuran diurutkan terbaru ke terlama. */
export function getMeasurements() {
  const { measurements } = ensureInitialized()
  return [...measurements].sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id)
}

/** Ambil daftar anak beserta ringkasan pengukuran terakhirnya. */
export async function getChildren() {
  if (USE_API) {
    try {
      const response = await api.getChildren({ status: 'Aktif' })
      // API may return a bare array or an envelope such as { data: [...] }.
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.children)
            ? response.children
            : []
      return data.map(child => ({
        id: child.id,
        name: child.name,
        nik: child.nik,
        gender: child.gender,
        birthDate: child.birth_date,
        ageMonths: child.age_months,
        parentName: child.parent_name,
        weight: child.latest_weight_kg || 0,
        height: child.latest_height_cm || 0,
        status: child.latest_status || 'baik',
        lastMeasuredDate: child.last_measurement_date,
        measurementCount: child.measurement_count
      }))
    } catch (err) {
      console.error('Failed to fetch children from API:', err)
      // Fallback to localStorage
    }
  }

  // localStorage fallback
  const { children, measurements } = ensureInitialized()
  return children.map(child => {
    const childHistory = measurements
      .filter(m => Number(m.childId) === Number(child.id))
      .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id)
    const latest = childHistory[0]
    return {
      ...child,
      ageMonths: calcAgeMonths(child.birthDate),
      weight: latest ? latest.weight : Number(child.birthWeight) || 0,
      height: latest ? latest.height : Number(child.birthHeight) || 0,
      headCircumference: latest?.headCircumference ?? null,
      status: latest?.status || 'baik',
      lastMeasuredDate: latest?.date || null,
      measurementCount: childHistory.length
    }
  })
}

/** Ambil satu anak berdasarkan ID. */
export async function getChildById(id) {
  if (USE_API) {
    try {
      const child = await api.getChild(id)
      return {
        id: child.id,
        name: child.name,
        nik: child.nik,
        gender: child.gender,
        birthDate: child.birth_date,
        birthPlace: child.birth_place,
        birthWeight: child.birth_weight_kg,
        birthHeight: child.birth_height_cm,
        parentName: child.parent_name,
        parentType: child.parent_type,
        address: child.address,
        email: child.email,
        phone: child.phone,
        accountStatus: child.account_status,
        ageMonths: calcAgeMonths(child.birth_date)
      }
    } catch (err) {
      console.error('Failed to fetch child:', err)
      return null
    }
  }

  const list = await getChildren()
  return list.find(c => Number(c.id) === Number(id)) || null
}

/** Ambil riwayat pengukuran milik satu anak. */
export async function getMeasurementsForChild(childId) {
  if (USE_API) {
    try {
      const data = await api.getChildMeasurements(childId, { limit: 100 })
      return data.map(m => ({
        id: m.id,
        childId: m.child_id,
        date: m.measurement_date,
        ageMonths: m.age_months,
        weight: m.weight_kg,
        height: m.height_cm,
        headCircumference: m.head_circumference_cm,
        status: m.status || 'baik',
        method: m.method,
        photoUrl: m.photo_url
      }))
    } catch (err) {
      console.error('Failed to fetch measurements:', err)
      return []
    }
  }

  return getMeasurements().filter(m => Number(m.childId) === Number(childId))
}

/** Tambahkan balita baru dan simpan ke localStorage. */
export async function addChild(formData) {
  if (USE_API) {
    try {
      const response = await api.createChild({
        nik: formData.nik,
        name: formData.name,
        gender: formData.gender,
        birth_date: formData.birthDate,
        birth_place: formData.birthPlace,
        birth_weight_kg: parseFloat(formData.birthWeight) || 0,
        birth_height_cm: parseFloat(formData.birthHeight) || 0,
        parent_name: formData.parentName,
        parent_type: formData.parentType || 'ibu',
        address: formData.address,
        email: formData.email,
        phone: formData.phone
      })
      return response.data
    } catch (err) {
      console.error('Failed to add child:', err)
      throw err
    }
  }

  // localStorage fallback
  const { children } = ensureInitialized()
  const newChild = {
    id: Date.now(),
    name: formData.name?.trim() || 'Balita Baru',
    nik: formData.nik?.trim() || '-',
    gender: formData.gender || 'L',
    birthPlace: formData.birthPlace?.trim() || '-',
    birthDate: formData.birthDate || new Date().toISOString().slice(0, 10),
    birthWeight: parseFloat(formData.birthWeight) || 0,
    birthHeight: parseFloat(formData.birthHeight) || 0,
    parentName: formatParentName(formData.parentName, formData.parentType || 'ibu'),
    parentType: formData.parentType || 'ibu',
    address: formData.address?.trim() || '-',
    email: formData.email?.trim() || '-',
    phone: formData.phone?.trim() || '-',
    accountStatus: 'Aktif',
    createdAt: new Date().toISOString()
  }
  const updated = [newChild, ...children]
  writeJson(CHILDREN_KEY, updated)
  return await getChildById(newChild.id)
}

/** Perbarui informasi identitas balita di localStorage. */
export function updateChild(id, updates) {
  const { children } = ensureInitialized()
  const updated = children.map(c => {
    if (Number(c.id) !== Number(id)) return c
    return {
      ...c,
      ...updates,
      birthWeight: updates.birthWeight !== undefined ? parseFloat(updates.birthWeight) || 0 : c.birthWeight,
      birthHeight: updates.birthHeight !== undefined ? parseFloat(updates.birthHeight) || 0 : c.birthHeight
    }
  })
  writeJson(CHILDREN_KEY, updated)
  return getChildById(id)
}

/** Sinkronkan data anak dari API backend jika tersedia. */
export function mergeApiChildren(apiList) {
  if (!Array.isArray(apiList) || apiList.length === 0) return getChildren()
  const { children } = ensureInitialized()
  const existingIds = new Set(children.map(c => Number(c.id)))
  const mapped = apiList.map(c => ({
    id: c.id,
    name: c.name,
    nik: c.nik,
    gender: c.gender || 'L',
    birthPlace: c.birth_place || '-',
    birthDate: c.birth_date || '',
    birthWeight: c.birth_weight_kg || (c.latest_weight_grams ? Number((c.latest_weight_grams / 1000).toFixed(1)) : 0),
    birthHeight: c.birth_height_cm || (c.latest_length_cm ? Number(c.latest_length_cm.toFixed(1)) : 0),
    parentName: formatParentName(c.parent_name, c.parent_type),
    parentType: c.parent_type || 'ibu',
    address: c.address || '-',
    email: c.email || '-',
    phone: c.phone || '-',
    accountStatus: 'Aktif',
    createdAt: c.created_at || new Date().toISOString()
  }))
  const additions = mapped.filter(m => !existingIds.has(Number(m.id)))
  if (additions.length > 0) {
    writeJson(CHILDREN_KEY, [...additions, ...children])
  }
  return getChildren()
}

/** Tambahkan hasil pengukuran baru untuk seorang anak. */
export function addMeasurement(childId, input) {
  const { measurements } = ensureInitialized()
  const child = getChildById(childId)
  const ageMonths = child ? child.ageMonths : 12
  const weight = Number((parseFloat(input.weight) || 0).toFixed(1))
  const height = Number((parseFloat(input.height) || 0).toFixed(1))
  const headCircumference = Number((parseFloat(input.headCircumference) || 0).toFixed(1))
  const assessment = computeGrowthAssessment({ weight, height, ageMonths })

  const record = {
    id: Date.now(),
    childId: Number(childId),
    date: input.date || new Date().toISOString().slice(0, 10),
    ageMonths,
    weight,
    height,
    headCircumference,
    status: input.status || assessment.status,
    method: input.method || 'AI Vision',
    kia: input.kia || null
  }
  writeJson(MEASUREMENTS_KEY, [record, ...measurements])
  return record
}

/** Hapus satu catatan pengukuran berdasarkan ID. */
export function deleteMeasurement(measurementId) {
  const { measurements } = ensureInitialized()
  const filtered = measurements.filter(m => Number(m.id) !== Number(measurementId))
  writeJson(MEASUREMENTS_KEY, filtered)
  return filtered
}
