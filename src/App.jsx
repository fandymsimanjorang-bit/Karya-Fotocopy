  // import { Routes, Route } from 'react-router-dom'
  // import Layout from './components/layout/Layout'
  // import ProtectedRoute from './components/common/ProtectedRoute'
  // import Home from './pages/Home'
  // import Layanan from './pages/Layanan'
  // import Pesan from './pages/Pesan'
  // import Kontak from './pages/Kontak'
  // import Login from './pages/Login'
  // import Register from './pages/Register'
  // import NotFound from './pages/NotFound'
  // import Riwayat from './pages/Riwayat'
  // import Dashboard from './pages/admin/Dashboard'
  // import KelolaLayanan from './pages/admin/KelolaLayanan'
  // import KelolaPesanan from './pages/admin/KelolaPesanan'

  // export default function App() {
  //   return (
  //     <Routes>
  //       <Route element={<Layout />}>
  //         <Route path="/" element={<Home />} />
  //         <Route path="/layanan" element={<Layanan />} />
  //         <Route path="/kontak" element={<Kontak />} />
  //         <Route path="/login" element={<Login />} />
  //         <Route path="/daftar" element={<Register />} />
  //         <Route path="/pesan" element={<ProtectedRoute><Pesan /></ProtectedRoute>} />
  //         <Route path="/pesanan-saya" element={<ProtectedRoute><Riwayat /></ProtectedRoute>} />

  //         <Route path="/admin" element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
  //         <Route path="/admin/layanan" element={<ProtectedRoute adminOnly><KelolaLayanan /></ProtectedRoute>} />
  //         <Route path="/admin/pesanan" element={<ProtectedRoute adminOnly><KelolaPesanan /></ProtectedRoute>} />

  //         <Route path="*" element={<NotFound />} />
  //       </Route>
  //     </Routes>
  //   )
  // }

  import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'
import ChatWidget from './components/common/ChatWidget'
import Home from './pages/Home'
import Layanan from './pages/Layanan'
import Pesan from './pages/Pesan'
import Kontak from './pages/Kontak'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import Riwayat from './pages/Riwayat'
import Dashboard from './pages/admin/Dashboard'
import KelolaLayanan from './pages/admin/KelolaLayanan'
import KelolaPesanan from './pages/admin/KelolaPesanan'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/layanan" element={<Layanan />} />
          <Route path="/kontak" element={<Kontak />} />
          <Route path="/login" element={<Login />} />
          <Route path="/daftar" element={<Register />} />
          <Route path="/pesan" element={<ProtectedRoute><Pesan /></ProtectedRoute>} />
          <Route path="/pesanan-saya" element={<ProtectedRoute><Riwayat /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/layanan" element={<ProtectedRoute adminOnly><KelolaLayanan /></ProtectedRoute>} />
          <Route path="/admin/pesanan" element={<ProtectedRoute adminOnly><KelolaPesanan /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <ChatWidget />
    </>
  )
}