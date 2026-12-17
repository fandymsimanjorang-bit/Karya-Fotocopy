// Penanganan HTTP error terpusat untuk Karya-Fotocopy.
//
// Modul ini berisi logika murni (Node http) sehingga bisa dipakai oleh:
//   1. Plugin Vite  -> server pengembangan (vite dev)
//   2. Fungsi Vercel -> api/[...slug].js di produksi
//
// Prinsip: aplikasi ini adalah SPA React tanpa backend sendiri (datanya di
// Supabase), jadi kode status HTTP yang "nyata" harus dikembalikan oleh
// lapisan server. Semua respons error memakai struktur JSON yang sama:
//   { error: { status, code, pesan, timestamp } }

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const DIR_PROYEK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Rute SPA yang valid (harus dilayani index.html dengan status 200)
export const RUTE_SPA = [
  '/',
  '/layanan',
  '/kontak',
  '/login',
  '/daftar',
  '/pesan',
  '/pesanan-saya',
  '/admin',
  '/admin/layanan',
  '/admin/pesanan',
]

// Kode status yang punya halaman error kustom di aplikasi
export const KODE_HALAMAN = [
  400, 401, 403, 404, 405, 408, 409, 413, 415, 422, 429, 500, 502, 503, 504, 505,
]

const JUDUL_STATUS = {
  400: 'Bad Request',
  401: 'Unauthorized',
  402: 'Payment Required',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  406: 'Not Acceptable',
  407: 'Proxy Authentication Required',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  411: 'Length Required',
  412: 'Precondition Failed',
  413: 'Content Too Large',
  414: 'URI Too Long',
  415: 'Unsupported Media Type',
  416: 'Range Not Satisfiable',
  417: 'Expectation Failed',
  418: "I'm a teapot",
  421: 'Misdirected Request',
  422: 'Unprocessable Content',
  423: 'Locked',
  424: 'Failed Dependency',
  425: 'Too Early',
  426: 'Upgrade Required',
  428: 'Precondition Required',
  429: 'Too Many Requests',
  431: 'Request Header Fields Too Large',
  451: 'Unavailable For Legal Reasons',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
  505: 'HTTP Version Not Supported',
  506: 'Variant Also Negotiates',
  507: 'Insufficient Storage',
  508: 'Loop Detected',
  510: 'Not Extended',
  511: 'Network Authentication Required',
}

// ---------------------------------------------------------------- utilitas

function mauJSON(req) {
  const terima = String(req.headers.accept || '')
  return terima.includes('application/json') || !terima.includes('text/html')
}

function setHeaderDasar(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
}

function kirimJSON(res, status, objek, headerTambahan = {}) {
  setHeaderDasar(res)
  Object.entries(headerTambahan).forEach(([k, v]) => res.setHeader(k, v))
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(objek, null, 2))
}

function responsErrorJSON(res, status, pesan, code, headerTambahan = {}) {
  kirimJSON(
    res,
    status,
    {
      error: {
        status,
        code: code || `E${status}`,
        pesan,
        timestamp: new Date().toISOString(),
      },
    },
    headerTambahan
  )
}

function bacaIndexHTML() {
  try {
    return readFileSync(path.join(DIR_PROYEK, 'index.html'), 'utf8')
  } catch {
    // Cadangan bila index.html tidak tersedia di lingkungan serverless
    return '<!doctype html><html lang="id"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>Karya-Fotocopy</title></head><body><div id="root"></div></body></html>'
  }
}

// Kirim halaman aplikasi (React menampilkan halaman error yang sesuai)
// dengan status HTTP yang benar.
//   sajiHTML: opsional, fungsi async (status) => html untuk lingkungan Vite
//             yang perlu menyuntik skrip pengembangan (@vite/client).
function kirimHalamanStatus(res, status, sajiHTML, headerTambahan = {}) {
  const kirim = (isi) => {
    setHeaderDasar(res)
    Object.entries(headerTambahan).forEach(([k, v]) => res.setHeader(k, v))
    res.statusCode = status
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(isi)
  }
  if (typeof sajiHTML === 'function') {
    Promise.resolve()
      .then(() => sajiHTML(status))
      .then(kirim)
      .catch(() => kirim(bacaIndexHTML()))
  } else {
    kirim(bacaIndexHTML())
  }
}

