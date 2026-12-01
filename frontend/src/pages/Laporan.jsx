import styles from './Laporan.module.css'

function Laporan() {
  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>Laporan</h2>
        <p className={styles.pageDesc}>
          Lihat dan kelola laporan pertumbuhan balita
        </p>
      </div>

      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>📊</div>
        <h3 className={styles.emptyTitle}>Halaman Laporan</h3>
        <p className={styles.emptyText}>
          Fitur laporan sedang dalam pengembangan
        </p>
      </div>
    </div>
  )
}

export default Laporan
