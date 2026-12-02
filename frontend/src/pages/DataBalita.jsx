import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './DataBalita.module.css'
import TambahBalitaModal from '../components/TambahBalitaModal'

function calcAgeMonths(birthDateStr) {
  if (!birthDateStr) return 0
  const birth = new Date(birthDateStr)
  if (Number.isNaN(birth.getTime())) return 0
  const now = new Date()
  return Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  )
}

function formatParentName(parentName, parentType) {
  if (!parentName) return '-'
  if (/^(ibu|bapak|pak|bu)\s/i.test(parentName)) return parentName
  return `${parentType === 'ayah' ? 'Bapak' : 'Ibu'} ${parentName}`
}

function mapChildFromApi(c) {
  return {
    id: c.id,
    name: c.name,
    nik: c.nik,
    gender: c.gender,
    ageMonths: calcAgeMonths(c.birth_date),
    parentName: formatParentName(c.parent_name, c.parent_type),
    weight: c.latest_weight_grams ? Number((c.latest_weight_grams / 1000).toFixed(1)) : 0,
    height: c.latest_length_cm ? Number(c.latest_length_cm.toFixed(1)) : 0,
    status: 'baik',
    createdAt: c.created_at
  }
}

const INITIAL_CHILDREN = [
  {
    id: 1,
    name: 'Muhammad Arka Pratama',
    nik: '3404071505250001',
    gender: 'L',
    ageMonths: 14,
    parentName: 'Ibu Rina Kusuma',
    weight: 9.8,
    height: 76.2,
    status: 'baik',
    createdAt: '2026-11-30T00:00:00Z'
  },
  {
    id: 2,
    name: 'Aisyah Huwwaida',
    nik: '3404072009250002',
    gender: 'P',
    ageMonths: 12,
    parentName: 'Ibu Arinal Khusna',
    weight: 9.2,
    height: 72.2,
    status: 'kurang',
    createdAt: '2026-11-29T00:00:00Z'
  },
  {
    id: 3,
    name: 'Bima Sakti Nugroho',
    nik: '3404071002250003',
    gender: 'L',
    ageMonths: 21,
    parentName: 'Bapak Hendra Nugroho',
    weight: 10.6,
    height: 81.0,
    status: 'baik',
    createdAt: '2026-11-28T00:00:00Z'
  },
  {
    id: 4,
    name: 'Siti Zahra Ramadhani',
    nik: '3404070507250004',
    gender: 'P',
    ageMonths: 16,
    parentName: 'Ibu Dewi Lestari',
    weight: 8.6,
    height: 72.8,
    status: 'kurang',
    createdAt: '2026-11-27T00:00:00Z'
  },
  {
    id: 5,
    name: 'Rayyan Alfarizi',
    nik: '3404071811250005',
    gender: 'L',
    ageMonths: 12,
    parentName: 'Ibu Fitriani',
    weight: 8.5,
    height: 69.8,
    status: 'risiko',
    createdAt: '2026-11-26T00:00:00Z'
  }
]

