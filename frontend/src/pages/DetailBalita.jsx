import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './DetailBalita.module.css'

function DetailBalita() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('riwayat')
  
  const [measurements] = useState([
    { id: 1, date: '15-11-2026', age: '18 bulan', weight: 9.1, height: 76.2, status: 'baik', method: 'Timbangan IoT' },
    { id: 2, date: '15-11-2026', age: '18 bulan', weight: 9.1, height: 76.2, status: 'baik', method: 'Timbangan IoT' },
    { id: 3, date: '15-11-2026', age: '18 bulan', weight: 9.1, height: 76.2, status: 'baik', method: 'Timbangan IoT' },
    { id: 4, date: '15-11-2026', age: '18 bulan', weight: 9.1, height: 76.2, status: 'baik', method: 'Timbangan IoT' },
    { id: 5, date: '15-11-2026', age: '18 bulan', weight: 9.1, height: 76.2, status: 'baik', method: 'Timbangan IoT' },
  ])

  const childData = {
    name: 'Muhammad Arka Pratama',
    nik: '340407012893821',
    gender: 'L',
    age: '18 bulan',
    parentName: 'Ibu Rina Kusuma',
    birthDate: '15 Mei 2025 (18 bulan)',
    birthWeight: '3.1 kg',
    birthHeight: '49.0 cm',
    address: 'Jalan Melati A7, Bandung',
    email: 'rinakusuma@saestu.com',
    phone: '085320202017',
    accountStatus: 'Aktif',
    weight: '9.1 kg',
    height: '76.2 cm',
    zScore: '-1.82 SD',
    status: 'Gizi Kurang'
  }

  return (
    <div className={styles.pageContainer}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <button onClick={() => navigate('/data-balita')} className={styles.breadcrumbLink}>
          Data Balita
        </button>
        <Icon name="chevron-right" />
        <span className={styles.breadcrumbCurrent}>Detail Balita</span>
      </div>

      {/* Header Card */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={styles.headerTop}>
            <h1 className={styles.childName}>{childData.name}</h1>
            <span className={styles.statusBadge}>{childData.status}</span>
          </div>
          <div className={styles.headerMeta}>
            <span className={styles.ageBadge}>
              <span className={styles.genderIcon}>L</span>
              {childData.age}
            </span>
            <span className={styles.metaItem}>• {childData.nik}</span>
            <span className={styles.metaItem}>• {childData.parentName}</span>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Berat Terakhir</span>
            <span className={styles.statValue}>{childData.weight}</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Panjang Terakhir</span>
            <span className={styles.statValue}>{childData.height}</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Z-Score (BB/U)</span>
            <span className={`${styles.statValue} ${styles.negative}`}>{childData.zScore}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'riwayat' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('riwayat')}
        >
          Riwayat Pengukuran
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'grafik' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('grafik')}
        >
          Grafik WHO
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'identitas' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('identitas')}
        >
          Detail Identitas
        </button>
      </div>

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === 'riwayat' && (
          <div className={styles.riwayatContent}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Riwayat Pengukuran Bulanan</h2>
                <p className={styles.sectionDesc}>Catatan antropometri resmi Posyandu Melati 04</p>
              </div>
              <button className={styles.btnPrimary}>
                Tambah Ukur
                <Icon name="plus" />
              </button>
            </div>

            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Tanggal Ukur</th>
                    <th>Usia</th>
                    <th>Berat Badan (kg)</th>
                    <th>Tinggi Badan (cm)</th>
                    <th>Status Gizi</th>
                    <th>Metode</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {measurements.map(item => (
                    <tr key={item.id}>
                      <td>{item.date}</td>
                      <td>{item.age}</td>
                      <td>{item.weight}</td>
                      <td>{item.height}</td>
                      <td>
                        <span className={styles.tableBadge}>{item.status === 'baik' ? 'Baik' : item.status}</span>
                      </td>
                      <td>{item.method}</td>
                      <td>
                        <button className={styles.deleteBtn}>
                          <Icon name="trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'grafik' && (
          <div className={styles.grafikContent}>
            <div className={styles.chartSection}>
              <div className={styles.chartHeader}>
                <div>
                  <h3 className={styles.chartTitle}>Grafik WHO: Berat Badan/Usia</h3>
                  <p className={styles.chartDesc}>Kurva persentil standar WHO anak laki-laki (0-24 bulan)</p>
                </div>
                <div className={styles.zScoreBox}>
                  Z-Score (BB/U)
                  <span className={styles.zScoreValue}>-1.82 SD</span>
                </div>
              </div>
              <div className={styles.chartPlaceholder}>
                <div className={styles.chartAxis}>
                  <div className={styles.yAxisLabel}>14kg</div>
                  <div className={styles.yAxisLabel}>12kg</div>
                  <div className={styles.yAxisLabel}>10kg</div>
                  <div className={styles.yAxisLabel}>8kg</div>
                </div>
                <div className={styles.chartArea}>
                  <svg width="100%" height="250" viewBox="0 0 600 250">
                    {/* Green zone background */}
                    <path d="M 0 50 Q 150 40, 300 35 T 600 25 L 600 150 Q 450 160, 300 165 T 0 175 Z" 
                          fill="rgba(16, 185, 129, 0.1)" />
                    
                    {/* Zone normal WHO lines */}
                    <path d="M 0 50 Q 150 40, 300 35 T 600 25" 
                          stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" fill="none" />
                    <path d="M 0 150 Q 150 155, 300 160 T 600 170" 
                          stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 4" fill="none" />
                    <path d="M 0 175 Q 150 180, 300 185 T 600 195" 
                          stroke="#ef4444" strokeWidth="1" strokeDasharray="4 4" fill="none" />
                    
                    {/* Data anak (blue line) */}
                    <path d="M 50 190 L 200 150 L 400 115 L 550 105" 
                          stroke="#2563eb" strokeWidth="3" fill="none" />
                    <circle cx="50" cy="190" r="4" fill="#2563eb" />
                    <circle cx="200" cy="150" r="4" fill="#2563eb" />
                    <circle cx="400" cy="115" r="4" fill="#2563eb" />
                    <circle cx="550" cy="105" r="6" fill="#f97316" />
                  </svg>
                </div>
              </div>
              <div className={styles.chartLegend}>
                <div className={styles.legendItem}>
                  <div className={styles.legendLine} style={{background: '#2563eb'}}></div>
                  <span>Data Anak</span>
                </div>
                <div className={styles.legendItem}>
                  <div className={styles.legendLine} style={{background: '#10b981'}}></div>
                  <span>Zona Normal WHO</span>
                </div>
                <div className={styles.legendItem}>
                  <div className={styles.legendLine} style={{background: '#f59e0b', borderStyle: 'dashed'}}></div>
                  <span>Batas -2 SD</span>
                </div>
              </div>
            </div>

            <div className={styles.chartSection}>
              <div className={styles.chartHeader}>
                <div>
                  <h3 className={styles.chartTitle}>Grafik WHO: Tinggi Badan/Usia</h3>
                  <p className={styles.chartDesc}>Pemantauan tinggi badan linear terhadap standar WHO</p>
                </div>
                <div className={styles.zScoreBox}>
                  Z-Score (BB/U)
                  <span className={styles.zScoreValue}>-1.15 SD</span>
                </div>
              </div>
              <div className={styles.chartPlaceholder}>
                <div className={styles.chartAxis}>
                  <div className={styles.yAxisLabel}>90cm</div>
                  <div className={styles.yAxisLabel}>84cm</div>
                  <div className={styles.yAxisLabel}>78cm</div>
                  <div className={styles.yAxisLabel}>72cm</div>
                </div>
                <div className={styles.chartArea}>
                  <svg width="100%" height="250" viewBox="0 0 600 250">
                    {/* Green zone */}
                    <path d="M 0 40 Q 150 35, 300 30 T 600 20 L 600 160 Q 450 165, 300 170 T 0 180 Z" 
                          fill="rgba(16, 185, 129, 0.1)" />
                    
                    {/* Zone lines */}
                    <path d="M 0 40 Q 150 35, 300 30 T 600 20" 
                          stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" fill="none" />
                    <path d="M 0 160 Q 150 162, 300 165 T 600 170" 
                          stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" fill="none" />
                    
                    {/* Data anak */}
                    <path d="M 50 200 L 200 165 L 400 135 L 550 120" 
                          stroke="#059669" strokeWidth="3" fill="none" />
                    <circle cx="50" cy="200" r="4" fill="#059669" />
                    <circle cx="200" cy="165" r="4" fill="#059669" />
                    <circle cx="400" cy="135" r="4" fill="#059669" />
                    <circle cx="550" cy="120" r="6" fill="#059669" />
                  </svg>
                </div>
              </div>
              <div className={styles.chartLegend}>
                <div className={styles.legendItem}>
                  <div className={styles.legendLine} style={{background: '#059669'}}></div>
                  <span>Tinggi Anak (Normal)</span>
                </div>
                <div className={styles.legendItem}>
                  <div className={styles.legendLine} style={{background: '#10b981'}}></div>
                  <span>Zona Normal WHO</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'identitas' && (
          <div className={styles.identitasContent}>
            <div className={styles.identitasHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Detail Identitas</h2>
                <p className={styles.sectionDesc}>Data kependudukan awal.</p>
              </div>
              <button className={styles.btnSecondary}>
                Edit Informasi
                <Icon name="edit" />
              </button>
            </div>

            <div className={styles.identitasGrid}>
              <div className={styles.identitasSection}>
                <h3 className={styles.identitasSubtitle}>Informasi Balita</h3>
                <div className={styles.identitasRows}>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Nama Lengkap</span>
                    <span className={styles.identitasValue}>{childData.name}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>NIK</span>
                    <span className={styles.identitasValue}>{childData.nik}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Tanggal Lahir</span>
                    <span className={styles.identitasValue}>{childData.birthDate}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Jenis Kelamin</span>
                    <span className={styles.identitasValue}>Laki-laki</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Berat/Panjang Lahir</span>
                    <span className={styles.identitasValue}>{childData.birthWeight} / {childData.birthHeight}</span>
                  </div>
                </div>
              </div>

              <div className={styles.identitasSection}>
                <h3 className={styles.identitasSubtitle}>Informasi Orang Tua/Wali</h3>
                <div className={styles.identitasRows}>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Nama Orang Tua/Wali</span>
                    <span className={styles.identitasValue}>{childData.parentName}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Alamat</span>
                    <span className={styles.identitasValue}>{childData.address}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Email SAESTU</span>
                    <span className={styles.identitasValue}>{childData.email}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Status Akun</span>
                    <span className={styles.statusAktif}>{childData.accountStatus}</span>
                  </div>
                  <div className={styles.identitasRow}>
                    <span className={styles.identitasLabel}>Nomor Telepon</span>
                    <span className={styles.identitasValue}>{childData.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Icon({ name }) {
  const icons = {
    'chevron-right': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    ),
    'plus': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    ),
    'trash': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      </svg>
    ),
    'edit': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default DetailBalita
