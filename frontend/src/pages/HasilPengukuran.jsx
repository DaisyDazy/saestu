import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import styles from './HasilPengukuran.module.css'
import {
  addMeasurement,
  getChildById,
  getMeasurementsForChild,
  computeGrowthAssessment,
  getStatusMeta
} from '../utils/saestuStorage'

const ASI_OPTIONS = [
  { value: 'eksklusif', label: 'ASI eksklusif (0-6 bulan)' },
  { value: 'dilanjutkan', label: 'ASI dilanjutkan' },
  { value: 'berhenti', label: 'Sudah berhenti ASI' }
]

const MPASI_OPTIONS = [
  { value: 'sudah', label: 'Sudah diberikan' },
  { value: 'belum', label: 'Belum diberikan' },
  { value: 'sesuai', label: 'Belum sesuai usia / Tidak berlaku' }
]

const VITAMIN_A_STATUS_OPTIONS = [
  { value: 'sudah', label: 'Sudah diberikan' },
  { value: 'belum', label: 'Belum diberikan' }
]

const VITAMIN_A_DOSE_OPTIONS = [
  { value: 'biru', label: 'Biru (100.000 IU)' },
  { value: 'merah', label: 'Merah (200.000 IU)' }
]

const IMMUNIZATION_OPTIONS = [
  { value: 'lengkap', label: 'Lengkap sesuai usia' },
  { value: 'belum', label: 'Belum lengkap' },
  { value: 'mendapatkan', label: 'Belum mendapatkan imunisasi' }
]

