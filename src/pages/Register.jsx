import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validasiEmail, validasiPassword, dariSupabase } from '../lib/httpError'
import Button from '../components/ui/Button'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')

    // Validasi sisi klien sebelum mengirim ke server
    if (!nama.trim()) {
      return setError('[400] Nama lengkap wajib diisi.')
    }
    const salah = validasiEmail(email) || validasiPassword(password)
    if (salah) return setError(`[${salah.status}] ${salah.message}`)

    setBusy(true)
    const { data, error } = await signUp(email, password, nama)
    setBusy(false)
    if (error) {
      // Email terdaftar / data bentrok -> 409, lainnya dipetakan otomatis
      const err = dariSupabase(error, error.message)
      return setError(`[${err.status}] ${err.message}`)
    }
    if (data.session) navigate('/') // konfirmasi email dimatikan: langsung masuk
    else setInfo('Pendaftaran berhasil. Cek email Anda untuk konfirmasi, lalu masuk.')
  }

  return (
    <section className="container section">
      <form className="form-box" onSubmit={onSubmit}>
        <h1>Daftar</h1>
        <input placeholder="Nama lengkap" value={nama} onChange={(e) => setNama(e.target.value)} required />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (min. 6 karakter)" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        {info && <p className="success">{info}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Memproses...' : 'Daftar'}</Button>
        <p>Sudah punya akun? <Link to="/login">Masuk</Link></p>
      </form>
    </section>
  )
}