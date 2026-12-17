import { useState } from 'react'
import { useOrders } from '../../hooks/useOrders'
import { updateOrderStatus } from '../../services/ordersApi'
import { getSignedUrl } from '../../services/storageApi'
import Button from '../../components/ui/Button'
import Loading from '../../components/ui/Loading'
import { rupiah, tanggal } from '../../utils/format'

const STATUS = ['pending', 'diproses', 'selesai', 'dibatalkan']

export default function KelolaPesanan() {
  const { orders, loading, error, reload } = useOrders({ all: true })
  const [msg, setMsg] = useState('')

  async function ubahStatus(id, status) {
    try {
      await updateOrderStatus(id, status)
      reload()
    } catch (e) {
      setMsg('Gagal mengubah status: ' + e.message)
    }
  }

  async function bukaFile(path) {
    try {
      window.open(await getSignedUrl(path), '_blank')
    } catch (e) {
      setMsg('Gagal membuka file: ' + e.message)
    }
  }

  if (loading) return <Loading />
  if (error) return <p className="container error">Gagal memuat (kode {error.status ?? 500}): {error.message}</p>

  return (
    <section className="container section">
      <h1>Kelola Pesanan</h1>
      {msg && <p className="error">{msg}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th><th>Pelanggan</th><th>Layanan</th><th>Jml</th>
              <th>Total</th><th>Catatan</th><th>File</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{tanggal(o.created_at)}</td>
                <td>
                  {o.customer_name}<br />
                  <a href={`https://wa.me/${o.customer_phone.replace(/^0/, '62').replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                    {o.customer_phone}
                  </a>
                </td>
                <td>{o.services?.name ?? '-'}</td>
                <td>{o.quantity}</td>
                <td>{rupiah(o.total_price)}</td>
                <td>{o.notes || '-'}</td>
                <td>
                  {o.file_url ? <Button variant="outline" onClick={() => bukaFile(o.file_url)}>Buka</Button> : '-'}
                </td>
                <td>
                  <select value={o.status} onChange={(e) => ubahStatus(o.id, e.target.value)}>
                    {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}