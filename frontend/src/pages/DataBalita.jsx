import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import styles from './DataBalita.module.css'
import TambahBalitaModal from '../components/TambahBalitaModal'
import {
  getChildren,
  addChild,
  mergeApiChildren,
  getStatusMeta,
  getGenderMeta
} from '../utils/saestuStorage'
import { apiFetch } from '../utils/api'

const USE_API = import.meta.env.VITE_USE_API === 'true'

function DataBalita() {
  const [searchParams] = useSearchParams()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [children, setChildren] = useState([])
  const safeChildren = Array.isArray(children) ? children : []

  const normalizeChildren = (value) => {
    if (Array.isArray(value)) return value
    if (Array.isArray(value?.data)) return value.data
    if (Array.isArray(value?.children)) return value.children
    return []
  }
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '')
  const [sortOrder, setSortOrder] = useState('terbaru')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [activeTab, setActiveTab] = useState('semua')
  const [toastChildName, setToastChildName] = useState(null)

  useEffect(() => {
    const qParam = searchParams.get('q')
    if (qParam !== null) {
      setSearchQuery(qParam)
    }
  }, [searchParams])

  useEffect(() => {
    let active = true
    getChildren().then(data => {
      if (active) setChildren(normalizeChildren(data))
    })
    if (!USE_API) return () => { active = false }
    apiFetch('/api/v1/children')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        const list = normalizeChildren(data)
        if (active && list.length > 0) {
          setChildren(mergeApiChildren(list))
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const handleAddChild = (formData) => {
    const saved = addChild(formData)
    getChildren().then(data => setChildren(normalizeChildren(data)))
    setIsModalOpen(false)
    setToastChildName(saved.name)
    setTimeout(() => {
      setToastChildName(prev => (prev === saved.name ? null : prev))
    }, 3500)
  }

  const tabCounts = useMemo(() => ({
    semua: safeChildren.length,
    baik: safeChildren.filter(c => c.status === 'baik').length,
    kurang: safeChildren.filter(c => c.status === 'kurang').length,
    risiko: safeChildren.filter(c => c.status === 'risiko').length
  }), [safeChildren])

  const filteredChildren = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const effectiveStatus = activeTab !== 'semua' ? activeTab : statusFilter

    const list = safeChildren.filter(c => {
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
  }, [safeChildren, searchQuery, sortOrder, statusFilter, activeTab])

  return (
    <div className={styles.container}>
      {toastChildName && (
        <div className={styles.successToast}>
          <Icon name="check-circle" />
          <div>
            <div className={styles.toastTitle}>Balita Terdaftar</div>
            <div className={styles.toastDesc}>
              {toastChildName} berhasil ditambahkan.
            </div>
          </div>
          <button
            type="button"
            className={styles.toastClose}
            onClick={() => setToastChildName(null)}
            aria-label="Tutup notifikasi"
          >
            <Icon name="close" />
          </button>
        </div>
      )}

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
          onClick={() => { setActiveTab('semua'); setStatusFilter('semua') }}
        >
          Semua ({tabCounts.semua})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'baik' ? styles.active : ''}`}
          onClick={() => { setActiveTab('baik'); setStatusFilter('baik') }}
        >
          Gizi Baik ({tabCounts.baik})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'kurang' ? styles.active : ''}`}
          onClick={() => { setActiveTab('kurang'); setStatusFilter('kurang') }}
        >
          Kurang ({tabCounts.kurang})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'risiko' ? styles.active : ''}`}
          onClick={() => { setActiveTab('risiko'); setStatusFilter('risiko') }}
        >
          Risiko Stunting ({tabCounts.risiko})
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
  const status = getStatusMeta(data.status)
  const gender = getGenderMeta(data.gender)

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
        {status.shortLabel}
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
    ),
    'check-circle': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
    ),
    'close': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default DataBalita
