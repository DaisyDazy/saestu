import { useState } from 'react'
import styles from './TambahBalitaModal.module.css'

function TambahBalitaModal({ isOpen, onClose, onSubmit }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    // Step 1: Identitas Dasar
    name: '',
    nik: '',
    gender: 'L',
    
    // Step 2: Data Kelahiran
    birthPlace: '',
    birthDate: '',
    birthWeight: '',
    birthHeight: '',
    
    // Step 3: Orang Tua/Wali
    parentName: '',
    parentType: 'ibu', // ibu atau ayah
    address: '',
    email: '',
    phone: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
    // Reset form
    setFormData({
      name: '',
      nik: '',
      gender: 'L',
      birthPlace: '',
      birthDate: '',
      birthWeight: '',
      birthHeight: '',
      parentName: '',
      parentType: 'ibu',
      address: '',
      email: '',
      phone: ''
    })
    setCurrentStep(1)
  }

  if (!isOpen) return null

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div>
            <h3 className={styles.modalTitle}>Registrasi Balita Baru</h3>
            <p className={styles.modalDesc}>Daftarkan balita dengan melengkapi identitas berikut.</p>
          </div>
          <button className={styles.closeButton} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className={styles.stepIndicator}>
          <StepTab 
            icon="user" 
            label="Identitas Dasar" 
            active={currentStep === 1} 
            completed={currentStep > 1}
          />
          <StepTab 
            icon="calendar" 
            label="Data Kelahiran" 
            active={currentStep === 2} 
            completed={currentStep > 2}
          />
          <StepTab 
            icon="users" 
            label="Orang Tua/Wali" 
            active={currentStep === 3} 
            completed={false}
          />
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Step 1: Identitas Dasar */}
          {currentStep === 1 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nama</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Nama Lengkap"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>NIK</label>
                <input
                  type="text"
                  name="nik"
                  value={formData.nik}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="16 Digit NIK"
                  maxLength="16"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Jenis Kelamin</label>
                <div className={styles.radioGroup}>
                  <label className={`${styles.radioOption} ${formData.gender === 'L' ? styles.checked : ''}`}>
                    <input
                      type="radio"
                      name="gender"
                      value="L"
                      checked={formData.gender === 'L'}
                      onChange={handleChange}
                      className={styles.radioInput}
                    />
                    <Icon name="check-circle" />
                    <span>Laki-laki</span>
                  </label>
                  <label className={`${styles.radioOption} ${formData.gender === 'P' ? styles.checked : ''}`}>
                    <input
                      type="radio"
                      name="gender"
                      value="P"
                      checked={formData.gender === 'P'}
                      onChange={handleChange}
                      className={styles.radioInput}
                    />
                    <Icon name="circle" />
                    <span>Perempuan</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Data Kelahiran */}
          {currentStep === 2 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Tempat Lahir</label>
                <input
                  type="text"
                  name="birthPlace"
                  value={formData.birthPlace}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Kota"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Tanggal Lahir</label>
                <div className={styles.dateInput}>
                  <Icon name="calendar-small" />
                  <input
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="DD-MM-YYYY"
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Berat Lahir (kg)</label>
                  <input
                    type="number"
                    name="birthWeight"
                    value={formData.birthWeight}
                    onChange={handleChange}
                    className={styles.inputNumber}
                    placeholder="8"
                    step="0.1"
                    min="0"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Panjang Lahir (cm)</label>
                  <input
                    type="number"
                    name="birthHeight"
                    value={formData.birthHeight}
                    onChange={handleChange}
                    className={styles.inputNumber}
                    placeholder="70"
                    step="0.1"
                    min="0"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Orang Tua/Wali */}
          {currentStep === 3 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nama Orang Tua/Wali</label>
                <input
                  type="text"
                  name="parentName"
                  value={formData.parentName}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Nama Lengkap"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <div className={styles.radioGroup}>
                  <label className={`${styles.radioOption} ${formData.parentType === 'ibu' ? styles.checked : ''}`}>
                    <input
                      type="radio"
                      name="parentType"
                      value="ibu"
                      checked={formData.parentType === 'ibu'}
                      onChange={handleChange}
                      className={styles.radioInput}
                    />
                    <Icon name="check-circle" />
                    <span>Ibu</span>
                  </label>
                  <label className={`${styles.radioOption} ${formData.parentType === 'ayah' ? styles.checked : ''}`}>
                    <input
                      type="radio"
                      name="parentType"
                      value="ayah"
                      checked={formData.parentType === 'ayah'}
                      onChange={handleChange}
                      className={styles.radioInput}
                    />
                    <Icon name="circle" />
                    <span>Ayah</span>
                  </label>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Alamat Domisili</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Alamat Lengkap"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Email</label>
                <div className={styles.emailInput}>
                  <Icon name="mail" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="fatimah@badr.co.id"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Nomor Telepon</label>
                <div className={styles.phoneInput}>
                  <select className={styles.phonePrefix}>
                    <option>ID</option>
                  </select>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="8532017020"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className={styles.modalFooter}>
            {currentStep > 1 && (
              <button type="button" className={styles.btnSecondary} onClick={handlePrevious}>
                Sebelumnya
              </button>
            )}
            {currentStep === 1 && (
              <button type="button" className={styles.btnSecondary} onClick={onClose}>
                Batal
              </button>
            )}
            {currentStep < 3 ? (
              <button type="button" className={styles.btnPrimary} onClick={handleNext}>
                Selanjutnya
              </button>
            ) : (
              <button type="submit" className={styles.btnPrimary}>
                Simpan Data Balita
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

function StepTab({ icon, label, active, completed }) {
  return (
    <div className={`${styles.stepTab} ${active ? styles.stepActive : ''} ${completed ? styles.stepCompleted : ''}`}>
      <Icon name={completed ? 'check-circle' : icon} />
      <span>{label}</span>
      {active && <div className={styles.stepIndicatorBar} />}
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
    'user': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    'calendar': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    'calendar-small': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    'users': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    'check-circle': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" fill="currentColor"/>
        <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" fill="none"/>
      </svg>
    ),
    'circle': (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
      </svg>
    ),
    'mail': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default TambahBalitaModal
