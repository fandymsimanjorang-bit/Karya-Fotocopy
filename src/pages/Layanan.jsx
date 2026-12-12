import { Link } from 'react-router-dom'
import { useServices } from '../hooks/useServices'
import Loading from '../components/ui/Loading'
import { rupiah } from '../utils/format'

export default function Layanan() {
  const { services, loading, error } = useServices()

  if (loading) return <Loading text="Memuat layanan..." />
  if (error) return <p className="container section error">Layanan gagal dimuat: {error.message}</p>

  return (
    <div className="container section">
      <div className="page-head">
        <h1>Layanan dan harga</h1>
        <p>Pilih layanan, lalu kirim pesanan dari halaman Pesan cetak.</p>
      </div>

      {services.length === 0 ? (
        <p>Daftar layanan belum diisi.</p>
      ) : (
        <ul className="price-list">
          {services.map((s) => (
            <li key={s.id}>
              <div>
                <h3>{s.name}</h3>
                {s.description && <p>{s.description}</p>}
              </div>
              <div className="price">
                <strong>{rupiah(s.price)}</strong>
                <span>per {s.unit}</span>
              </div>
              <Link className="btn btn-outline" to={`/pesan?layanan=${s.id}`}>Pesan</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}