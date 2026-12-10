import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import styles from './UkurSekarang.module.css'
import PilihBalitaModal from '../components/PilihBalitaModal'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '')


function UkurSekarang() {
  const navigate = useNavigate()
  const location = useLocation()
  const preselectedChild = location.state?.selectedChild || null
  const [showPilihBalita, setShowPilihBalita] = useState(!preselectedChild)
  const [selectedChild, setSelectedChild] = useState(preselectedChild)
  const [measurementMethod, setMeasurementMethod] = useState(null) // 'camera' or 'upload'
  
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [scale, setScale] = useState(1.0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [cameraStream, setCameraStream] = useState(null)
  const videoRef = useRef(null)

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream
      videoRef.current.play().catch(() => {})
    }
  }, [cameraStream, measurementMethod, previewUrl])

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [cameraStream])

  const handleSelectChild = (child) => {
    setSelectedChild(child)
    setShowPilihBalita(false)
  }

  const handleSelectMethod = (method) => {
    setMeasurementMethod(method)
    if (method === 'camera') {
      startCamera()
    }
  }

  const startCamera = async () => {
    setError(null)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Browser tidak mendukung akses kamera. Pastikan dibuka lewat http://localhost:3000 atau HTTPS.')
      return
    }
    try {
      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } }
        })
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true })
      }
      setCameraStream(stream)
    } catch (err) {
      setError('Tidak dapat mengakses kamera: ' + err.message)
      setMeasurementMethod(null)
    }
  }

  const capturePhoto = () => {
    const videoElement = videoRef.current
    if (!videoElement || !videoElement.videoWidth) {
      setError('Kamera belum siap, tunggu sebentar lalu coba lagi.')
      return
    }
    const canvas = document.createElement('canvas')
    canvas.width = videoElement.videoWidth
    canvas.height = videoElement.videoHeight
    canvas.getContext('2d').drawImage(videoElement, 0, 0)
    
    const imageData = canvas.toDataURL('image/jpeg')
    setPreviewUrl(imageData)
    
    // Stop camera
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop())
      setCameraStream(null)
    }
    
    analyzeImage(imageData)
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setError(null)
      
      const reader = new FileReader()
      reader.onload = (evt) => {
        setPreviewUrl(evt.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAnalyze = async () => {
    if (!previewUrl) {
      setError('Pilih gambar terlebih dahulu')
      return
    }
    
    await analyzeImage(previewUrl)
  }

  const analyzeImage = async (imageData) => {
    setLoading(true)
    setError(null)
    setResult(null)
    
    try {
      const blob = await (await fetch(imageData)).blob()
      const formData = new FormData()
      formData.append('photo', blob, 'baby-photo.jpg')
      formData.append('max_dim_cm', String(scale * 100))
      // Pakai pipeline v3 auto: ArUco → contour → MediaPipe dengan fusion.
      formData.append('method', 'auto')

      const res = await fetch(`${API_BASE_URL}/estimate-length`, {
        method: 'POST',
        body: formData
      })
      
      // Check if response is ok
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      // Check content type
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server tidak mengembalikan JSON response')
      }
      
      const data = await res.json()
      
      if (data.success) {
        navigate('/hasil-pengukuran', {
          state: {
            childData: selectedChild,
            measurementData: {
              weight: 9.1,
             height: data.length_cm,
              headCircumference: 46.5,
             image: data.annotated_image
            }
          }
        })
      } else {
        setError(data.error || 'Pose tidak terdeteksi. Pastikan seluruh tubuh bayi terlihat')
      }
    } catch (err) {
      console.error('Error analyzing image:', err)
        setError('Error menghubungi server: ' + err.message + '. Pastikan backend Flask sedang berjalan.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    // Navigate to hasil pengukuran page with data
    navigate('/hasil-pengukuran', {
      state: {
        childData: selectedChild,
        measurementData: {
          weight: 9.1,
          height: result.segmentedHeight,
          headCircumference: 46.5,
          image: result.annotatedImage
        }
      }
    })
  }

  // Show pilih balita modal first
  if (showPilihBalita) {
    return (
      <PilihBalitaModal
        isOpen={showPilihBalita}
        onClose={() => navigate('/data-balita')}
        onSelect={handleSelectChild}
      />
    )
  }

  // Show method selection if child selected but no method yet
  if (selectedChild && !measurementMethod) {
    return (
      <div className={styles.container}>
        <div className={styles.methodSelection}>
          <h2 className={styles.methodTitle}>Pilih Metode Pengukuran</h2>
          <p className={styles.methodDesc}>
            Untuk: {selectedChild.name}
          </p>
          
          <div className={styles.methodCards}>
            <button 
              className={styles.methodCard}
              onClick={() => handleSelectMethod('camera')}
            >
              <Icon name="camera" />
              <div className={styles.methodLabel}>Ukur dari Kamera</div>
              <div className={styles.methodHint}>Ambil foto langsung</div>
            </button>
            
            <button 
              className={styles.methodCard}
              onClick={() => handleSelectMethod('upload')}
            >
              <Icon name="upload" />
              <div className={styles.methodLabel}>Upload Gambar</div>
              <div className={styles.methodHint}>Pilih dari galeri</div>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Show camera view
  if (measurementMethod === 'camera' && cameraStream && !previewUrl) {
    return (
      <div className={styles.container}>
        <div className={styles.cameraView}>
          <video 
            ref={videoRef}
            id="cameraPreview" 
            autoPlay 
            playsInline
            muted
            className={styles.videoPreview}
          />
          <div className={styles.cameraControls}>
            <button className={styles.btnSecondary} onClick={() => {
              cameraStream.getTracks().forEach(track => track.stop())
              setCameraStream(null)
              setMeasurementMethod(null)
            }}>
              Batal
            </button>
            <button className={styles.btnCapture} onClick={capturePhoto}>
              <Icon name="camera" />
              <span>Ambil Foto</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Pengukuran Tinggi Badan Balita</h2>
          <p className={styles.pageDesc}>
            Mengukur: {selectedChild?.name}
          </p>
        </div>
      </div>

      <div className={styles.grid}>
        {measurementMethod === 'upload' && !result && (
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Input & Pengaturan</h3>
            
            <div className={styles.controlGroup}>
              <label className={styles.label}>Skala Dunia Nyata (Dimensi Maksimum dalam Meter)</label>
              <input
                type="number"
                className={styles.input}
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value) || 1.0)}
                step="0.05"
                min="0.1"
              />
              <p className={styles.hint}>Default: 1.0 meter untuk dimensi terpanjang gambar</p>
            </div>

            <div className={styles.dropzone} onClick={() => document.getElementById('fileInput').click()}>
              <input
                type="file"
                id="fileInput"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
              <div className={styles.dropzoneIcon}>📸</div>
              <div className={styles.dropzoneText}>
                {selectedFile ? selectedFile.name : 'Klik atau Drag Foto Di Sini'}
              </div>
              <div className={styles.dropzoneHint}>Mendukung JPG, PNG, WebP</div>
            </div>

            <button className={styles.btnPrimary} onClick={handleAnalyze} disabled={loading || !previewUrl}>
              {loading ? 'Memproses...' : 'Hitung Tinggi Badan'}
            </button>
          </div>
        )}

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Hasil Deteksi & Pengukuran</h3>
          
          <div className={styles.metricsGrid}>
            <div className={styles.metricBox}>
              <div className={styles.metricLabel}>Tinggi Segmented (Skeleton)</div>
              <div className={styles.metricValue}>
                {result ? `${result.segmentedHeight.toFixed(2)} cm` : '-- cm'}
              </div>
            </div>
            <div className={styles.metricBox}>
              <div className={styles.metricLabel}>Garis Lurus (Euclidean)</div>
              <div className={`${styles.metricValue} ${styles.secondary}`}>
                {result ? `${result.straightHeight.toFixed(2)} cm` : '-- cm'}
              </div>
            </div>
          </div>

          <div className={styles.previewBox}>
            {loading && (
              <div className={styles.spinner}></div>
            )}
            {!loading && !result && !previewUrl && (
              <div className={styles.emptyState}>Belum ada gambar yang diproses</div>
            )}
            {!loading && result && (
              <img src={result.annotatedImage} alt="Result" className={styles.resultImage} />
            )}
            {!loading && previewUrl && !result && (
              <img src={previewUrl} alt="Preview" className={styles.resultImage} />
            )}
          </div>

          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          {result && (
            <button className={styles.btnPrimary} onClick={handleSave}>
              Simpan & Lanjutkan
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Icon({ name }) {
  const icons = {
    'camera': (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
        <circle cx="12" cy="13" r="4"/>
      </svg>
    ),
    'upload': (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="17 8 12 3 7 8"/>
        <line x1="12" y1="3" x2="12" y2="15"/>
      </svg>
    )
  }

  return icons[name] || null
}

export default UkurSekarang
