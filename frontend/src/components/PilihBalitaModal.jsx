import { useState } from 'react'
import styles from './PilihBalitaModal.module.css'

function PilihBalitaModal({ isOpen, onClose, onSelect }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [children] = useState([
    {
      id: 1,
      name: 'Muhammad Arka Pratama',
      nik: '340407012893821',
      gender: 'L',
      age: '14 bulan',
      parentName: 'Ibu Rina Kusuma'
    },
    {
      id: 2,
      name: 'Aisyah Huwwaida',
      nik: '340407012893821',
      gender: 'P',
      age: '12 bulan',
      parentName: 'Ibu Arinal Khusna'
    },
    {
      id: 3,
      name: 'Muhammad Arka Pratama',
      nik: '340407012893821',
      gender: 'L',
      age: '14 bulan',
      parentName: 'Ibu Rina Kusuma'
    }
  ])

  const filteredChildren = children.filter(child =>
    child.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    child.nik.includes(searchTerm)
  )

  if (!isOpen) return null

  return (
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

        {/* Search */}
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
    )
  }

  return icons[name] || null
}

export default PilihBalitaModal
