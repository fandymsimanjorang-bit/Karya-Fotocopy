import { useParams } from 'react-router-dom'
import ErrorPage from '../../components/common/ErrorPage'

/**
 * Halaman untuk rute status: /404, /401, /error/418, dll.
 * - Rute eksplisit memberi kode lewat props (mis. <StatusPage kode={404} />)
 * - Rute /error/:kode mengambil kode dari URL
 */
export default function StatusPage({ kode }) {
  const params = useParams()
  const kodeAkhir = Number(kode ?? params.kode)

  return <ErrorPage kode={Number.isFinite(kodeAkhir) ? kodeAkhir : 500} />
}
