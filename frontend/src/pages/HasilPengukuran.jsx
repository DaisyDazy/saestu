import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import styles from './HasilPengukuran.module.css'

function HasilPengukuran() {
  const navigate = useNavigate()
  const location = useLocation()
  const { childData, measurementData } = location.state || {}

  const [formData, setFormData] = useState({
    weight: measurementData?.weight || '',
    height: measurementData?.height || '',
    headCircumference: measurementData?.headCircumference || '',
    // ASI dan MP-ASI
    asiStatus: 'eksklusif',
    asiNote: '',
    mpasiStatus: 'sudah',
    mpasiNote: '',
    mpasiFrequency: '1',
    // Vitamin A
    vitaminAStatus: 'sudah',
    vitaminADose: 'biru',
    vitaminADate: '',
    vitaminANote: '',
    // Imunisasi
    immunizationStatus: 'lengkap',
    immunizationType: '',
    immunizationDate: '',
    immunizationNext: '',
    immunizationNote: ''
  })

  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAdjust = (field, delta) => {
    setFormData(prev => {
      const current = parseFloat(prev[field]) || 0
      const next = Math.max(0, Number((current + delta).toFixed(1)))
      return {
        ...prev,
        [field]: next
      }
    })
  }

  const handleSave = () => {
    // Save to backend
    console.log('Saving measurement:', formData)
    setShowSuccess(true)
    
    setTimeout(() => {
      navigate(`/detail-balita/${childData?.id}`, { 
        state: { showSuccessMessage: true } 
      })
    }, 2000)
  }

  if (!childData) {
    navigate('/ukur-sekarang')
    return null
  }

  return (
    <div className={styles.pageContainer}>
      {/* Success Toast */}
      {showSuccess && (
        <div className={styles.successToast}>
          <Icon name="check-circle" />
          <div>
            <div className={styles.toastTitle}>Berhasil Tersimpan</div>
            <div className={styles.toastDesc}>
              Pengukuran {childData.name} tanggal 24 November 2026 berhasil ditambahkan.
            </div>
          </div>
          <button className={styles.toastClose} onClick={() => setShowSuccess(false)}>
            <Icon name="close" />
          </button>
        </div>
      )}

      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <button onClick={() => navigate('/data-balita')} className={styles.breadcrumbLink}>
          Data Balita
        </button>
        <Icon name="chevron-right" />
        <button onClick={() => navigate('/detail-balita')} className={styles.breadcrumbLink}>
          Detail Balita
        </button>
        <Icon name="chevron-right" />
        <span className={styles.breadcrumbCurrent}>Hasil Pengukuran</span>
      </div>

      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerInfo}>
          <h1 className={styles.childName}>{childData.name}</h1>
          <div className={styles.childMeta}>
            <span className={styles.ageBadge}>
              <span className={styles.genderIcon}>{childData.gender}</span>
              {childData.age}
            </span>
            <span>• {childData.nik}</span>
            <span>• {childData.parentName}</span>
            <span>• Terakhir: {new Date().toLocaleDateString('id-ID')} ({formData.weight} kg / {formData.height} cm)</span>
          </div>
        </div>
      </div>

      {/* Measurement Cards */}
      <div className={styles.measurementGrid}>
        <div className={styles.measurementCard}>
          <div className={styles.cardLabel}>Berat Badan (BB)</div>
          <div className={styles.measurementValue}>
            <button type="button" className={styles.adjustBtn} onClick={() => handleAdjust('weight', -0.1)}>
              <Icon name="chevron-down" />
            </button>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              className={styles.valueInput}
              step="0.1"
            />
            <span className={styles.unit}>kg</span>
            <button type="button" className={styles.adjustBtn} onClick={() => handleAdjust('weight', 0.1)}>
              <Icon name="chevron-up" />
            </button>
          </div>
        </div>

        <div className={styles.measurementCard}>
          <div className={styles.cardLabel}>Panjang Badan (PB)</div>
          <div className={styles.measurementValue}>
            <button type="button" className={styles.adjustBtn} onClick={() => handleAdjust('height', -0.1)}>
              <Icon name="chevron-down" />
            </button>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              className={styles.valueInput}
              step="0.1"
            />
            <span className={styles.unit}>cm</span>
            <button type="button" className={styles.adjustBtn} onClick={() => handleAdjust('height', 0.1)}>
              <Icon name="chevron-up" />
            </button>
          </div>
        </div>

        <div className={styles.measurementCard}>
          <div className={styles.cardLabel}>Lingkar Kepala (LK)</div>
          <div className={styles.measurementValue}>
            <button type="button" className={styles.adjustBtn} onClick={() => handleAdjust('headCircumference', -0.1)}>
              <Icon name="chevron-down" />
            </button>
            <input
              type="number"
              name="headCircumference"
              value={formData.headCircumference}
              onChange={handleChange}
              className={styles.valueInput}
              step="0.1"
            />
            <span className={styles.unit}>cm</span>
            <button type="button" className={styles.adjustBtn} onClick={() => handleAdjust('headCircumference', 0.1)}>
              <Icon name="chevron-up" />
            </button>
          </div>
        </div>
      </div>

      {/* Kalkulasi Awal */}
      <div className={styles.calculationSection}>
        <h2 className={styles.sectionTitle}>Kalkulasi Awal Pertumbuhan</h2>
        <p className={styles.sectionDesc}>Analisa WHO standar Kementrian Kesehatan 2020</p>

        <div className={styles.statusRow}>
          <span className={styles.statusLabel}>Status Gizi Sementara:</span>
          <span className={styles.statusBadge}>Gizi Baik</span>
          <span className={styles.referenceText}>Rujukan: Indeks Antropometri Anak 0-59 Bulan</span>
        </div>

        <div className={styles.indeksGrid}>
          <div className={styles.indeksCard}>
            <div className={styles.indeksLabel}>Indeks BB/U</div>
            <div className={styles.indeksValue}>-0.2 SD</div>
            <div className={styles.indeksStatus}>Berat Badan Normal</div>
          </div>
          <div className={styles.indeksCard}>
            <div className={styles.indeksLabel}>Indeks PB/U</div>
            <div className={styles.indeksValue}>+0.1 SD</div>
            <div className={styles.indeksStatus}>Tinggi Badan Normal</div>
          </div>
          <div className={styles.indeksCard}>
            <div className={styles.indeksLabel}>Indeks BB/PB</div>
            <div className={styles.indeksValue}>-0.4 SD</div>
            <div className={styles.indeksStatus}>Gizi Baik (Optimal)</div>
          </div>
        </div>
      </div>

      {/* KIA Forms */}
      <div className={styles.kiaSection}>
        <h2 className={styles.sectionTitle}>Pemeriksaan Tambahan dan Asupan KIA</h2>
        <p className={styles.sectionDesc}>Pastikan kelengkapan suplemen dan riwayat nutrisi balita telah sesuai buku KIA sebelum finalisasi.</p>

        <div className={styles.kiaGrid}>
          {/* ASI dan MP-ASI */}
          <div className={styles.kiaCard}>
            <h3 className={styles.kiaTitle}>ASI dan MP-ASI</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Status pemberian ASI</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="asiStatus"
                    value="eksklusif"
                    checked={formData.asiStatus === 'eksklusif'}
                    onChange={handleChange}
                  />
                  <Icon name="check-circle" />
                  <span>ASI eksklusif (0-6 bulan)</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="asiStatus"
                    value="dilanjutkan"
                    checked={formData.asiStatus === 'dilanjutkan'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>ASI dilanjutkan</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="asiStatus"
                    value="berhenti"
                    checked={formData.asiStatus === 'berhenti'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Sudah berhenti ASI</span>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Status pemberian MP-ASI</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="mpasiStatus"
                    value="sudah"
                    checked={formData.mpasiStatus === 'sudah'}
                    onChange={handleChange}
                  />
                  <Icon name="check-circle" />
                  <span>Sudah diberikan</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="mpasiStatus"
                    value="belum"
                    checked={formData.mpasiStatus === 'belum'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Belum diberikan</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="mpasiStatus"
                    value="sesuai"
                    checked={formData.mpasiStatus === 'sesuai'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Belum sesuai usia / Tidak berlaku</span>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Frekuensi MP-ASI per hari Pilih frekuensi</label>
              <select name="mpasiFrequency" value={formData.mpasiFrequency} onChange={handleChange} className={styles.select}>
                <option value="1">1 kali sehari</option>
                <option value="2">2 kali sehari</option>
                <option value="3">3 kali sehari</option>
                <option value="4">4+ kali sehari</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Catatan asupan nutrisi</label>
              <input
                type="text"
                name="mpasiNote"
                value={formData.mpasiNote}
                onChange={handleChange}
                placeholder="Opsional"
                className={styles.input}
              />
            </div>
          </div>

          {/* Kapsul Vitamin A */}
          <div className={styles.kiaCard}>
            <h3 className={styles.kiaTitle}>Kapsul Vitamin A</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Status pemberian Vitamin A</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="vitaminAStatus"
                    value="sudah"
                    checked={formData.vitaminAStatus === 'sudah'}
                    onChange={handleChange}
                  />
                  <Icon name="check-circle" />
                  <span>Sudah diberikan</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="vitaminAStatus"
                    value="belum"
                    checked={formData.vitaminAStatus === 'belum'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Belum diberikan</span>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Jenis kapsul</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="vitaminADose"
                    value="biru"
                    checked={formData.vitaminADose === 'biru'}
                    onChange={handleChange}
                  />
                  <Icon name="check-circle" />
                  <span>Biru (100.000 IU)</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="vitaminADose"
                    value="merah"
                    checked={formData.vitaminADose === 'merah'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Merah (200.000 IU)</span>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Tanggal Pemberian</label>
              <input
                type="date"
                name="vitaminADate"
                value={formData.vitaminADate}
                onChange={handleChange}
                placeholder="DD-MM-YYYY"
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Catatan</label>
              <input
                type="text"
                name="vitaminANote"
                value={formData.vitaminANote}
                onChange={handleChange}
                placeholder="Opsional"
                className={styles.input}
              />
            </div>
          </div>

          {/* Riwayat Imunisasi */}
          <div className={styles.kiaCard}>
            <h3 className={styles.kiaTitle}>Riwayat Imunisasi</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Status imunisasi</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="immunizationStatus"
                    value="lengkap"
                    checked={formData.immunizationStatus === 'lengkap'}
                    onChange={handleChange}
                  />
                  <Icon name="check-circle" />
                  <span>Lengkap sesuai usia</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="immunizationStatus"
                    value="belum"
                    checked={formData.immunizationStatus === 'belum'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Belum lengkap</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="immunizationStatus"
                    value="mendapatkan"
                    checked={formData.immunizationStatus === 'mendapatkan'}
                    onChange={handleChange}
                  />
                  <Icon name="circle" />
                  <span>Belum mendapatkan imunisasi</span>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Jenis imunisasi Terakhir</label>
              <input
                type="text"
                name="immunizationType"
                value={formData.immunizationType}
                onChange={handleChange}
                placeholder="Pilih jenis imunisasi terakhir"
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Tanggal Imunisasi Terakhir</label>
              <input
                type="date"
                name="immunizationDate"
                value={formData.immunizationDate}
                onChange={handleChange}
                placeholder="DD-MM-YYYY"
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Jadwal Imunisasi Berikutnya</label>
              <input
                type="date"
                name="immunizationNext"
                value={formData.immunizationNext}
                onChange={handleChange}
                placeholder="DD-MM-YYYY"
                className={styles.input}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className={styles.footerActions}>
        <button className={styles.btnSecondary} onClick={() => navigate(-1)}>
          Ukur Ulang
        </button>
        <button className={styles.btnPrimary} onClick={handleSave}>
          Simpan
        </button>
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
    'chevron-up': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="18 15 12 9 6 15"/>
      </svg>
    ),
    'chevron-down': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    ),
    'check-circle': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" fill="currentColor"/>
        <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" fill="none"/>
      </svg>
    ),
    'circle': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
      </svg>
    ),
    'close': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default HasilPengukuran
