import { Link } from 'react-router-dom'
import { useOrders } from '../../hooks/useOrders'
import Card from '../../components/ui/Card'
import Loading from '../../components/ui/Loading'
import { rupiah } from '../../utils/format'

export default function Dashboard() {
  const { orders, loading, error } = useOrders({ all: true })

  if (loading) return <Loading />
  if (error) return <p className="container error">Gagal memuat (kode {error.status ?? 500}): {error.message}</p>

  const hitung = (status) => orders.filter((o) => o.status === status).length
  const pendapatan = orders
    .filter((o) => o.status === 'selesai')
    .reduce((total, o) => total + Number(o.total_price || 0), 0)

  return (
    <section className="container section">
      <h1>Dashboard Admin</h1>
      <div className="grid">
        <Card><h3>Pending</h3><p className="angka">{hitung('pending')}</p></Card>
        <Card><h3>Diproses</h3><p className="angka">{hitung('diproses')}</p></Card>
        <Card><h3>Selesai</h3><p className="angka">{hitung('selesai')}</p></Card>
        <Card><h3>Pendapatan (selesai)</h3><p className="angka">{rupiah(pendapatan)}</p></Card>
      </div>
      <div className="hero-actions">
        <Link to="/admin/pesanan" className="btn btn-primary">Kelola Pesanan</Link>
        <Link to="/admin/layanan" className="btn btn-outline">Kelola Layanan</Link>
      </div>
    </section>
  )
}