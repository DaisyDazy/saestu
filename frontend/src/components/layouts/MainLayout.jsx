import { Outlet } from 'react-router-dom'
import Sidebar from '../Sidebar'
import TopHeader from '../TopHeader'
import styles from './MainLayout.module.css'

function MainLayout() {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.mainContent}>
        <TopHeader />
        <main className={styles.pageContent}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