function RadioGroupField({ label, name, options, value, onChange }) {
  return (
    <div className={styles.formGroup}>
      <label className={styles.formLabel}>{label}</label>
      <div className={styles.radioGroup}>
        {options.map(option => {
          const isChecked = value === option.value
          return (
            <label
              key={option.value}
              className={`${styles.radioLabel} ${isChecked ? styles.checked : ''}`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={isChecked}
                onChange={onChange}
              />
              <Icon
                key={isChecked ? 'checked' : 'unchecked'}
                name={isChecked ? 'check-circle' : 'circle'}
              />
              <span>{option.label}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}

function HasilPengukuran() {
  const navigate = useNavigate()
  const location = useLocation()
  const { childData, measurementData } = location.state || {}

  const storedChild = childData?.id ? getChildById(childData.id) : null
  const previousMeasurement = childData?.id ? getMeasurementsForChild(childData.id)[0] : null
  const activeChild = childData || storedChild

  const [formData, setFormData] = useState({
    weight: measurementData?.weight ?? storedChild?.weight ?? 9.1,
    height: measurementData?.height ?? storedChild?.height ?? 76.2,
    headCircumference: measurementData?.headCircumference ?? storedChild?.headCircumference ?? 46.5,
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
  const [isSavedView, setIsSavedView] = useState(false)
  const [showAiPreview, setShowAiPreview] = useState(false)

  useEffect(() => {
    if (!activeChild) {
      navigate('/ukur-sekarang', { replace: true })
    }
  }, [activeChild, navigate])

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

  const ageMonths = storedChild?.ageMonths ?? (parseInt(activeChild?.age, 10) || 12)
  const assessment = computeGrowthAssessment({
    weight: formData.weight,
    height: formData.height,
    ageMonths
  })
  const statusMeta = getStatusMeta(assessment.status)

  const formatDelta = (current, prev, unit) => {
    if (prev === null || prev === undefined) return 'Pengukuran pertama'
    const diff = Number((parseFloat(current || 0) - parseFloat(prev || 0)).toFixed(1))
    if (diff === 0) return 'Sama dengan bulan lalu'
    return `${diff > 0 ? '+' : ''}${diff} ${unit} dari bulan lalu`
  }

  const handleSave = () => {
    if (!activeChild) return
    addMeasurement(activeChild.id, {
      weight: formData.weight,
      height: formData.height,
      headCircumference: formData.headCircumference,
      status: assessment.status,
      method: measurementData?.image ? 'AI Vision' : 'Manual / IoT',
      kia: {
        asiStatus: formData.asiStatus,
        mpasiStatus: formData.mpasiStatus,
        mpasiFrequency: formData.mpasiFrequency,
        vitaminAStatus: formData.vitaminAStatus,
        vitaminADose: formData.vitaminADose,
        immunizationStatus: formData.immunizationStatus,
        immunizationType: formData.immunizationType
      }
    })
    setShowSuccess(true)
    setIsSavedView(true)
  }

  if (!activeChild) {
    return null
  }

  const savedDateLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const asiSummary = ASI_OPTIONS.find(o => o.value === formData.asiStatus)?.label || '-'
  const mpasiSummary = MPASI_OPTIONS.find(o => o.value === formData.mpasiStatus)?.label || '-'
  const vitASummary = formData.vitaminAStatus === 'sudah'
    ? `Sudah diberikan (${formData.vitaminADose === 'merah' ? 'Kapsul Merah' : 'Kapsul Biru'})`
    : 'Belum diberikan'
  const immunSummary = IMMUNIZATION_OPTIONS.find(o => o.value === formData.immunizationStatus)?.label || '-'

  return (
    <div className={styles.pageContainer}>
      {/* Success Toast */}
      {showSuccess && (
        <div className={styles.successToast}>
          <Icon name="check-circle" />
          <div>
            <div className={styles.toastTitle}>Berhasil Tersimpan</div>
            <div className={styles.toastDesc}>
              Pengukuran {activeChild.name} tanggal {savedDateLabel} berhasil ditambahkan.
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
        <button
          onClick={() => navigate(`/detail-balita/${activeChild.id}`, { state: { child: storedChild || activeChild } })}
          className={styles.breadcrumbLink}
        >
          Detail Balita
        </button>
        <Icon name="chevron-right" />
        <span className={styles.breadcrumbCurrent}>Hasil Pengukuran</span>
      </div>

      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerInfo}>
          <h1 className={styles.childName}>{activeChild.name}</h1>
          <div className={styles.childMeta}>
            <span className={styles.ageBadge}>
              <span className={styles.genderIcon}>{activeChild.gender}</span>
              {activeChild.age || `${ageMonths} bulan`}
            </span>
            <span>• {activeChild.nik}</span>
            <span>• {activeChild.parentName}</span>
            <span>• Terakhir: {savedDateLabel} ({formData.weight} kg / {formData.height} cm)</span>
          </div>
        </div>
      </div>

      {/* Measurement Cards */}
      <div className={styles.measurementGrid}>
        <div className={styles.measurementCard}>
          <div className={styles.cardLabel}>Berat Badan (BB)</div>
          {isSavedView ? (
            <>
              <div className={styles.savedMetricValue}>{formData.weight} kg</div>
              <div className={styles.savedDelta}>{formatDelta(formData.weight, previousMeasurement?.weight, 'kg')}</div>
            </>
          ) : (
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
          )}
        </div>

        <div className={styles.measurementCard}>
          <div className={styles.cardLabel}>Panjang Badan (PB)</div>
          {isSavedView ? (
            <>
              <div className={styles.savedMetricValue}>{formData.height} cm</div>
              <div className={styles.savedDelta}>{formatDelta(formData.height, previousMeasurement?.height, 'cm')}</div>
            </>
          ) : (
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
          )}
        </div>

        <div className={styles.measurementCard}>
          <div className={styles.cardLabel}>Lingkar Kepala (LK)</div>
          {isSavedView ? (
            <>
              <div className={styles.savedMetricValue}>{formData.headCircumference} cm</div>
              <div className={styles.savedDelta}>{formatDelta(formData.headCircumference, previousMeasurement?.headCircumference, 'cm')}</div>
            </>
          ) : (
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
          )}
        </div>
      </div>

      {/* Visualisasi Deteksi AI Vision */}
      {measurementData?.image && (
        <div className={styles.aiPreviewSection}>
          <div className={styles.aiPreviewHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Visualisasi Deteksi Panjang Badan (AI Vision)</h2>
              <p className={styles.sectionDesc}>Hasil segmentasi dan estimasi panjang badan dari gambar yang diunggah</p>
            </div>
            <button
              type="button"
              className={styles.togglePreviewBtn}
              onClick={() => setShowAiPreview(prev => !prev)}
            >
              {showAiPreview ? 'Sembunyikan Foto' : 'Tampilkan Foto'}
            </button>
          </div>
          {showAiPreview && (
            <div className={styles.aiPreviewBox}>
              <img src={measurementData.image} alt="Hasil anotasi AI Vision" className={styles.aiPreviewImage} />
            </div>
          )}
        </div>
      )}

      {/* Kalkulasi Awal */}
      <div className={styles.calculationSection}>
        <h2 className={styles.sectionTitle}>Kalkulasi Awal Pertumbuhan</h2>
        <p className={styles.sectionDesc}>Analisa WHO standar Kementrian Kesehatan 2020</p>

        <div className={styles.statusRow}>
          <span className={styles.statusLabel}>Status Gizi Sementara:</span>
          <span className={styles.statusBadge} style={{ background: statusMeta.bg, color: statusMeta.color }}>
            {statusMeta.fullLabel}
          </span>
          <span className={styles.referenceText}>Rujukan: Indeks Antropometri Anak 0-59 Bulan</span>
        </div>

        <div className={styles.indeksGrid}>
          <div className={styles.indeksCard}>
            <div className={styles.indeksLabel}>Indeks BB/U</div>
            <div className={styles.indeksValue}>{assessment.bbZ}</div>
            <div className={styles.indeksStatus} style={{ color: statusMeta.color }}>
              {assessment.status === 'baik' ? 'Berat Badan Normal' : 'Perlu Pemantauan BB'}
            </div>
          </div>
          <div className={styles.indeksCard}>
            <div className={styles.indeksLabel}>Indeks PB/U</div>
            <div className={styles.indeksValue}>{assessment.pbZ}</div>
            <div className={styles.indeksStatus} style={{ color: statusMeta.color }}>
              {assessment.status === 'risiko' ? 'Risiko Pendek' : 'Tinggi Badan Normal'}
            </div>
          </div>
          <div className={styles.indeksCard}>
            <div className={styles.indeksLabel}>Indeks BB/PB</div>
            <div className={styles.indeksValue}>{assessment.bbPbZ}</div>
            <div className={styles.indeksStatus} style={{ color: statusMeta.color }}>
              {statusMeta.fullLabel}
            </div>
          </div>
        </div>
      </div>

      {/* KIA Forms or Saved Summary */}
      {isSavedView ? (
        <div className={styles.kiaSection}>
          <h2 className={styles.sectionTitle}>Pemeriksaan Tambahan dan Asupan KIA</h2>
          <p className={styles.sectionDesc}>Ringkasan suplemen dan riwayat nutrisi balita yang telah disimpan.</p>

          <div className={styles.kiaGrid}>
            <div className={styles.kiaSummaryCard}>
              <h3 className={styles.kiaSummaryTitle}>ASI dan MP-ASI</h3>
              <div className={styles.kiaSummaryValue}>{asiSummary}</div>
              <div className={styles.kiaSummarySub}>MP-ASI: {mpasiSummary} ({formData.mpasiFrequency}x/hari)</div>
            </div>
            <div className={styles.kiaSummaryCard}>
              <h3 className={styles.kiaSummaryTitle}>Kapsul Vitamin A</h3>
              <div className={styles.kiaSummaryValue}>{vitASummary}</div>
              <div className={styles.kiaSummarySub}>
                {formData.vitaminAStatus === 'sudah'
                  ? `Dosis ${formData.vitaminADose === 'merah' ? '200.000 IU' : '100.000 IU'}`
                  : 'Jadwalkan pemberian'}
              </div>
            </div>
            <div className={styles.kiaSummaryCard}>
              <h3 className={styles.kiaSummaryTitle}>Riwayat Imunisasi</h3>
              <div className={styles.kiaSummaryValue}>{immunSummary}</div>
              <div className={styles.kiaSummarySub}>
                {formData.immunizationType || 'Catatan imunisasi tersimpan'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.kiaSection}>
          <h2 className={styles.sectionTitle}>Pemeriksaan Tambahan dan Asupan KIA</h2>
          <p className={styles.sectionDesc}>Pastikan kelengkapan suplemen dan riwayat nutrisi balita telah sesuai buku KIA sebelum finalisasi.</p>

        <div className={styles.kiaGrid}>
          {/* ASI dan MP-ASI */}
          <div className={styles.kiaCard}>
            <h3 className={styles.kiaTitle}>ASI dan MP-ASI</h3>

            <RadioGroupField
              label="Status pemberian ASI"
              name="asiStatus"
              options={ASI_OPTIONS}
              value={formData.asiStatus}
              onChange={handleChange}
            />

            <RadioGroupField
              label="Status pemberian MP-ASI"
              name="mpasiStatus"
              options={MPASI_OPTIONS}
              value={formData.mpasiStatus}
              onChange={handleChange}
            />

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

            <RadioGroupField
              label="Status pemberian Vitamin A"
              name="vitaminAStatus"
              options={VITAMIN_A_STATUS_OPTIONS}
              value={formData.vitaminAStatus}
              onChange={handleChange}
            />

            <RadioGroupField
              label="Jenis kapsul"
              name="vitaminADose"
              options={VITAMIN_A_DOSE_OPTIONS}
              value={formData.vitaminADose}
              onChange={handleChange}
            />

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

            <RadioGroupField
              label="Status imunisasi"
              name="immunizationStatus"
              options={IMMUNIZATION_OPTIONS}
              value={formData.immunizationStatus}
              onChange={handleChange}
            />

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
      )}

      {/* Footer Actions */}
      <div className={styles.footerActions}>
        {isSavedView ? (
          <>
            <button type="button" className={styles.btnSecondary} onClick={() => navigate('/dashboard')}>
              Kembali ke Dashboard
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => navigate(`/detail-balita/${activeChild.id}`, { state: { child: getChildById(activeChild.id) } })}
            >
              Lihat Detail Balita
            </button>
            <button type="button" className={styles.btnPrimary} onClick={() => navigate('/ukur-sekarang')}>
              Ukur Balita Berikutnya
            </button>
          </>
        ) : (
          <>
            <button type="button" className={styles.btnSecondary} onClick={() => navigate(-1)}>
              Ukur Ulang
            </button>
            <button type="button" className={styles.btnPrimary} onClick={handleSave}>
              Simpan
            </button>
          </>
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
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className={styles.checkCircleIcon}>
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path
          d="M9 12l2 2 4-4"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.checkMarkPath}
        />
      </svg>
    ),
    'circle': (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.circleIcon}>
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