function DataBalita() {
  const navigate = useNavigate()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [children, setChildren] = useState(INITIAL_CHILDREN)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('terbaru')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [activeTab, setActiveTab] = useState('semua')

  useEffect(() => {
    let active = true
    fetch('/api/v1/children')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (active && Array.isArray(data) && data.length > 0) {
          setChildren(data.map(mapChildFromApi))
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const handleAddChild = (formData) => {
    const newChild = {
      id: Date.now(),
      name: formData.name,
      nik: formData.nik,
      gender: formData.gender,
      ageMonths: calcAgeMonths(formData.birthDate),
      parentName: formatParentName(formData.parentName, formData.parentType || 'ibu'),
      weight: parseFloat(formData.birthWeight) || 0,
      height: parseFloat(formData.birthHeight) || 0,
      status: 'baik',
      createdAt: new Date().toISOString()
    }
    setChildren(prev => [newChild, ...prev])
    setIsModalOpen(false)
  }

  const filteredChildren = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const effectiveStatus = activeTab !== 'semua' ? activeTab : statusFilter

    const list = children.filter(c => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.nik.toLowerCase().includes(q) ||
        c.parentName.toLowerCase().includes(q)
      const matchesStatus = effectiveStatus === 'semua' || c.status === effectiveStatus
      return matchesQuery && matchesStatus
    })

    return [...list].sort((a, b) => {
      const da = new Date(a.createdAt || 0).getTime()
      const db = new Date(b.createdAt || 0).getTime()
      return sortOrder === 'terlama' ? da - db : db - da
    })
  }, [children, searchQuery, sortOrder, statusFilter, activeTab])

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Manajemen Balita</h2>
          <p className={styles.pageDesc}>
            Kelola data tumbuh kembang anak secara digital, akurat, dan terintegrasi untuk generasi bebas stunting.
          </p>
        </div>
        <button className={styles.btnPrimary} onClick={() => setIsModalOpen(true)}>
          <Icon name="plus" />
          <span className={styles.btnText}>Tambah Balita</span>
        </button>
      </div>

      <div className={styles.filterRow}>
        <div className={styles.searchInput}>
          <Icon name="search" />
          <input
            type="text"
            placeholder="Cari nama balita atau NIK"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className={styles.dropdown}
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="terbaru">Terbaru</option>
          <option value="terlama">Terlama</option>
        </select>
        <select
          className={styles.dropdown}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setActiveTab(e.target.value)
          }}
        >
          <option value="semua">Semua</option>
          <option value="baik">Baik</option>
          <option value="kurang">Kurang</option>
          <option value="risiko">Risiko</option>
        </select>
      </div>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'semua' ? styles.active : ''}`}
          onClick={() => setActiveTab('semua')}
        >
          Semua
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'baik' ? styles.active : ''}`}
          onClick={() => setActiveTab('baik')}
        >
          Gizi Baik
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'kurang' ? styles.active : ''}`}
          onClick={() => setActiveTab('kurang')}
        >
          Kurang
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'risiko' ? styles.active : ''}`}
          onClick={() => setActiveTab('risiko')}
        >
          Risiko Stunting
        </button>
      </div>

      <div className={styles.childList}>
        {filteredChildren.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center' }}>Belum ada data balita yang sesuai.</div>
        )}
        {filteredChildren.map(child => (
          <ChildListItem key={child.id} data={child} />
        ))}
      </div>

      <TambahBalitaModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddChild}
      />
    </div>
  )
}

function ChildListItem({ data }) {
  const navigate = useNavigate()
  const statusStyles = {
    baik: { bg: 'var(--color-success-100)', color: 'var(--color-success-700)', text: 'Baik' },
    kurang: { bg: 'var(--color-warning-100)', color: 'var(--color-warning-700)', text: 'Kurang' },
    risiko: { bg: 'var(--color-error-200)', color: 'var(--color-error-700)', text: 'Risiko' }
  }

  const genderStyles = {
    L: { 
      containerBg: 'var(--color-primary-50)', 
      boxBg: 'var(--color-primary-100)', 
      color: 'var(--color-primary-800)' 
    },
    P: { 
      containerBg: 'var(--color-error-50)', 
      boxBg: 'var(--color-error-100)', 
      color: 'var(--color-error-900)' 
    }
  }

  const status = statusStyles[data.status]
  const gender = genderStyles[data.gender]

  return (
    <div className={styles.listItem} onClick={() => navigate(`/detail-balita/${data.id}`, { state: { child: data } })}>
      <div className={styles.nameColumn}>
        <div className={styles.childName}>{data.name}</div>
        <div className={styles.childNik}>{data.nik}</div>
      </div>

      <div className={styles.genderBadge} style={{ background: gender.containerBg }}>
        <div className={styles.genderIcon} style={{ background: gender.boxBg, color: gender.color }}>
          {data.gender}
        </div>
        <span style={{ color: gender.color }}>{data.ageMonths} bulan</span>
      </div>

      <div className={styles.parentName}>{data.parentName}</div>

      <div className={styles.measurements}>
        <span>{data.weight} kg</span>
        <span> / </span>
        <span>{data.height} cm</span>
      </div>

      <div className={styles.statusBadge} style={{ background: status.bg, color: status.color }}>
        {status.text}
      </div>

      <Icon name="chevron-right" />
    </div>
  )
}

function Icon({ name }) {
  const icons = {
    'plus': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    ),
    'search': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>
    ),
    'chevron-right': (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default DataBalita
