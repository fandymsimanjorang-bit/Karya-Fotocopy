// Uji otomatis penanganan HTTP error untuk Karya-Fotocopy.
//
// Jalankan server pengembangan terlebih dahulu:
//   npm run dev
// lalu:
//   node server/uji-error.mjs [baseURL]
//
// Default baseURL: http://127.0.0.1:5173

import http from 'node:http'

const BASE = process.argv[2] || 'http://127.0.0.1:5173'
const url = new URL(BASE)

const hasil = []

function kirim({ method = 'GET', path = '/', headers = {}, body = null }) {
  return new Promise((resolve) => {
    let terkirim = false
    const selesai = (r) => {
      if (terkirim) return
      terkirim = true
      resolve(r)
    }
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port || 80,
        method,
        path,
        headers: { Accept: 'text/html,application/xhtml+xml', ...headers },
      },
      (res) => {
        const potongan = []
        res.on('data', (c) => potongan.push(c))
        res.on('end', () =>
          selesai({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(potongan).toString('utf8'),
          })
        )
        res.on('error', () => selesai({ status: 0, headers: {}, body: '' }))
      }
    )
    req.on('error', () => selesai({ status: 0, headers: {}, body: '' }))
    req.setTimeout(15000, () => req.destroy(new Error('timeout')))
    if (body) req.write(body)
    req.end()
  })
}

function catat(nama, harapan, aktual, keterangan = '') {
  const lulus = Array.isArray(harapan)
    ? harapan.includes(aktual)
    : aktual === harapan
  hasil.push({ nama, harapan, aktual, lulus, keterangan })
  const tanda = lulus ? 'LULUS' : 'GAGAL'
  console.log(
    `[${tanda}] ${nama} | harap=${harapan} aktual=${aktual}${
      keterangan ? ' | ' + keterangan : ''
    }`
  )
}

async function tungguServer(coba = 20) {
  for (let i = 0; i < coba; i++) {
    const r = await kirim({ path: '/' })
    if (r.status === 200) return true
    await new Promise((t) => setTimeout(t, 500))
  }
  return false
}

