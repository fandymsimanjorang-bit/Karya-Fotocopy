import ErrorPage from './ErrorPage'
import { useAuth } from '../../context/AuthContext'

/**
 * Penjaga rute terproteksi:
 *   - belum masuk      -> halaman 401 (Belum Masuk Akun)
 *   - bukan admin      -> halaman 403 (Akses Ditolak)
 *   - memuat sesi      -> indikator pemuatan
 */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, loading } = useAuth()

  if (loading) return <p className="loading">Memuat...</p>
  if (!user) {
    return <ErrorPage kode={401} detail="Halaman ini memerlukan login terlebih dahulu." />
  }
  if (adminOnly && !isAdmin) {
    return <ErrorPage kode={403} detail="Halaman ini hanya untuk akun admin." />
  }
  return children
}
