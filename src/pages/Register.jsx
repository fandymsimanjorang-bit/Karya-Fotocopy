import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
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
    setBusy(true)
    setError('')
    setInfo('')
    const { data, error } = await signUp(email, password, nama)
    setBusy(false)
    if (error) return setError(error.message)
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