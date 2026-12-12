import { TOKO, linkWA } from '../config/toko'

export default function Kontak() {
  return (
    <div className="container section">
      <div className="page-head">
        <h1>Kontak</h1>
        <p>Datang langsung ke toko atau hubungi lewat WhatsApp.</p>
      </div>

      <div className="info-grid">
        <div>
          <dl className="detail">
            <div><dt>Alamat</dt><dd>{TOKO.alamat}</dd></div>
            <div><dt>Jam buka</dt><dd>{TOKO.jam}</dd></div>
            <div><dt>WhatsApp</dt><dd>{TOKO.whatsappTampil}</dd></div>
          </dl>
          <a
            className="btn btn-primary"
            href={linkWA('Halo, saya ingin bertanya tentang layanan fotocopy.')}
            target="_blank"
            rel="noreferrer"
          >
            Chat lewat WhatsApp
          </a>
        </div>
        <iframe className="peta" title="Lokasi toko" src={TOKO.petaEmbed} loading="lazy" />
      </div>
    </div>
  )
}