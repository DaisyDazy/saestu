import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './DataBalita.module.css'
import TambahBalitaModal from '../components/TambahBalitaModal'

function DataBalita() {
  const navigate = useNavigate()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [children] = useState([
    {
      id: 1,
      name: 'Muhammad Arka Pratama',
      nik: '340407012893821',
      gender: 'L',
      ageMonths: 14,
      parentName: 'Ibu Rina Kusuma',
      weight: 9.8,
      height: 76.2,
      status: 'baik'
    },
    {
      id: 2,
      name: 'Muhammad Arka Pratama',
      nik: '340407012893821',
      gender: 'L',
      ageMonths: 14,
      parentName: 'Ibu Rina Kusuma',
      weight: 9.8,
      height: 76.2,
      status: 'baik'
    },
    {
      id: 3,
      name: 'Aisyah Huwwaida',
      nik: '340407012893821',
      gender: 'P',
      ageMonths: 12,
      parentName: 'Ibu Arinal Khusna',
      weight: 9.2,
      height: 72.2,
      status: 'kurang'
    },
    {
      id: 4,
      name: 'Aisyah Huwwaida',
      nik: '340407012893821',
      gender: 'P',
      ageMonths: 12,
      parentName: 'Ibu Arinal Khusna',
      weight: 9.2,
      height: 72.2,
      status: 'kurang'
    },
    {
      id: 5,
      name: 'Muhammad Arka Pratama',
      nik: '340407012893821',
      gender: 'L',
      ageMonths: 14,
      parentName: 'Ibu Rina Kusuma',
      weight: 9.8,
      height: 76.2,
      status: 'risiko'
    }
  ])

  const [activeTab, setActiveTab] = useState('semua')

  const handleAddChild = (formData) => {
    console.log('New child data:', formData)
    // Here you would typically send data to backend
    setIsModalOpen(false)
    // Show success notification or add to local state
  }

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
          <input type="text" placeholder="Cari nama balita atau NIK" />
        </div>
        <select className={styles.dropdown}>
          <option>Terbaru</option>
          <option>Terlama</option>
        </select>
        <select className={styles.dropdown}>
          <option>Semua</option>
          <option>Baik</option>
          <option>Kurang</option>
          <option>Risiko</option>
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
        {children.map(child => (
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
    <div className={styles.listItem} onClick={() => navigate('/detail-balita')}>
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