async function main() {
  console.log(`Server: ${BASE}\n`)
  if (!(await tungguServer())) {
    console.error('Server tidak merespons. Jalankan "npm run dev" terlebih dahulu.')
    process.exit(1)
  }

  // ---------- A. Rute & metode ----------
  catat('GET / (beranda)', 200, (await kirim({ path: '/' })).status)
  catat('GET /layanan', 200, (await kirim({ path: '/layanan' })).status)
  catat('GET /kontak', 200, (await kirim({ path: '/kontak' })).status)
  catat('GET /login', 200, (await kirim({ path: '/login' })).status)
  catat('GET /daftar', 200, (await kirim({ path: '/daftar' })).status)
  catat('HEAD /', 200, (await kirim({ method: 'HEAD', path: '/' })).status)

  const tidakAda = await kirim({ path: '/halaman-yang-tidak-ada' })
  catat('GET /halaman-yang-tidak-ada -> 404', 404, tidakAda.status)
  catat(
    '  ... badannya index.html (SPA)',
    true,
    tidakAda.body.includes('<div id="root">')
  )

  const postRoot = await kirim({ method: 'POST', path: '/' })
  catat('POST / -> 405', 405, postRoot.status)
  catat('  ... header Allow', 'GET, HEAD', postRoot.headers.allow)

  const post404 = await kirim({ method: 'POST', path: '/404' })
  catat('POST /404 -> 405', 405, post404.status)

  // ---------- B. Halaman status eksplisit ----------
  for (const kode of [400, 401, 403, 404, 405, 408, 409, 413, 415, 422, 429, 500, 502, 503, 504, 505]) {
    const r = await kirim({ path: `/${kode}` })
    catat(`GET /${kode}`, kode, r.status, r.body.includes('<div id="root">') ? 'HTML aplikasi' : 'bukan HTML aplikasi')
  }

  // Negosiasi konten: Accept JSON -> body JSON
  const json404 = await kirim({
    path: '/404',
    headers: { Accept: 'application/json' },
  })
  catat('GET /404 (Accept: JSON) -> JSON error', true, json404.body.includes('"status": 404'))
  catat('  ... Content-Type JSON', 'application/json; charset=utf-8', json404.headers['content-type'])

  // ---------- C. API demonstrasi ----------
  const sehat = await kirim({ path: '/api/tes/sehat' })
  catat('GET /api/tes/sehat -> 200', 200, sehat.status)

  const adminTanpaToken = await kirim({ path: '/api/tes/admin' })
  catat('GET /api/tes/admin tanpa token -> 401', 401, adminTanpaToken.status)
  catat('  ... WWW-Authenticate', 'Bearer', adminTanpaToken.headers['www-authenticate'])

  const adminBukan = await kirim({
    path: '/api/tes/admin',
    headers: { Authorization: 'Bearer uji', 'X-Role': 'pelanggan' },
  })
  catat('GET /api/tes/admin bukan admin -> 403', 403, adminBukan.status)

  const adminOk = await kirim({
    path: '/api/tes/admin',
    headers: { Authorization: 'Bearer uji', 'X-Role': 'admin' },
  })
  catat('GET /api/tes/admin admin -> 200', 200, adminOk.status)

  const metodeSalah = await kirim({ method: 'DELETE', path: '/api/tes/sehat' })
  catat('DELETE /api/tes/sehat -> 405', 405, metodeSalah.status)

  const postSehat = await kirim({
    method: 'POST',
    path: '/api/tes/sehat',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  catat('POST /api/tes/sehat -> 405', 405, postSehat.status)

  const tipeSalah = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: { 'Content-Type': 'text/plain' },
    body: 'nama=budi',
  })
  catat('POST /api/tes/pesanan (Content-Type text/plain) -> 415', 415, tipeSalah.status)

  const jsonRusak = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: { 'Content-Type': 'application/json' },
    body: '{tidak-valid',
  })
  catat('POST /api/tes/pesanan (JSON rusak) -> 400', 400, jsonRusak.status)

  const kosong = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  catat('POST /api/tes/pesanan (field kosong) -> 422', 422, kosong.status)

  const jumlahSalah = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer_name: 'Budi', service_id: 1, quantity: 0 }),
  })
  catat('POST /api/tes/pesanan (quantity 0) -> 422', 422, jumlahSalah.status)

  const duplikat = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: 'Budi',
      service_id: 1,
      quantity: 2,
      kode_pesanan: 'DUPLIKAT',
    }),
  })
  catat('POST /api/tes/pesanan (kode duplikat) -> 409', 409, duplikat.status)

  const valid = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer_name: 'Budi', service_id: 1, quantity: 2 }),
  })
  catat('POST /api/tes/pesanan (valid) -> 200', 200, valid.status)

  const badan2mb = JSON.stringify({ customer_name: 'x'.repeat(2 * 1024 * 1024) })
  const kebesaran = await kirim({
    method: 'POST',
    path: '/api/tes/pesanan',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': String(Buffer.byteLength(badan2mb)),
    },
    body: badan2mb,
  })
  catat('POST /api/tes/pesanan (body 2 MB) -> 413', 413, kebesaran.status)

  const gagal = await kirim({ path: '/api/tes/gagal' })
  catat('GET /api/tes/gagal -> 500', 500, gagal.status)

  const tidakTersedia = await kirim({ path: '/api/tes/tidak-tersedia' })
  catat('GET /api/tes/tidak-tersedia -> 503', 503, tidakTersedia.status)
  catat('  ... header Retry-After', '30', tidakTersedia.headers['retry-after'])

  const apiAneh = await kirim({ path: '/api/tidak-ada' })
  catat('GET /api/tidak-ada -> 404 JSON', 404, apiAneh.status)

  // Struktur JSON error konsisten
  let struktur = false
  try {
    const e = JSON.parse(apiAneh.body).error
    struktur = !!e && e.status === 404 && typeof e.code === 'string' && !!e.pesan && !!e.timestamp
  } catch {
    struktur = false
  }
  catat('  ... struktur { error: { status, code, pesan, timestamp } }', true, struktur)

  // ---------- D. Rate limit 429 (DIJALANKAN TERAKHIR) ----------
  let kena429 = false
  let retryAfter = null
  for (let i = 0; i < 60 && !kena429; i++) {
    const r = await kirim({ path: '/api/tes/sehat' })
    if (r.status === 429) {
      kena429 = true
      retryAfter = r.headers['retry-after']
    }
  }
  catat('60x GET /api/tes/sehat -> 429 (rate limit)', 429, kena429 ? 429 : 200, kena429 ? `Retry-After=${retryAfter}` : 'tidak kena 429')

  // ---------- Ringkasan ----------
  const lulus = hasil.filter((h) => h.lulus).length
  const gagalTotal = hasil.length - lulus
  console.log(`\nRingkasan: ${lulus}/${hasil.length} lulus, ${gagalTotal} gagal.`)
  if (gagalTotal > 0) {
    console.log('\nYang gagal:')
    hasil.filter((h) => !h.lulus).forEach((h) => console.log(` - ${h.nama} (harap ${h.harapan}, aktual ${h.aktual})`))
  }
  process.exit(gagalTotal > 0 ? 1 : 0)
}

main()
