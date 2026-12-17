import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useServices } from '../hooks/useServices'
import { createOrder } from '../services/ordersApi'
import { uploadOrderFile } from '../services/storageApi'
import { rupiah } from '../utils/format'
import { validasiTelepon, dariSupabase } from '../lib/httpError'

const MAKS_MB = 20
const TIPE_FILE = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png'
const FORM_AWAL = { customer_name: '', customer_phone: '', service_id: '', quantity: 1, notes: '' }

export default function Pesan() {
  const { user, profile } = useAuth()
  const { services, loading } = useServices()
  const [params] = useSearchParams()

  const [form, setForm] = useState({ ...FORM_AWAL, service_id: params.get('layanan') ?? '' })
  const [file, setFile] = useState(null)
  const [pesan, setPesan] = useState(null) // { tipe: 'error' | 'success', teks }
  const [busy, setBusy] = useState(false)
  const [terkirim, setTerkirim] = useState(false)

  // isi nama otomatis dari profil
  useEffect(() => {
    if (profile?.full_name) {
      setForm((f) => (f.customer_name ? f : { ...f, customer_name: profile.full_name }))
    }
  }, [profile])

  const layanan = useMemo(
    () => services.find((s) => String(s.id) === String(form.service_id)),
    [services, form.service_id]
  )
  const jumlah = Number(form.quantity) || 0
  const total = layanan ? layanan.price * jumlah : 0

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function onFile(e) {
    const f = e.target.files[0]
    if (f && f.size > MAKS_MB * 1024 * 1024) {
      setPesan({ tipe: 'error', teks: `[413] Ukuran file maksimal ${MAKS_MB} MB. File Anda ${(f.size / 1024 / 1024).toFixed(1)} MB.` })
      e.target.value = ''
      return setFile(null)
    }
    setPesan(null)
    setFile(f ?? null)
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!layanan) return setPesan({ tipe: 'error', teks: '[422] Pilih layanan terlebih dahulu.' })
    if (jumlah < 1) return setPesan({ tipe: 'error', teks: '[422] Jumlah minimal 1.' })

    // Validasi nomor WhatsApp sebelum mengirim (422 bila format salah)
    const salahHp = validasiTelepon(form.customer_phone)
    if (salahHp) return setPesan({ tipe: 'error', teks: `[${salahHp.status}] ${salahHp.message}` })

    setBusy(true)
    setPesan(null)
    try {
      const file_url = file ? await uploadOrderFile(user.id, file) : null
      await createOrder({
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
        service_id: layanan.id,
        quantity: jumlah,
        notes: form.notes || null,
        user_id: user.id,
        file_url,
        total_price: total,
      })
      setTerkirim(true)
    } catch (err) {
      const e2 = dariSupabase(err, 'Pesanan gagal dikirim.')
      setPesan({ tipe: 'error', teks: `[${e2.status}] ${e2.message}` })
    } finally {
      setBusy(false)
    }
  }

  function pesanLagi() {
    setForm({ ...FORM_AWAL, customer_name: profile?.full_name ?? '' })
    setFile(null)
    setPesan(null)
    setTerkirim(false)
  }

  if (terkirim) {
    return (
      <div className="container section">
        <div className="notice notice-success">
          <h2>Pesanan terkirim</h2>
          <p>Kami akan memproses pesanan Anda. Pantau statusnya di halaman Pesanan saya.</p>
          <div className="hero-actions">
            <Link to="/pesanan-saya" className="btn btn-primary">Lihat pesanan saya</Link>
            <button className="btn btn-outline" onClick={pesanLagi}>Buat pesanan lain</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container section">
      <div className="page-head">
        <h1>Pesan cetak</h1>
        <p>Isi data pesanan dan unggah file yang akan dicetak.</p>
      </div>

      <div className="order-grid">
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="customer_name">Nama</label>
            <input id="customer_name" name="customer_name" value={form.customer_name} onChange={onChange} required />
          </div>

          <div className="field">
            <label htmlFor="customer_phone">Nomor WhatsApp</label>
            <input id="customer_phone" name="customer_phone" type="tel" inputMode="tel" placeholder="08xxxxxxxxxx" value={form.customer_phone} onChange={onChange} required />
          </div>

          <div className="field">
            <label htmlFor="service_id">Layanan</label>
            <select id="service_id" name="service_id" value={form.service_id} onChange={onChange} required disabled={loading}>
              <option value="">{loading ? 'Memuat layanan...' : 'Pilih layanan'}</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({rupiah(s.price)} / {s.unit})</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="quantity">Jumlah{layanan ? ` (${layanan.unit})` : ''}</label>
            <input id="quantity" name="quantity" type="number" min="1" value={form.quantity} onChange={onChange} required />
          </div>

          <div className="field">
            <label htmlFor="file">File yang dicetak</label>
            <input id="file" type="file" accept={TIPE_FILE} onChange={onFile} />
            <small>PDF, Word, Excel, PowerPoint, atau gambar. Maksimal {MAKS_MB} MB.</small>
          </div>

          <div className="field">
            <label htmlFor="notes">Catatan (opsional)</label>
            <textarea id="notes" name="notes" placeholder="Contoh: bolak-balik, warna, jilid spiral" value={form.notes} onChange={onChange} />
          </div>

          {pesan && <p className={`notice notice-${pesan.tipe}`} role="alert">{pesan.teks}</p>}

          <div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Mengirim...' : 'Kirim pesanan'}
            </button>
          </div>
        </form>

        <aside className="summary">
          <h2>Ringkasan</h2>
          <div className="price-row">
            <span>Layanan</span><span className="leader" aria-hidden="true" />
            <span className="harga">{layanan ? layanan.name : '-'}</span>
          </div>
          <div className="price-row">
            <span>Harga satuan</span><span className="leader" aria-hidden="true" />
            <span className="harga">{layanan ? rupiah(layanan.price) : '-'}</span>
          </div>
          <div className="price-row">
            <span>Jumlah</span><span className="leader" aria-hidden="true" />
            <span className="harga">{jumlah}</span>
          </div>
          <div className="price-row total">
            <span>Total</span><span className="leader" aria-hidden="true" />
            <span className="harga">{rupiah(total)}</span>
          </div>
          <p className="sheet-note">Total berupa perkiraan. Biaya akhir dikonfirmasi oleh toko.</p>
        </aside>
      </div>
    </div>
  )
}