import { useState, useEffect } from 'react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import styles from './DetailBalita.module.css'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'
import { api } from '../api/client'
import {
  getChildById,
  getChildren,
  getMeasurementsForChild,
  updateChild,
  deleteMeasurement,
  getStatusMeta,
  getGenderMeta,
  formatDisplayDate,
  computeGrowthAssessment
} from '../utils/saestuStorage'

function DetailBalita() {
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('riwayat')
  const [childRecord, setChildRecord] = useState(() => {
    return location.state?.child || null
  })
  const [measurements, setMeasurements] = useState([])
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [toastMessage, setToastMessage] = useState(null)
  const [posyanduInfo, setPosyanduInfo] = useState({
    posyandu_name: 'Posyandu Melati 04'
  })

  useEffect(() => {
    async function fetchPosyanduInfo() {
      try {
        const info = await api.getPosyanduInfo()
        if (info) setPosyanduInfo(info)
      } catch (err) {
        console.warn('Failed to fetch posyandu info:', err)
      }
    }
    fetchPosyanduInfo()
  }, [])

  useEffect(() => {
    let active = true
    async function loadDetail() {
      const byId = id ? await getChildById(id) : null
      const list = await getChildren()
      const resolved = byId || location.state?.child || list?.[0] || null
      if (!active) return
      setChildRecord(resolved)
      if (resolved?.id) {
        const history = await getMeasurementsForChild(resolved.id)
        if (active) setMeasurements(Array.isArray(history) ? history : [])
      } else {
        setMeasurements([])
      }
    }
    loadDetail()
    return () => { active = false }
  }, [id, location.state])

  const showToast = (title, desc) => {
    setToastMessage({ title, desc })
    setTimeout(() => {
      setToastMessage(prev => (prev?.desc === desc ? null : prev))
    }, 3200)
  }

  const safeMeasurements = Array.isArray(measurements) ? measurements : []
  const latest = safeMeasurements[0]
  const currentWeight = latest?.weight ?? childRecord?.weight ?? 0
  const currentHeight = latest?.height ?? childRecord?.height ?? 0
  const ageMonths = childRecord?.ageMonths ?? 14
  const currentStatus = latest?.status || childRecord?.status || 'baik'

  const statusMeta = getStatusMeta(currentStatus)
  const genderMeta = getGenderMeta(childRecord?.gender || 'L')
  const growth = computeGrowthAssessment({
    weight: currentWeight,
    height: currentHeight,
    ageMonths
  })

  const childData = {
    id: childRecord?.id || Number(id) || 1,
    name: childRecord?.name || 'Muhammad Arka Pratama',
    nik: childRecord?.nik || '3404071505250001',
    gender: childRecord?.gender || 'L',
    age: `${ageMonths} bulan`,
    parentName: childRecord?.parentName || 'Ibu Rina Kusuma',
    birthPlace: childRecord?.birthPlace || '-',
    birthDate: childRecord?.birthDate ? `${formatDisplayDate(childRecord.birthDate)} (${ageMonths} bulan)` : `${ageMonths} bulan`,
    rawBirthDate: childRecord?.birthDate || '',
    birthWeight: childRecord?.birthWeight ? `${childRecord.birthWeight} kg` : '-',
    birthHeight: childRecord?.birthHeight ? `${childRecord.birthHeight} cm` : '-',
    rawBirthWeight: childRecord?.birthWeight ?? '',
    rawBirthHeight: childRecord?.birthHeight ?? '',
    address: childRecord?.address || '-',
    email: childRecord?.email || '-',
    phone: childRecord?.phone || '-',
    accountStatus: childRecord?.accountStatus || 'Aktif',
    weight: `${currentWeight} kg`,
    height: `${currentHeight} cm`,
    zScore: growth.bbZ,
    pbZScore: growth.pbZ,
    status: statusMeta.fullLabel
  }

  const handleOpenEdit = () => {
    setEditForm({
      name: childData.name,
      nik: childData.nik,
      gender: childData.gender,
      birthPlace: childData.birthPlace,
      birthDate: childData.rawBirthDate,
      birthWeight: childData.rawBirthWeight,
      birthHeight: childData.rawBirthHeight,
      parentName: childData.parentName,
      address: childData.address,
      email: childData.email,
      phone: childData.phone
    })
    setIsEditOpen(true)
  }

  const handleSaveEdit = (e) => {
    e.preventDefault()
    const updated = updateChild(childData.id, editForm)
    setChildRecord(updated)
    setIsEditOpen(false)
    showToast('Informasi Diperbarui', `Data identitas ${updated?.name || childData.name} berhasil disimpan.`)
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    deleteMeasurement(deleteTarget.id)
    Promise.resolve(getMeasurementsForChild(childData.id))
      .then(history => setMeasurements(Array.isArray(history) ? history : []))
    setChildRecord(getChildById(childData.id))
    setDeleteTarget(null)
    showToast('Riwayat Dihapus', 'Catatan pengukuran berhasil dihapus.')
  }

  return (
    <div className={styles.pageContainer}>
      {toastMessage && (
        <div className={styles.toast}>
          <div>
            <div className={styles.toastTitle}>{toastMessage.title}</div>
            <div className={styles.toastDesc}>{toastMessage.desc}</div>
          </div>
          <button type="button" className={styles.toastClose} onClick={() => setToastMessage(null)}>
            ✕
          </button>
        </div>
      )}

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
            <span className={styles.statusBadge} style={{ background: statusMeta.bg, color: statusMeta.color }}>
              {childData.status}
            </span>
          </div>
          <div className={styles.headerMeta}>
            <span className={styles.ageBadge} style={{ background: genderMeta.containerBg, color: genderMeta.color }}>
              <span className={styles.genderIcon} style={{ background: genderMeta.boxBg, color: genderMeta.color }}>
                {childData.gender}
              </span>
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
            <span className={`${styles.statValue} ${childData.zScore.startsWith('-') ? styles.negative : ''}`}>
              {childData.zScore}
            </span>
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
                <p className={styles.sectionDesc}>Catatan antropometri resmi {posyanduInfo.posyandu_name}</p>
              </div>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => navigate('/ukur-sekarang', {
                  state: {
                    selectedChild: {
                      id: Number(id) || passedChild?.id || 1,
                      name: childData.name,
                      nik: childData.nik,
                      gender: childData.gender,
                      age: childData.age,
                      parentName: childData.parentName
                    }
                  }
                })}
              >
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
                  {safeMeasurements.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', color: 'var(--color-neutral-500)', padding: '24px' }}>
                        Belum ada riwayat pengukuran untuk balita ini.
                      </td>
                    </tr>
                  ) : safeMeasurements.map(item => {
                    const rowStatus = getStatusMeta(item.status)
                    return (
                      <tr key={item.id}>
                        <td>{formatDisplayDate(item.date)}</td>
                        <td>{item.ageMonths !== undefined ? `${item.ageMonths} bulan` : item.age}</td>
                        <td>{item.weight}</td>
                        <td>{item.height}</td>
                        <td>
                          <span className={styles.tableBadge} style={{ background: rowStatus.bg, color: rowStatus.color }}>
                            {rowStatus.shortLabel}
                          </span>
                        </td>
                        <td>{item.method}</td>
                        <td>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            title="Hapus riwayat"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Icon name="trash" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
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
                  <span className={styles.zScoreValue}>{childData.zScore}</span>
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
                  Z-Score (PB/U)
                  <span className={styles.zScoreValue}>{childData.pbZScore}</span>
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
              <button type="button" className={styles.btnSecondary} onClick={handleOpenEdit}>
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
                    <span className={styles.identitasValue}>{childData.gender === 'P' ? 'Perempuan' : 'Laki-laki'}</span>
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

      {/* Delete Warning Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Peringatan Hapus Riwayat Pengukuran"
        message={
          deleteTarget ? (
            <>
              Anda akan menghapus catatan pengukuran tanggal{' '}
              <strong>{formatDisplayDate(deleteTarget.date)}</strong> ({deleteTarget.weight} kg / {deleteTarget.height} cm).
            </>
          ) : null
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Edit Child Modal */}
      {isEditOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsEditOpen(false)}>
          <div className={styles.editModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.editModalHeader}>
              <h3 className={styles.modalTitle}>Edit Informasi Balita</h3>
              <button type="button" className={styles.modalCloseBtn} onClick={() => setIsEditOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className={styles.editForm}>
              <div className={styles.editGrid}>
                <div className={styles.editField}>
                  <label>Nama Lengkap</label>
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div className={styles.editField}>
                  <label>NIK</label>
                  <input
                    type="text"
                    value={editForm.nik || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, nik: e.target.value }))}
                    required
                  />
                </div>
                <div className={styles.editField}>
                  <label>Tanggal Lahir</label>
                  <input
                    type="date"
                    value={editForm.birthDate || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, birthDate: e.target.value }))}
                  />
                </div>
                <div className={styles.editField}>
                  <label>Jenis Kelamin</label>
                  <select
                    value={editForm.gender || 'L'}
                    onChange={(e) => setEditForm(prev => ({ ...prev, gender: e.target.value }))}
                  >
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
                <div className={styles.editField}>
                  <label>Berat Lahir (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.birthWeight ?? ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, birthWeight: e.target.value }))}
                  />
                </div>
                <div className={styles.editField}>
                  <label>Panjang Lahir (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.birthHeight ?? ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, birthHeight: e.target.value }))}
                  />
                </div>
                <div className={styles.editField}>
                  <label>Nama Orang Tua/Wali</label>
                  <input
                    type="text"
                    value={editForm.parentName || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, parentName: e.target.value }))}
                    required
                  />
                </div>
                <div className={styles.editField}>
                  <label>Nomor Telepon</label>
                  <input
                    type="text"
                    value={editForm.phone || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
                <div className={styles.editField}>
                  <label>Email SAESTU</label>
                  <input
                    type="email"
                    value={editForm.email || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div className={styles.editField}>
                  <label>Alamat</label>
                  <input
                    type="text"
                    value={editForm.address || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                  />
                </div>
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setIsEditOpen(false)}>
                  Batal
                </button>
                <button type="submit" className={styles.btnPrimary}>
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