// ------------------------------------------------------------ rate limiter
// Batas laju sederhana per IP untuk endpoint demonstrasi /api/tes/*.
// 30 permintaan per menit; melebihi batas -> 429 + Retry-After.

const JENDELA_MS = 60_000
const BATAS_PER_MENIT = 30
const catatan = new Map() // ip -> [timestamp]

function cekRateLimit(ip) {
  const sekarang = Date.now()
  const daftar = (catatan.get(ip) || []).filter((t) => sekarang - t < JENDELA_MS)
  daftar.push(sekarang)
  catatan.set(ip, daftar)

  if (catatan.size > 5000) catatan.clear() // jaga memori

  if (daftar.length > BATAS_PER_MENIT) {
    const tertua = daftar[0]
    const retryAfter = Math.max(1, Math.ceil((JENDELA_MS - (sekarang - tertua)) / 1000))
    return retryAfter
  }
  return null
}

// ------------------------------------------------------------ API demonstrasi
// Endpoint /api/tes/* dipakai untuk menguji kode status HTTP secara nyata
// (validasi, otorisasi, rate limit, gagal server). TIDAK menyimpan data apa pun.

const BATAS_BODY = 1024 * 1024 // 1 MB

function bacaBody(req, cb) {
  const potongan = []
  let ukuran = 0
  let kebesaran = false
  let selesai = false

  const beres = (hasil, isi) => {
    if (selesai) return
    selesai = true
    cb(hasil, isi)
  }

  req.on('data', (c) => {
    ukuran += c.length
    if (ukuran > BATAS_BODY) {
      // Lewati batas: buang sisa body (tetap dibaca sampai selesai supaya
      // koneksi keep-alive tidak terkontaminasi), lalu jawab 413.
      kebesaran = true
      potongan.length = 0
      return
    }
    if (!kebesaran) potongan.push(c)
  })
  req.on('end', () => {
    if (kebesaran) return beres({ kebesaran: true })
    beres(null, Buffer.concat(potongan).toString('utf8'))
  })
  req.on('error', () => beres({ gagal: true }))
}

