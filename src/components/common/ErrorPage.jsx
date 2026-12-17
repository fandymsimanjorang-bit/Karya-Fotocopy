import { Link, useNavigate } from 'react-router-dom'
import { getErrorInfo } from '../../errors/httpStatus'

// Ikon vektor sederhana mengikuti warna merek Karya-Fotocopy (cyan / bahaya)
function IkonError({ kode }) {
  const warnaKesalahan = kode >= 500 ? 'var(--bahaya)' : 'var(--cyan)'
  return (
    <svg
      className="error-ikon"
      viewBox="0 0 96 96"
      width="96"
      height="96"
      role="img"
      aria-label={`Ilustrasi error ${kode}`}
    >
      <rect
        x="14"
        y="10"
        width="68"
        height="76"
        rx="4"
        fill="none"
        stroke={warnaKesalahan}
        strokeWidth="3"
      />
      <path
        d="M26 28h44M26 40h44M26 52h28"
        stroke="var(--garis)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="66" cy="66" r="18" fill="#fff" stroke={warnaKesalahan} strokeWidth="3" />
      <path
        d="M66 57v10M66 72.5v.5"
        stroke={warnaKesalahan}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Halaman error kustom yang bisa dipakai ulang untuk semua kode status.
 *
 * props:
 *   kode     -> nomor kode status HTTP (wajib)
 *   judul    -> menimpa judul dari registri httpStatus.js
 *   pesan    -> menimpa penjelasan dari registri httpStatus.js
 *   detail   -> teks tambahan (opsional, aman untuk pengguna)
 *   aksiUlang -> fungsi "Coba lagi" kustom (default: muat ulang halaman)
 */
export default function ErrorPage({
  kode,
  judul,
  pesan,
  detail,
  aksiUlang,
  tombolTambahan = [],
}) {
  const info = getErrorInfo(kode)
  const navigate = useNavigate()

  const judulAkhir = judul || info.judul
  const pesanAkhir = pesan || info.pesan || info.penjelasan
  const daftarTombol = [...(info.tombol || ['beranda']), ...tombolTambahan]

  return (
    <section className="error-page container section center">
      <IkonError kode={info.kode} />
      <p className="error-page-kode" aria-hidden="true">
        {info.kode}
      </p>
      <h1>{judulAkhir}</h1>
      <p className="error-page-pesan">{pesanAkhir}</p>
      {detail && <p className="error-page-detail">{detail}</p>}

      <div className="error-page-aksi">
        {daftarTombol.includes('beranda') && (
          <Link to="/" className="btn btn-primary">
            Kembali ke Beranda
          </Link>
        )}
        {daftarTombol.includes('masuk') && (
          <Link to="/login" className="btn btn-primary">
            Masuk ke Akun
          </Link>
        )}
        {daftarTombol.includes('kembali') && (
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Kembali ke Halaman Sebelumnya
          </button>
        )}
        {daftarTombol.includes('coba') && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => (aksiUlang ? aksiUlang() : window.location.reload())}
          >
            Coba Lagi
          </button>
        )}
      </div>

      <p className="error-page-bantuan">
        Butuh bantuan? Hubungi toko melalui halaman{' '}
        <Link to="/kontak">Kontak</Link> atau WhatsApp kami.
      </p>
    </section>
  )
}
