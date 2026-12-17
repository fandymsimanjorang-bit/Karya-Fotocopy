import { Link } from 'react-router-dom'
import { useOrders } from '../hooks/useOrders'
import Loading from '../components/ui/Loading'
import { rupiah, tanggal } from '../utils/format'

export default function Riwayat() {
  const { orders, loading, error } = useOrders()

  if (loading) return <Loading />
  if (error) return <p className="container error">Gagal memuat (kode {error.status ?? 500}): {error.message}</p>

  return (
    <section className="container section">
      <h1>Pesanan Saya</h1>
      {orders.length === 0 ? (
        <p>Belum ada pesanan. <Link to="/pesan">Buat pesanan pertama</Link></p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Layanan</th><th>Jumlah</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{tanggal(o.created_at)}</td>
                  <td>{o.services?.name ?? '-'}</td>
                  <td>{o.quantity}</td>
                  <td>{rupiah(o.total_price)}</td>
                  <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}