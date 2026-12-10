import { useState, useEffect, useRef, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import styles from './TopHeader.module.css'
import { getChildren, getMeasurements, formatDisplayDate } from '../utils/saestuStorage'

function resolvePageTitle(pathname) {
  if (pathname.startsWith('/detail-balita')) return 'Detail Balita'
  if (pathname.startsWith('/hasil-pengukuran')) return 'Hasil Pengukuran'
  const pageTitles = {
    '/dashboard': 'Dashboard',
    '/data-balita': 'Data Balita',
    '/laporan': 'Laporan',
    '/ukur-sekarang': 'Ukur Sekarang'
  }
  return pageTitles[pathname] || 'Dashboard'
}

function buildNotifications() {
  const children = getChildren()
  const measurements = getMeasurements()
  if (!Array.isArray(children)) return []
  const childMap = new Map(children.map(c => [Number(c.id), c]))
  const items = []

  children
    .filter(c => c.measurementCount === 0)
    .forEach(c => {
      items.push({
        id: `unmeasured-${c.id}`,
        tone: 'info',
        badge: 'Belum Diukur',
        title: c.name,
        desc: 'Belum memiliki riwayat pengukuran, jadwalkan ukur.',
        to: '/ukur-sekarang',
        state: {
          selectedChild: {
            id: c.id,
            name: c.name,
            nik: c.nik,
            gender: c.gender,
            age: `${c.ageMonths} bulan`,
            parentName: c.parentName
          }
        }
      })
    })

  children
    .filter(c => c.status === 'risiko')
    .forEach(c => {
      items.push({
        id: `risiko-${c.id}`,
        tone: 'danger',
        badge: 'Risiko Stunting',
        title: c.name,
        desc: `Terakhir ${c.weight} kg / ${c.height} cm • Perlu pemantauan intensif.`,
        to: `/detail-balita/${c.id}`,
        state: { child: c }
      })
    })

  children
    .filter(c => c.status === 'kurang')
    .forEach(c => {
      items.push({
        id: `kurang-${c.id}`,
        tone: 'warning',
        badge: 'Gizi Kurang',
        title: c.name,
        desc: `Terakhir ${c.weight} kg / ${c.height} cm • Perlu pendampingan gizi.`,
        to: `/detail-balita/${c.id}`,
        state: { child: c }
      })
    })

  if (measurements[0]) {
    const latest = measurements[0]
    const child = childMap.get(Number(latest.childId))
    items.push({
      id: `latest-${latest.id}`,
      tone: 'success',
      badge: 'Pengukuran Terbaru',
      title: child?.name || 'Balita',
      desc: `${formatDisplayDate(latest.date)} • ${latest.weight} kg / ${latest.height} cm`,
      to: `/detail-balita/${latest.childId}`,
      state: child ? { child } : undefined
    })
  }

  return items
}

function TopHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [isNotifOpen, setIsNotifOpen] = useState(false)
  const [readIds, setReadIds] = useState([])
  const [refreshTick, setRefreshTick] = useState(0)
  const notifWrapperRef = useRef(null)

  const title = resolvePageTitle(location.pathname)

  // Refresh notification items on route changes or when popover opens
  useEffect(() => {
    setRefreshTick(t => t + 1)
    setIsNotifOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!isNotifOpen) return undefined
    setRefreshTick(t => t + 1)
    const handleClickOutside = (e) => {
      if (notifWrapperRef.current && !notifWrapperRef.current.contains(e.target)) {
        setIsNotifOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsNotifOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isNotifOpen])

  const notifications = useMemo(() => buildNotifications(), [refreshTick])
  const unreadCount = notifications.filter(n => !readIds.includes(n.id)).length

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const query = searchText.trim()
    navigate(query ? `/data-balita?q=${encodeURIComponent(query)}` : '/data-balita')
  }

  const handleSelectNotification = (item) => {
    setReadIds(prev => (prev.includes(item.id) ? prev : [...prev, item.id]))
    setIsNotifOpen(false)
    navigate(item.to, item.state ? { state: item.state } : undefined)
  }

  const handleMarkAllRead = () => {
    setReadIds(notifications.map(n => n.id))
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <h1 className={styles.title}>{title}</h1>
        
        <div className={styles.actions}>
          <form className={styles.searchInput} onSubmit={handleSearchSubmit}>
            <Icon name="search" />
            <input
              type="text"
              placeholder="Cari nama atau NIK..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </form>
          
          <div className={styles.notificationWrapper} ref={notifWrapperRef}>
            <button
              type="button"
              className={`${styles.notificationBtn} ${isNotifOpen ? styles.active : ''}`}
              title="Notifikasi & pengingat"
              aria-expanded={isNotifOpen}
              aria-haspopup="true"
              onClick={() => setIsNotifOpen(prev => !prev)}
            >
              <Icon name="bell" />
              {unreadCount > 0 && (
                <span className={styles.notifBadge}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className={styles.notifPopover} role="dialog" aria-label="Notifikasi">
                <div className={styles.notifHeader}>
                  <span className={styles.notifTitle}>Notifikasi</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className={styles.markReadBtn}
                      onClick={handleMarkAllRead}
                    >
                      Tandai dibaca
                    </button>
                  )}
                </div>

                <div className={styles.notifList}>
                  {notifications.length === 0 ? (
                    <div className={styles.notifEmpty}>
                      Belum ada pengingat baru.
                    </div>
                  ) : (
                    notifications.map(item => {
                      const isUnread = !readIds.includes(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`${styles.notifItem} ${isUnread ? styles.notifUnread : ''}`}
                          onClick={() => handleSelectNotification(item)}
                        >
                          <div className={styles.notifItemTop}>
                            <span className={`${styles.notifPill} ${styles[`tone_${item.tone}`]}`}>
                              {item.badge}
                            </span>
                            {isUnread && <span className={styles.unreadDot} />}
                          </div>
                          <div className={styles.notifItemTitle}>{item.title}</div>
                          <div className={styles.notifItemDesc}>{item.desc}</div>
                        </button>
                      )
                    })
                  )}
                </div>

                <div className={styles.notifFooter}>
                  <button
                    type="button"
                    className={styles.notifReportLink}
                    onClick={() => {
                      setIsNotifOpen(false)
                      navigate('/laporan')
                    }}
                  >
                    <span>Lihat Laporan Bulanan</span>
                    <Icon name="arrow-right" />
                  </button>
                </div>
              </div>
            )}
          </div>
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
    ),
    'arrow-right': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
      </svg>
    )
  }

  return <span className={styles.icon}>{icons[name]}</span>
}

export default TopHeader
