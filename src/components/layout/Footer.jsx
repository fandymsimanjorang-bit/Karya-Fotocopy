import { Link } from 'react-router-dom'
import { TOKO, linkWA } from '../../config/toko'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div>
            <strong>{TOKO.nama}</strong>
            <p>Fotocopy, print, dan jilid.</p>
            <p>{TOKO.alamat}</p>
          </div>
          <div>
            <strong>Halaman</strong>
            <p><Link to="/layanan">Layanan dan harga</Link></p>
            <p><Link to="/pesan">Pesan cetak</Link></p>
            <p><Link to="/kontak">Kontak</Link></p>
          </div>
          <div>
            <strong>Hubungi kami</strong>
            <p><a href={linkWA()} target="_blank" rel="noreferrer">WhatsApp {TOKO.whatsappTampil}</a></p>
            <p>{TOKO.jam}</p>
          </div>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} {TOKO.nama}</p>
      </div>
    </footer>
  )
}