function tanganiApiTes(req, res, sisaJalur) {
  const metode = req.method || 'GET'
  // Endpoint pesanan demonstrasi hanya menerima POST/PUT, sisanya GET/HEAD
  const izin = sisaJalur === 'pesanan' ? ['POST', 'PUT'] : ['GET', 'HEAD']

  // 405: metode tidak diizinkan pada endpoint demonstrasi
  if (!izin.includes(metode)) {
    return responsErrorJSON(
      res,
      405,
      `Metode ${metode} tidak diizinkan. Gunakan ${izin.join(' atau ')}.`,
      'E405',
      { Allow: izin.join(', ') }
    )
  }

  // Rate limit per IP
  const ip = req.socket?.remoteAddress || 'unknown'
  const retryAfter = cekRateLimit(ip)
  if (retryAfter !== null) {
    return responsErrorJSON(
      res,
      429,
      'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.',
      'E429',
      { 'Retry-After': String(retryAfter) }
    )
  }

  if (sisaJalur === 'sehat') {
    return kirimJSON(res, 200, {
      status: 'ok',
      pesan: 'Endpoint demonstrasi berjalan normal.',
      timestamp: new Date().toISOString(),
    })
  }

  if (sisaJalur === 'gagal') {
    // Pengecualian terkendali untuk menguji penanganan 500
    return responsErrorJSON(
      res,
      500,
      'Terjadi kesalahan internal pada server.',
      'E500'
    )
  }

  if (sisaJalur === 'tidak-tersedia') {
    return responsErrorJSON(
      res,
      503,
      'Layanan sedang tidak tersedia. Coba lagi beberapa saat lagi.',
      'E503',
      { 'Retry-After': '30' }
    )
  }

  if (sisaJalur === 'admin') {
    // 401 tanpa token, 403 dengan token tetapi bukan admin
    const auth = req.headers.authorization
    if (!auth) {
      return responsErrorJSON(res, 401, 'Sertakan token autentikasi.', 'E401', {
        'WWW-Authenticate': 'Bearer',
      })
    }
    if (req.headers['x-role'] !== 'admin') {
      return responsErrorJSON(res, 403, 'Hanya admin yang boleh mengakses.', 'E403')
    }
    return kirimJSON(res, 200, { status: 'ok', pesan: 'Akses admin diterima.' })
  }

  if (sisaJalur === 'pesanan' && (metode === 'POST' || metode === 'PUT')) {
    const tipe = String(req.headers['content-type'] || '')
    if (!tipe.includes('application/json')) {
      return responsErrorJSON(
        res,
        415,
        'Content-Type harus application/json.',
        'E415',
        { Accept: 'application/json' }
      )
    }

    return bacaBody(req, (gagal, isi) => {
      if (gagal?.kebesaran) {
        return responsErrorJSON(
          res,
          413,
          'Ukuran body melebihi batas 1 MB.',
          'E413'
        )
      }
      if (gagal) {
        return responsErrorJSON(res, 400, 'Body gagal dibaca.', 'E400')
      }

      let data
      try {
        data = JSON.parse(isi || '{}')
      } catch {
        // 400: JSON tidak valid
        return responsErrorJSON(res, 400, 'Body bukan JSON yang valid.', 'E400')
      }

      // 422: validasi field
      const wajib = ['customer_name', 'service_id', 'quantity']
      const kosong = wajib.filter(
        (k) => data[k] === undefined || data[k] === null || data[k] === ''
      )
      if (kosong.length > 0) {
        return responsErrorJSON(
          res,
          422,
          `Isian wajib belum diisi: ${kosong.join(', ')}.`,
          'E422',
          { Field: kosong.join(',') }
        )
      }
      if (Number(data.quantity) < 1) {
        return responsErrorJSON(
          res,
          422,
          'Jumlah pesanan minimal 1.',
          'E422',
          { Field: 'quantity' }
        )
      }

      // 409: bentrok data (contoh: kode pesanan duplikat)
      if (data.kode_pesanan === 'DUPLIKAT') {
        return responsErrorJSON(
          res,
          409,
          'Pesanan dengan kode tersebut sudah terdaftar.',
          'E409'
        )
      }

      return kirimJSON(res, 200, {
        status: 'ok',
        pesan: 'Validasi berhasil (endpoint demonstrasi, data tidak disimpan).',
        diterima: data,
      })
    })
  }

  // 404: endpoint API tidak dikenal
  return responsErrorJSON(
    res,
    404,
    `Endpoint /api/${sisaJalur} tidak ditemukan.`,
    'E404'
  )
}

// ------------------------------------------------------------ handler utama

function normalisasiJalur(url) {
  const tanpaQuery = String(url || '/').split('?')[0].split('#')[0]
  try {
    return decodeURIComponent(tanpaQuery)
  } catch {
    return tanpaQuery
  }
}

function adaEkstensi(jalur) {
  const segmen = jalur.split('/').pop() || ''
  return segmen.includes('.')
}

/**
 * Handler utama. Mengembalikan true bila permintaan sudah ditangani,
 * false bila harus diteruskan ke middleware berikutnya (aset, dsb.).
 */
