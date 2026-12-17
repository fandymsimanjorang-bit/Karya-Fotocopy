import ErrorPage from '../components/common/ErrorPage'

// 404: halaman tidak ditemukan (tetap memakai rute "*" agar alamat apa pun
// yang tidak dikenal menampilkan halaman error kustom ini).
export default function NotFound() {
  return <ErrorPage kode={404} />
}
