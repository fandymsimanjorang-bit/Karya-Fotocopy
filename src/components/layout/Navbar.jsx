import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from '../ui/Logo'

const aktif = ({ isActive }) => (isActive ? 'aktif' : undefined)

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const [buka, setBuka] = useState(false)

  async function keluar() {
    await signOut()
    setBuka(false)
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link to="/" className="brand" onClick={() => setBuka(false)}>
          <Logo /> Karya Fotocopy
        </Link>

        <button
          className="btn btn-outline nav-toggle"
          aria-expanded={buka}
          aria-controls="menu-utama"
          onClick={() => setBuka(!buka)}
        >
          Menu
        </button>

        <nav id="menu-utama" className={`nav ${buka ? 'buka' : ''}`} onClick={() => setBuka(false)}>
          <NavLink to="/layanan" className={aktif}>Layanan</NavLink>
          <NavLink to="/kontak" className={aktif}>Kontak</NavLink>
          {user && <NavLink to="/pesanan-saya" className={aktif}>Pesanan saya</NavLink>}
          {isAdmin && <NavLink to="/admin" className={aktif}>Admin</NavLink>}
          {user ? (
            <button className="btn btn-outline" onClick={keluar}>Keluar</button>
          ) : (
            <NavLink to="/login" className={aktif}>Masuk</NavLink>
          )}
          <Link to="/pesan" className="btn btn-primary">Pesan cetak</Link>
        </nav>
      </div>
    </header>
  )
}