export function tanganiErrorHTTP(req, res, sajiHTML) {
  const jalur = normalisasiJalur(req.url)
  const metode = req.method || 'GET'
  const metodeIzin = metode === 'GET' || metode === 'HEAD'

  // --- Endpoint API demonstrasi ---
  if (jalur === '/api' || jalur.startsWith('/api/')) {
    const sisa = jalur.slice('/api/'.length).replace(/\/+$/, '')
    if (sisa.startsWith('tes/')) {
      tanganiApiTes(req, res, sisa.slice(4))
      return true
    }
    if (!metodeIzin) {
      responsErrorJSON(res, 405, `Metode ${metode} tidak diizinkan.`, 'E405', {
        Allow: 'GET, HEAD',
      })
      return true
    }
    responsErrorJSON(res, 404, `Endpoint ${jalur} tidak ditemukan.`, 'E404')
    return true
  }

  // --- Halaman status eksplisit: /404, /500, dll. ---
  const cocokStatus = jalur.match(/^\/(4\d\d|5\d\d)$/)
  if (cocokStatus) {
    const kode = Number(cocokStatus[1])
    if (!KODE_HALAMAN.includes(kode)) {
      // Kode yang tidak punya halaman kustom: tetap kembalikan status aslinya
      // lewat halaman aplikasi agar React menampilkan halaman generik.
      if (mauJSON(req)) {
        responsErrorJSON(
          res,
          kode,
          JUDUL_STATUS[kode] || 'Terjadi kesalahan.',
          `E${kode}`
        )
      } else {
        kirimHalamanStatus(res, kode, sajiHTML)
      }
      return true
    }
    if (!metodeIzin) {
      responsErrorJSON(res, 405, `Metode ${metode} tidak diizinkan.`, 'E405', {
        Allow: 'GET, HEAD',
      })
      return true
    }
    if (mauJSON(req)) {
      responsErrorJSON(res, kode, JUDUL_STATUS[kode], `E${kode}`)
    } else {
      kirimHalamanStatus(res, kode, sajiHTML)
    }
    return true
  }

  // --- Rute /error/:kode (referensi kode, status 200) ---
  if (jalur.startsWith('/error/')) {
    if (!metodeIzin) {
      responsErrorJSON(res, 405, `Metode ${metode} tidak diizinkan.`, 'E405', {
        Allow: 'GET, HEAD',
      })
      return true
    }
    return false // biarkan Vite/React yang melayani
  }

  // --- Rute SPA yang valid ---
  const bersih = jalur.length > 1 ? jalur.replace(/\/+$/, '') : jalur
  if (RUTE_SPA.includes(bersih)) {
    if (!metodeIzin) {
      // 405: halaman hanya menerima GET/HEAD
      if (mauJSON(req)) {
        responsErrorJSON(
          res,
          405,
          `Halaman ${bersih} hanya menerima GET.`,
          'E405',
          { Allow: 'GET, HEAD' }
        )
      } else {
        kirimHalamanStatus(res, 405, sajiHTML, { Allow: 'GET, HEAD' })
      }
      return true
    }
    return false // 200 oleh server Vite
  }

  // --- Aset & permintaan internal Vite: biarkan ---
  if (
    adaEkstensi(jalur) ||
    jalur.startsWith('/@') ||
    jalur.startsWith('/node_modules') ||
    jalur.startsWith('/__') ||
    jalur === '/favicon.ico'
  ) {
    return false
  }

  // --- Jalur tidak dikenal -> 404 nyata ---
  if (mauJSON(req)) {
    responsErrorJSON(res, 404, `Halaman ${jalur} tidak ditemukan.`, 'E404')
  } else {
    kirimHalamanStatus(res, 404, sajiHTML)
  }
  return true
}

/** Bentuk plugin Vite: pasang sebagai middleware paling awal. */
export function pluginErrorVite() {
  return {
    name: 'karya-error-http',
    configureServer(server) {
      server.middlewares.use(pasangMiddleware(server))
    },
    configurePreviewServer(server) {
      server.middlewares.use(pasangMiddleware(server))
    },
  }
}

// Sambungkan handler error ke server Vite (dev & preview). Halaman error
// disajikan lewat transformIndexHtml agar skrip pengembangan (@vite/client
// dan preamble React) tetap disuntik seperti halaman normal.
function pasangMiddleware(server) {
  return (req, res, next) => {
    const sajiHTML =
      typeof server.transformIndexHtml === 'function'
        ? () => server.transformIndexHtml(req.url || '/', bacaIndexHTML())
        : undefined
    try {
      if (tanganiErrorHTTP(req, res, sajiHTML)) return
    } catch (err) {
      console.error('[error-handler] gagal:', err)
    }
    next()
  }
}
