import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import styles from './Dashboard.module.css'
import { getChildren, getMeasurements, getStatusMeta, getGenderMeta } from '../utils/saestuStorage'

function Dashboard() {
  const [children, setChildren] = useState([])
  const [measurements, setMeasurements] = useState([])

  useEffect(() => {
    let active = true
    getChildren().then(data => {
      if (active) setChildren(Array.isArray(data) ? data : [])
    })
    setMeasurements(getMeasurements())
    return () => { active = false }
  }, [])

  const totalChildren = children.length
  const measuredCount = children.filter(c => c.measurementCount > 0).length
  const unmeasured = Math.max(0, totalChildren - measuredCount)
  const percentage = totalChildren > 0 ? Number(((measuredCount / totalChildren) * 100).toFixed(1)) : 0

  const childMap = new Map(children.map(c => [Number(c.id), c]))
  const latestMeasurements = measurements.slice(0, 5).map(m => {
    const child = childMap.get(Number(m.childId))
    return {
      id: child?.id ?? m.childId,
      measurementId: m.id,
      name: child?.name || 'Balita',
      nik: child?.nik || '-',
      gender: child?.gender || 'L',
      ageMonths: m.ageMonths ?? child?.ageMonths ?? 0,
      parentName: child?.parentName || '-',
      weight: m.weight,
      height: m.height,
      status: m.status || 'baik'
    }
  })

  return (
    <div className={styles.dashboard}>
      <div className={styles.statsRow}>
        <div className={styles.gradientCard}>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>Cakupan Penimbangan</h3>
            <div className={styles.percentage}>{percentage}%</div>
            
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${percentage}%` }}
              />
            </div>
            
            <div className={styles.summary}>
              <span className={styles.bold}>{measuredCount}</span>
              <span> dari </span>
              <span>{totalChildren} balita</span>
            </div>
          </div>
        </div>

        <StatsCard
          title="Total Balita"
          value={totalChildren}
          description="balita terdaftar"
          link="Data balita"
          to="/data-balita"
          iconBg="var(--color-primary-100)"
          icon="user"
        />

        <StatsCard
          title="Belum Diukur"
          value={unmeasured}
          description={unmeasured === 0 ? 'semua sudah terukur' : 'balita perlu kunjungan'}
          link="Ukur sekarang"
          to="/ukur-sekarang"
          iconBg="var(--color-success-100)"
          icon="airplay"
        />
      </div>

      <div className={styles.measurementSection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Pengukuran Terbaru</h3>
          <Link to="/data-balita" className={styles.viewAll}>
            Lihat semua
            <Icon name="arrow-right" />
          </Link>
        </div>

        <div className={styles.measurementList}>
          {latestMeasurements.map(item => (
            <MeasurementItem key={item.measurementId} data={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

function StatsCard({ title, value, description, link, to, iconBg, icon }) {
  const navigate = useNavigate()

  return (
    <div className={styles.statsCard}>
      <div className={styles.statsContent}>
        <div className={styles.statsInfo}>
          <h3 className={styles.statsTitle}>{title}</h3>
          <div className={styles.statsValue}>
            <span className={styles.bigNumber}>{value}</span>
            <span className={styles.statsDesc}>{description}</span>
          </div>
        </div>
        
        <Link to={to} className={styles.statsLink}>
          {link}
          <Icon name="arrow-right" />
        </Link>
      </div>
      
      <button type="button" className={styles.iconButton} style={{ background: iconBg }} onClick={() => navigate(to)}>
        <Icon name={icon} />
      </button>
    </div>
  )
}

function MeasurementItem({ data }) {
  const navigate = useNavigate()
  const status = getStatusMeta(data.status)
  const gender = getGenderMeta(data.gender)

  return (
    <div
      className={styles.measurementItem}
      onClick={() => navigate(`/detail-balita/${data.id}`, { state: { child: data } })}
    >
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
    </div>
  )
}

function Icon({ name }) {
  const icons = {
    'user': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    'airplay': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/>
        <polygon points="12 15 17 21 7 21 12 15"/>
      </svg>
    ),
    'arrow-right': (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default Dashboard
