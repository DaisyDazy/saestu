import { useLocation } from 'react-router-dom'
import styles from './TopHeader.module.css'

function TopHeader() {
  const location = useLocation()
  
  const pageTitles = {
    '/dashboard': 'Dashboard',
    '/data-balita': 'Data Balita',
    '/laporan': 'Laporan',
    '/ukur-sekarang': 'Ukur Sekarang'
  }

  const title = pageTitles[location.pathname] || 'Dashboard'

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <h1 className={styles.title}>{title}</h1>
        
        <div className={styles.actions}>
          <div className={styles.searchInput}>
            <Icon name="search" />
            <input type="text" placeholder="Cari" />
          </div>
          
          <button className={styles.notificationBtn}>
            <Icon name="bell" />
          </button>
        </div>
      </div>
    </header>
  )
}

function Icon({ name }) {
  const icons = {
    'search': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>
    ),
    'bell': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
    )
  }

  return <span className={styles.icon}>{icons[name]}</span>
}

export default TopHeader
