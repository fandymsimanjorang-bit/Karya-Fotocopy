import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useServices } from '../hooks/useServices'
import Loading from '../components/ui/Loading'
import { rupiah } from '../utils/format'

export default function Layanan() {
  const { services, loading, error } = useServices()
  const [hoveredCard, setHoveredCard] = useState(null)
  const [hoveredBtn, setHoveredBtn] = useState(null)

  if (loading) return <Loading text="Memuat layanan..." />
  if (error) return <p className="container section error">Layanan gagal dimuat: {error.message}</p>

  return (
    <div className="container section">
      {/* Header dengan Badge */}
      <div className="page-head" style={{ marginBottom: '28px' }}>
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#e6f4f9',
            color: '#09749b',
            fontSize: '12px',
            fontWeight: 700,
            padding: '4px 12px',
            borderRadius: '999px',
            marginBottom: '10px',
          }}
        >
          Tarif Transparan & Cepat
        </span>
        <h1>Layanan dan harga</h1>
        <p>Pilih layanan, lalu kirim pesanan dari halaman Pesan cetak.</p>
      </div>

      {/* Daftar Kartu Layanan */}
      {services.length === 0 ? (
        <p>Daftar layanan belum diisi.</p>
      ) : (
        <ul
          className="price-list"
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gap: '14px',
          }}
        >
          {services.map((s, index) => {
            const isCardHovered = hoveredCard === s.id
            const isBtnHovered = hoveredBtn === s.id

            return (
              <li
                key={s.id}
                onMouseEnter={() => setHoveredCard(s.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  backgroundColor: '#ffffff',
                  border: isCardHovered ? '1px solid #09749b' : '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '20px 24px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  transform: isCardHovered ? 'translateY(-4px)' : 'translateY(0)',
                  boxShadow: isCardHovered
                    ? '0 12px 24px rgba(9, 116, 155, 0.12)'
                    : '0 4px 14px rgba(15, 23, 42, 0.04)',
                  transition: 'transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease',
                }}
              >
                <div style={{ flex: '1 1 260px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <h3
                      style={{
                        margin: 0,
                        color: isCardHovered ? '#09749b' : '#0f172a',
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {s.name}
                    </h3>
                    {index === 0 && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          backgroundColor: '#e0f2fe',
                          color: '#0369a1',
                          padding: '2px 8px',
                          borderRadius: '999px',
                        }}
                      >
                        Populer
                      </span>
                    )}
                  </div>
                  {s.description && <p style={{ margin: 0, color: '#64748b' }}>{s.description}</p>}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                  <div className="price" style={{ textAlign: 'right' }}>
                    <strong style={{ display: 'block', fontSize: '18px', color: '#0f172a' }}>
                      {rupiah(s.price)}
                    </strong>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>per {s.unit}</span>
                  </div>
                  <Link
                    className="btn btn-outline"
                    to={`/pesan?layanan=${s.id}`}
                    onMouseEnter={() => setHoveredBtn(s.id)}
                    onMouseLeave={() => setHoveredBtn(null)}
                    style={{
                      borderColor: '#09749b',
                      backgroundColor: isBtnHovered ? '#09749b' : 'transparent',
                      color: isBtnHovered ? '#ffffff' : '#09749b',
                      fontWeight: 600,
                      borderRadius: '8px',
                      transform: isBtnHovered ? 'scale(1.03)' : 'scale(1)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Pesan
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
