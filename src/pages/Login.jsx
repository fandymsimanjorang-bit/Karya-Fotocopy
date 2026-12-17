import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validasiEmail, validasiPassword, dariSupabase } from '../lib/httpError'
import Button from '../components/ui/Button'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    // Validasi sisi klien: 400 format salah, 422 password terlalu pendek
    const salah = validasiEmail(email) || validasiPassword(password)
    if (salah) return setError(`[${salah.status}] ${salah.message}`)

    setBusy(true)
    const { error } = await signIn(email, password)
    setBusy(false)
    if (error) {
      // Kredensial salah -> dipetakan ke 401 Unauthorized
      const err = dariSupabase(error, 'Email atau password salah.')
      return setError(`[${err.status}] ${err.message}`)
    }
    navigate('/')
  }

  return (
    <section className="container section">
      <form className="form-box" onSubmit={onSubmit}>
        <h1>Masuk</h1>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Memproses...' : 'Masuk'}</Button>
        <p>Belum punya akun? <Link to="/daftar">Daftar</Link></p>
      </form>
    </section>
  )
}