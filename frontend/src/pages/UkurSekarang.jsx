import { useState } from 'react'
import styles from './UkurSekarang.module.css'

function UkurSekarang() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [scale, setScale] = useState(1.0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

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

  const handleLoadSample = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const res = await fetch('/api/sample')
      const data = await res.json()
      
      if (data.base64) {
        const base64Url = `data:image/jpeg;base64,${data.base64}`
        setPreviewUrl(base64Url)
        setSelectedFile({ name: 'sample_baby.jpg' })
        await analyzeImage(base64Url)
      } else {
        setError('Gagal memuat sample gambar')
      }
    } catch (err) {
      setError('Error memuat sample: ' + err.message)
    } finally {
      setLoading(false)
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
      const res = await fetch('/api/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: imageData,
          scale_meters: scale
        })
      })
      
      const data = await res.json()
      
      if (data.success) {
        setResult({
          segmentedHeight: data.segmented_height_cm,
          straightHeight: data.straight_height_cm,
          annotatedImage: `data:image/jpeg;base64,${data.annotated_image}`
        })
      } else {
        setError(data.error || 'Pose tidak terdeteksi. Pastikan seluruh tubuh bayi terlihat')
      }
    } catch (err) {
      setError('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Pengukuran Tinggi Badan Balita</h2>
          <p className={styles.pageDesc}>
            Upload foto balita berbaring untuk mengukur tinggi badan secara otomatis menggunakan AI
          </p>
        </div>
      </div>

      <div className={styles.grid}>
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
          
          <button className={styles.btnSecondary} onClick={handleLoadSample} disabled={loading}>
            🧪 Gunakan Sample Gambar Bayi
          </button>
        </div>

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
        </div>
      </div>
    </div>
  )
}

export default UkurSekarang
