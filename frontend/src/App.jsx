import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import DataBalita from './pages/DataBalita'
import UkurSekarang from './pages/UkurSekarang'
import Laporan from './pages/Laporan'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="data-balita" element={<DataBalita />} />
        <Route path="ukur-sekarang" element={<UkurSekarang />} />
        <Route path="laporan" element={<Laporan />} />
      </Route>
    </Routes>
  )
}

export default App
