import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getChildren } from '../utils/saestuStorage'
import { api } from '../api/client'
import styles from './Laporan.module.css'

function Laporan() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('bulan-ini')
  const [reportChildren, setReportChildren] = useState([])
  const [monthlyArchives, setMonthlyArchives] = useState([])
  const [posyanduInfo, setPosyanduInfo] = useState({
    posyandu_name: 'Posyandu Melati Putih',
    kader_names: 'Siti Aminah, Dewi Kartika',
    active_period: 'Desember 2026'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const children = await getChildren()
        // Take first 5 for report sample
        const sample = children.slice(0, 5).map(child => ({
          id: child.id,
          name: child.name,
          nik: child.nik,
          gender: child.gender,
          ageMonths: child.ageMonths,
          parentName: child.parentName,
          weight: child.weight,
          height: child.height,
          status: child.status
        }))
        setReportChildren(sample)
        
        // Fetch posyandu info
        try {
          const info = await api.getPosyanduInfo()
          if (info) setPosyanduInfo(info)
        } catch (err) {
          console.warn('Failed to fetch posyandu info, using defaults:', err)
        }

        // Fetch monthly archives
        try {
          const reports = await api.getMonthlyReports()
          const formatted = reports.map(r => ({
            id: r.report_period,
            period: r.period_label,
            archivedAt: `Diarsipkan ${new Date(r.archived_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`,
            kader: r.kader_name,
            coverage: `${r.measured_children} balita • ${r.coverage_percentage}%`,
            baik: r.status_baik,
            kurang: r.status_kurang,
            risiko: r.status_risiko
          }))
          setMonthlyArchives(formatted)
        } catch (err) {
          console.warn('Failed to fetch monthly reports:', err)
        }
      } catch (error) {
        console.error('Failed to fetch report data:', error)
        setReportChildren([])
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleDownloadPDF = () => {
    window.print()
  }

  const statusStyles = {
    baik: { bg: 'var(--color-success-100)', color: 'var(--color-success-700)', text: 'Baik' },
    kurang: { bg: 'var(--color-warning-100)', color: 'var(--color-warning-700)', text: 'Kurang' },
    risiko: { bg: 'var(--color-error-200)', color: 'var(--color-error-700)', text: 'Risiko' }
  }

  if (loading) {
    return <div className={styles.container}>Loading...</div>
  }

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Laporan Posyandu</h2>
          <p className={styles.pageDesc}>
            Lihat ringkasan pertumbuhan balita bulan ini dan unduh arsip laporan PDF bulanan.
          </p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={handleDownloadPDF}>
          <Icon name="file-pdf" />
          <span>Unduh PDF Bulan Ini</span>
        </button>
      </div>

      {/* Posyandu Info Card */}
      <div className={styles.infoBanner}>
        <div className={styles.infoItem}>
          <div className={styles.infoIcon}>
            <Icon name="building" />
          </div>
          <div>
            <div className={styles.infoLabel}>Nama Posyandu</div>
            <div className={styles.infoValue}>{posyanduInfo.posyandu_name}</div>
          </div>
        </div>
        <div className={styles.infoItem}>
          <div className={styles.infoIcon}>
            <Icon name="id-card" />
          </div>
          <div>
            <div className={styles.infoLabel}>Kader Posyandu</div>
            <div className={styles.infoValue}>{posyanduInfo.kader_names}</div>
          </div>
        </div>
        <div className={styles.infoItem}>
          <div className={styles.infoIcon}>
            <Icon name="calendar" />
          </div>
          <div>
            <div className={styles.infoLabel}>Periode Aktif</div>
            <div className={styles.infoValue}>{posyanduInfo.active_period}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tab} ${activeTab === 'bulan-ini' ? styles.active : ''}`}
          onClick={() => setActiveTab('bulan-ini')}
        >
          <Icon name="chart-bar" />
          <span>Laporan Bulan Ini</span>
        </button>
        <button
          type="button"
          className={`${styles.tab} ${activeTab === 'riwayat' ? styles.active : ''}`}
          onClick={() => setActiveTab('riwayat')}
        >
          <Icon name="history" />
          <span>Riwayat Bulan Sebelumnya</span>
          <span className={styles.tabBadge}>{monthlyArchives.length}</span>
        </button>
      </div>

      {activeTab === 'bulan-ini' ? (
        <div className={styles.reportBody}>
          {/* 4 Summary Cards */}
          <div className={styles.statsGrid}>
            <div className={styles.gradientCard}>
              <div className={styles.gradientHeader}>
                <span className={styles.gradientTitle}>Cakupan Penimbangan</span>
                <Icon name="trend-up" />
              </div>
              <div className={styles.gradientValue}>85.9%</div>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: '85.9%' }} />
              </div>
              <div className={styles.gradientSub}>110 dari 128 balita terdaftar</div>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statHeader}>
                <span className={styles.statLabel}>Gizi Baik</span>
                <span className={styles.pill} style={{ background: statusStyles.baik.bg, color: statusStyles.baik.color }}>
                  Baik
                </span>
              </div>
              <div className={styles.statValueRow}>
                <span className={styles.statNumber}>98</span>
                <span className={styles.statSub}>balita (76.6%)</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statHeader}>
                <span className={styles.statLabel}>Gizi Kurang</span>
                <span className={styles.pill} style={{ background: statusStyles.kurang.bg, color: statusStyles.kurang.color }}>
                  Kurang
                </span>
              </div>
              <div className={styles.statValueRow}>
                <span className={styles.statNumber}>21</span>
                <span className={styles.statSub}>balita (16.4%)</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statHeader}>
                <span className={styles.statLabel}>Risiko Stunting</span>
                <span className={styles.pill} style={{ background: statusStyles.risiko.bg, color: statusStyles.risiko.color }}>
                  Risiko
                </span>
              </div>
              <div className={styles.statValueRow}>
                <span className={styles.statNumber}>9</span>
                <span className={styles.statSub}>balita (7.0%)</span>
              </div>
            </div>
          </div>

          {/* Chart & Analysis Row */}
          <div className={styles.middleGrid}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.cardTitle}>Grafik Pertumbuhan Bayi</h3>
                  <p className={styles.cardSub}>Tren status gizi balita (Jul – Des 2026)</p>
                </div>
                <div className={styles.legend}>
                  <span className={styles.legendItem}>
                    <span className={styles.dot} style={{ background: '#16A34A' }} />
                    Gizi Baik
                  </span>
                  <span className={styles.legendItem}>
                    <span className={styles.dot} style={{ background: '#B45309' }} />
                    Kurang
                  </span>
                  <span className={styles.legendItem}>
                    <span className={styles.dot} style={{ background: '#DC2626' }} />
                    Risiko
                  </span>
                </div>
              </div>

              <div className={styles.chartWrapper}>
                <svg viewBox="0 0 540 210" className={styles.chartSvg} role="img" aria-label="Grafik Tren Status Gizi Balita">
                  {[0, 25, 50, 75, 100].map((pct, i) => {
                    const y = 175 - i * 38
                    return (
                      <g key={pct}>
                        <text x="28" y={y + 4} textAnchor="end" fontSize="10" fill="#94A3B8">{pct}%</text>
                        <line x1="38" y1={y} x2="520" y2={y} stroke="#EEF2F6" strokeWidth="1" />
                      </g>
                    )
                  })}

                  {/* Shaded green area */}
                  <polygon
                    points="60,72 148,70 236,67 324,64 412,61 500,58 500,175 60,175"
                    fill="rgba(22, 163, 74, 0.08)"
                  />

                  {/* Gizi Baik line (~68% -> 76.6%) */}
                  <polyline
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="2.5"
                    points="60,72 148,70 236,67 324,64 412,61 500,58"
                  />
                  {/* Kurang line (~21% -> 16.4%) */}
                  <polyline
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="2"
                    points="60,143 148,144 236,146 324,147 412,149 500,150"
                  />
                  {/* Risiko line (~11% -> 7.0%) */}
                  <polyline
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="2"
                    points="60,158 148,159 236,160 324,161 412,163 500,164"
                  />

                  {[
                    { label: 'Jul', x: 60, g: 72, k: 143, r: 158 },
                    { label: 'Agu', x: 148, g: 70, k: 144, r: 159 },
                    { label: 'Sep', x: 236, g: 67, k: 146, r: 160 },
                    { label: 'Okt', x: 324, g: 64, k: 147, r: 161 },
                    { label: 'Nov', x: 412, g: 61, k: 149, r: 163 },
                    { label: 'Des', x: 500, g: 58, k: 150, r: 164, active: true }
                  ].map((pt) => (
                    <g key={pt.label}>
                      <circle cx={pt.x} cy={pt.g} r="3.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="1.5" />
                      <circle cx={pt.x} cy={pt.k} r="3.5" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />
                      <circle cx={pt.x} cy={pt.r} r="3.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text
                        x={pt.x}
                        y="196"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={pt.active ? '700' : '400'}
                        fill={pt.active ? '#004EEB' : '#64748B'}
                      >
                        {pt.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className={styles.chartFooter}>
                <div>
                  <div className={styles.footerLabel}>Rata-rata Kenaikan BB</div>
                  <div className={styles.footerValue}>+0.38 kg / bulan</div>
                </div>
                <div>
                  <div className={styles.footerLabel}>Rata-rata Tinggi Badan</div>
                  <div className={styles.footerValue}>+1.1 cm / bulan</div>
                </div>
                <div>
                  <div className={styles.footerLabel}>Perubahan Risiko</div>
                  <div className={`${styles.footerValue} ${styles.positive}`}>-2 kasus vs Nov</div>
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.cardTitle}>Analisis Olah Data Dashboard</h3>
                  <p className={styles.cardSub}>Ringkasan otomatis kondisi Posyandu bulan ini</p>
                </div>
                <span className={styles.analysisIcon}>
                  <Icon name="trend-up" />
                </span>
              </div>

              <div className={styles.analysisList}>
                <div className={styles.analysisItem}>
                  <div className={styles.analysisTitle}>Kinerja Cakupan Penimbangan</div>
                  <p className={styles.analysisDesc}>
                    Sebanyak 110 dari 128 balita (85.9%) telah ditimbang. Masih terdapat 18 balita yang perlu kunjungan rumah kader.
                  </p>
                </div>
                <div className={styles.analysisItem}>
                  <div className={styles.analysisTitle}>Perbaikan Status Gizi</div>
                  <p className={styles.analysisDesc}>
                    Proporsi Gizi Baik naik menjadi 76.6%, sementara kasus Risiko Stunting turun dari 11 menjadi 9 balita dibanding bulan lalu.
                  </p>
                </div>
                <div className={styles.analysisItem}>
                  <div className={styles.analysisTitle}>Rekomendasi Tindak Lanjut</div>
                  <p className={styles.analysisDesc}>
                    Jadwalkan Pemberian Makanan Tambahan (PMT) intensif untuk 9 balita Risiko Stunting dan pendampingan gizi 21 balita Kurang.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Registered Children Table */}
          <div className={styles.card}>
            <div className={styles.tableHeader}>
              <div>
                <h3 className={styles.cardTitle}>Data Bayi Terdaftar dalam Laporan</h3>
                <p className={styles.cardSub}>
                  Menampilkan 5 sampel pengukuran terbaru dari 128 balita terdaftar (daftar lengkap tersedia di PDF).
                </p>
              </div>
              <button type="button" className={styles.previewLink} onClick={handleDownloadPDF}>
                <span>Pratinjau Dokumen PDF</span>
                <Icon name="arrow-right" />
              </button>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Nama Balita & NIK</th>
                    <th>JK & Usia</th>
                    <th>Orang Tua / Wali</th>
                    <th>Berat / Tinggi</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reportChildren.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                        Tidak ada data balita
                      </td>
                    </tr>
                  ) : null}
                  {reportChildren.map((child) => {
                    const st = statusStyles[child.status]
                    const isMale = child.gender === 'L'
                    return (
                      <tr
                        key={child.id}
                        className={styles.clickableRow}
                        onClick={() => navigate(`/detail-balita/${child.id}`, { state: { child } })}
                      >
                        <td>
                          <div className={styles.childName}>{child.name}</div>
                          <div className={styles.childNik}>{child.nik}</div>
                        </td>
                        <td>
                          <span
                            className={styles.genderBadge}
                            style={{
                              background: isMale ? 'var(--color-primary-50)' : 'var(--color-error-50)',
                              color: isMale ? 'var(--color-primary-800)' : 'var(--color-error-900)'
                            }}
                          >
                            <span
                              className={styles.genderIcon}
                              style={{
                                background: isMale ? 'var(--color-primary-100)' : 'var(--color-error-100)'
                              }}
                            >
                              {child.gender}
                            </span>
                            {child.ageMonths} bulan
                          </span>
                        </td>
                        <td>{child.parentName}</td>
                        <td>{child.weight} kg / {child.height} cm</td>
                        <td>
                          <span className={styles.pill} style={{ background: st.bg, color: st.color }}>
                            {st.text}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.card}>
          <div className={styles.tableHeader}>
            <div>
              <h3 className={styles.cardTitle}>Log Laporan Bulanan Sebelumnya</h3>
              <p className={styles.cardSub}>
                Klik salah satu bulan untuk membuka pratinjau laporan lengkap dan mengunduh PDF.
              </p>
            </div>
            <span className={styles.archiveMeta}>Tahun 2026 • {monthlyArchives.length} Arsip Tersedia</span>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Periode</th>
                  <th>Kader</th>
                  <th>Cakupan</th>
                  <th>Kondisi Gizi (Baik / Kurang / Risiko)</th>
                  <th>Laporan PDF</th>
                </tr>
              </thead>
              <tbody>
                {monthlyArchives.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                      Belum ada arsip laporan bulanan
                    </td>
                  </tr>
                ) : null}
                {monthlyArchives.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className={styles.childName}>{item.period}</div>
                      <div className={styles.childNik}>{item.archivedAt}</div>
                    </td>
                    <td>{item.kader}</td>
                    <td>{item.coverage}</td>
                    <td>
                      <div className={styles.statusGroup}>
                        <span className={styles.pill} style={{ background: statusStyles.baik.bg, color: statusStyles.baik.color }}>
                          {item.baik} Baik
                        </span>
                        <span className={styles.pill} style={{ background: statusStyles.kurang.bg, color: statusStyles.kurang.color }}>
                          {item.kurang} Kurang
                        </span>
                        <span className={styles.pill} style={{ background: statusStyles.risiko.bg, color: statusStyles.risiko.color }}>
                          {item.risiko} Risiko
                        </span>
                      </div>
                    </td>
                    <td>
                      <button type="button" className={styles.btnOutlinePdf} onClick={handleDownloadPDF}>
                        <Icon name="file-pdf" />
                        <span>Unduh PDF</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function Icon({ name }) {
  const icons = {
    'file-pdf': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
    'building': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="12" y1="7" x2="12" y2="13" />
        <line x1="9" y1="10" x2="15" y2="10" />
      </svg>
    ),
    'id-card': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <circle cx="8" cy="10" r="2" />
        <path d="M5 16c.8-1.6 2-2.4 3-2.4s2.2.8 3 2.4" />
        <line x1="14" y1="10" x2="18" y2="10" />
        <line x1="14" y1="14" x2="18" y2="14" />
      </svg>
    ),
    'calendar': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    'chart-bar': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="12" width="4" height="8" />
        <rect x="10" y="7" width="4" height="13" />
        <rect x="17" y="4" width="4" height="16" />
      </svg>
    ),
    'history': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
        <polyline points="12 7 12 12 15 14" />
      </svg>
    ),
    'trend-up': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
    'arrow-right': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    )
  }
  return icons[name] || null
}

export default Laporan
