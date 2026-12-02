import { useState, useEffect } from 'react'
import styles from './PilihBalitaModal.module.css'
import TambahBalitaModal from './TambahBalitaModal'

function calcAgeText(birthDateStr) {
  if (!birthDateStr) return '0 bulan'
  const birth = new Date(birthDateStr)
  if (Number.isNaN(birth.getTime())) return '0 bulan'
  const now = new Date()
  const months = Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  )
  return `${months} bulan`
}

function formatParentName(parentName, parentType) {
  if (!parentName) return '-'
  if (/^(ibu|bapak|pak|bu)\s/i.test(parentName)) return parentName
  return `${parentType === 'ayah' ? 'Bapak' : 'Ibu'} ${parentName}`
}

function mapChildForModal(c) {
  return {
    id: c.id,
    name: c.name,
    nik: c.nik,
    gender: c.gender,
    age: calcAgeText(c.birth_date),
    parentName: formatParentName(c.parent_name, c.parent_type)
  }
}

const INITIAL_MODAL_CHILDREN = [
  {
    id: 1,
    name: 'Muhammad Arka Pratama',
    nik: '3404071505250001',
    gender: 'L',
    age: '14 bulan',
    parentName: 'Ibu Rina Kusuma'
  },
  {
    id: 2,
    name: 'Aisyah Huwwaida',
    nik: '3404072009250002',
    gender: 'P',
    age: '12 bulan',
    parentName: 'Ibu Arinal Khusna'
  },
  {
    id: 3,
    name: 'Bima Sakti Nugroho',
    nik: '3404071002250003',
    gender: 'L',
    age: '21 bulan',
    parentName: 'Bapak Hendra Nugroho'
  }
]

function PilihBalitaModal({ isOpen, onClose, onSelect }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [showTambahBalita, setShowTambahBalita] = useState(false)
  const [children, setChildren] = useState(INITIAL_MODAL_CHILDREN)

  useEffect(() => {
    if (!isOpen) return
    let active = true
    fetch('/api/v1/children')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (active && Array.isArray(data) && data.length > 0) {
          setChildren(data.map(mapChildForModal))
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [isOpen])

  const filteredChildren = children.filter(child =>
    child.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    child.nik.includes(searchTerm)
  )

  const handleAddChild = (formData) => {
    const newChild = {
      id: Date.now(),
      name: formData.name,
      nik: formData.nik,
      gender: formData.gender,
      age: calcAgeText(formData.birthDate),
      parentName: formatParentName(formData.parentName, formData.parentType || 'ibu')
    }
    setChildren(prev => [newChild, ...prev])
    setSelectedId(newChild.id)
    setShowTambahBalita(false)
  }

  if (!isOpen) return null

  return (
    <>
    {!showTambahBalita && (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div>
            <h3 className={styles.modalTitle}>Pilih Balita untuk Diukur</h3>
            <p className={styles.modalDesc}>Daftarkan balita dengan melengkapi identitas berikut.</p>
          </div>
          <button className={styles.closeButton} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        {/* Search & Add Child */}
        <div className={styles.searchRow}>
          <div className={styles.searchBox}>
            <Icon name="search" />
            <input
              type="text"
              placeholder="Cari nama balita atau NIK"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <button
            type="button"
            className={styles.btnAddChild}
            onClick={() => setShowTambahBalita(true)}
          >
            <span>Tambah Balita</span>
            <Icon name="plus" />
          </button>
        </div>

        {/* Children List */}
        <div className={styles.childrenList}>
          {filteredChildren.map(child => (
            <div 
              key={child.id} 
              className={`${styles.childItem} ${selectedId === child.id ? styles.selected : ''}`}
              onClick={() => setSelectedId(child.id)}
            >
              <div className={styles.childInfo}>
                <div className={styles.childName}>{child.name}</div>
                <div className={styles.childMeta}>
                  <span className={styles.childNik}>{child.nik}</span>
                </div>
              </div>
              <div className={styles.childRight}>
                <span className={`${styles.genderBadge} ${child.gender === 'L' ? styles.male : styles.female}`}>
                  {child.gender === 'L' ? (
                    <><span className={styles.genderIcon}>L</span> {child.age}</>
                  ) : (
                    <><span className={styles.genderIcon}>P</span> {child.age}</>
                  )}
                </span>
                <span className={styles.parentName}>{child.parentName}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button className={styles.btnSecondary} onClick={onClose}>
            Batal
          </button>
          <button 
            className={styles.btnPrimary}
            onClick={() => {
              const selected = filteredChildren.find(c => c.id === selectedId)
              if (selected) onSelect(selected)
            }}
            disabled={!selectedId}
          >
            Mulai Pengukuran
          </button>
        </div>
      </div>
    </div>
    )}

    <TambahBalitaModal
      isOpen={showTambahBalita}
      onClose={() => setShowTambahBalita(false)}
      onSubmit={handleAddChild}
    />
    </>
  )
}

function Icon({ name }) {
  const icons = {
    'close': (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    ),
    'search': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>
    ),
    'plus': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default PilihBalitaModal
