import { Link } from 'react-router-dom'
import { useServices } from '../hooks/useServices'
import { rupiah } from '../utils/format'
import { TOKO, linkWA } from '../config/toko'

export default function Home() {
  const { services, loading } = useServices()
  const daftar = services.slice(0, 6)

  return (
    <>
      <style>{`
        @keyframes sheetFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        .sheet-wrap {
          animation: sheetFloat 3.5s ease-in-out infinite;
          transition: transform 0.3s ease;
        }

        .sheet-wrap:hover {
          animation-play-state: paused;
        }

        .sheet-wrap .sheet {
          transition: box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .sheet-wrap:hover .sheet {
          box-shadow: 0 18px 36px rgba(9, 116, 155, 0.14);
        }

        .sheet-wrap .crop {
          transition: transform 0.25s ease, border-color 0.25s ease;
        }

        .sheet-wrap:hover .crop.tl { transform: translate(-3px, -3px); }
        .sheet-wrap:hover .crop.tr { transform: translate(3px, -3px); }
        .sheet-wrap:hover .crop.bl { transform: translate(-3px, 3px); }
        .sheet-wrap:hover .crop.br { transform: translate(3px, 3px); }

        .sheet-wrap .price-row {
          padding: 4px 6px;
          border-radius: 6px;
          transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;
        }

        .sheet-wrap .price-row:hover {
          transform: translateX(4px);
          background-color: #f0f9ff;
          color: #09749b;
        }
      `}</style>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Cetak dan fotocopy tanpa antre</h1>
            <p className="lead">
              Kirim file dari HP atau laptop, pilih layanan dan jumlahnya, lalu ambil
              hasilnya di toko setelah pesanan selesai.
            </p>
            <div className="hero-actions">
              <Link to="/pesan" className="btn btn-primary">Pesan cetak</Link>
              <Link to="/layanan" className="btn btn-outline">Lihat semua layanan</Link>
            </div>
          </div>

          <div className="sheet-wrap">
            <span className="crop tl" aria-hidden="true" />
            <span className="crop tr" aria-hidden="true" />
            <span className="crop bl" aria-hidden="true" />
            <span className="crop br" aria-hidden="true" />
            <div className="sheet">
              <div className="sheet-head">
                <h2>Daftar harga</h2>
                <span>Harga per satuan</span>
              </div>
              {loading && <p className="sheet-note">Memuat daftar harga...</p>}
              {!loading && daftar.length === 0 && <p className="sheet-note">Daftar harga belum diisi.</p>}
              {daftar.map((s) => (
                <div className="price-row" key={s.id}>
                  <span>{s.name}</span>
                  <span className="leader" aria-hidden="true" />
                  <span className="harga">
                    {rupiah(s.price)} <span className="satuan">/ {s.unit}</span>
                  </span>
                </div>
              ))}
              <p className="sheet-note">Untuk jumlah besar atau ukuran khusus, hubungi toko.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Cara memesan</h2>
          <p>Semua langkah bisa dilakukan dari HP.</p>
          <ol className="steps">
            <li>
              <h3>Masuk ke akun</h3>
              <p>Daftar sekali dengan email. Riwayat pesanan Anda tersimpan di akun.</p>
            </li>
            <li>
              <h3>Isi pesanan</h3>
              <p>Pilih layanan, isi jumlah, dan unggah file. Total biaya dihitung otomatis.</p>
            </li>
            <li>
              <h3>Ambil di toko</h3>
              <p>Pantau status di halaman Pesanan saya. Setelah selesai, ambil hasilnya di toko.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container info-grid">
          <div>
            <h2>Datang ke toko</h2>
            <dl className="detail">
              <div><dt>Alamat</dt><dd>{TOKO.alamat}</dd></div>
              <div><dt>Jam buka</dt><dd>{TOKO.jam}</dd></div>
              <div><dt>WhatsApp</dt><dd>{TOKO.whatsappTampil}</dd></div>
            </dl>
            <a className="btn btn-outline" href={linkWA('Halo, saya ingin bertanya.')} target="_blank" rel="noreferrer">
              Chat lewat WhatsApp
            </a>
          </div>
          <iframe className="peta" title="Lokasi toko" src={TOKO.petaEmbed} loading="lazy" />
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-inner">
          <div>
            <h2>Punya file yang mau dicetak?</h2>
            <p>Kirim sekarang, kami kerjakan sebelum Anda sampai di toko.</p>
          </div>
          <Link to="/pesan" className="btn btn-light">Pesan cetak</Link>
        </div>
      </section>
    </>
  )
}
