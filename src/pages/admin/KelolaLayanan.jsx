import { useEffect, useState } from 'react'
import { getAllServices, upsertService, deleteService } from '../../services/servicesApi'
import Button from '../../components/ui/Button'
import Loading from '../../components/ui/Loading'
import { rupiah } from '../../utils/format'

const KOSONG = { name: '', description: '', price: '', unit: 'lembar', is_active: true }

export default function KelolaLayanan() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(KOSONG)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  async function muat() {
    try {
      setItems(await getAllServices())
    } catch (e) {
      setMsg('Gagal memuat (kode ' + (e.status ?? 500) + '): ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  function onChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function simpan(e) {
    e.preventDefault()
    try {
      await upsertService({ ...form, price: Number(form.price) })
      setForm(KOSONG)
      setMsg('Tersimpan.')
      muat()
    } catch (err) {
      setMsg('Gagal menyimpan: ' + err.message)
    }
  }

  async function hapus(id) {
    if (!confirm('Hapus layanan ini?')) return
    try {
      await deleteService(id)
      muat()
    } catch {
      setMsg('Layanan sudah dipakai pesanan, tidak bisa dihapus. Nonaktifkan saja lewat tombol Edit.')
    }
  }

  if (loading) return <Loading />

  return (
    <section className="container section">
      <h1>Kelola Layanan</h1>

      <form className="form-box" onSubmit={simpan}>
        <h3>{form.id ? 'Edit Layanan' : 'Tambah Layanan'}</h3>
        <input name="name" placeholder="Nama layanan" value={form.name} onChange={onChange} required />
        <textarea name="description" placeholder="Deskripsi" value={form.description ?? ''} onChange={onChange} />
        <input name="price" type="number" min="0" placeholder="Harga" value={form.price} onChange={onChange} required />
        <input name="unit" placeholder="Satuan (lembar, buku, dll.)" value={form.unit} onChange={onChange} required />
        <label className="checkbox">
          <input name="is_active" type="checkbox" checked={form.is_active} onChange={onChange} /> Aktif (tampil di website)
        </label>
        <div className="hero-actions">
          <Button type="submit">Simpan</Button>
          {form.id && <Button type="button" variant="outline" onClick={() => setForm(KOSONG)}>Batal</Button>}
        </div>
        {msg && <p className="info">{msg}</p>}
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Nama</th><th>Harga</th><th>Satuan</th><th>Status</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{rupiah(s.price)}</td>
                <td>{s.unit}</td>
                <td>{s.is_active ? 'Aktif' : 'Nonaktif'}</td>
                <td className="aksi">
                  <Button variant="outline" onClick={() => { setForm(s); window.scrollTo(0, 0) }}>Edit</Button>
                  <Button variant="danger" onClick={() => hapus(s.id)}>Hapus</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}