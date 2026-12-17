// Penanganan error terpusat di sisi klien.
//
// - ApiError          : error berbasis kode status HTTP yang aman ditampilkan.
// - responsError()    : struktur JSON konsisten untuk respons error.
// - dariSupabase()    : memetakan error Supabase (auth, database, storage,
//                       jaringan) ke kode status HTTP yang tepat.

export class ApiError extends Error {
  constructor(status, pesan, { code, sumber } = {}) {
    super(pesan)
    this.name = 'ApiError'
    this.status = status
    this.code = code ?? `E${status}`
    this.sumber = sumber ?? 'aplikasi'
  }

  get isKlien() {
    return this.status >= 400 && this.status < 500
  }

  get isServer() {
    return this.status >= 500
  }

  // Struktur JSON konsisten untuk respons API
  toResponse() {
    return responsError(this.status, this.pesan, this.code)
  }
}

// Struktur standar: { error: { status, code, pesan, timestamp } }
export function responsError(status, pesan, code) {
  return {
    error: {
      status,
      code: code ?? `E${status}`,
      pesan,
      timestamp: new Date().toISOString(),
    },
  }
}

// Pesan generik yang aman (tanpa detail internal) untuk tiap kelas error
const PESAN_UMUM = {
  400: 'Permintaan tidak valid. Periksa kembali data yang Anda kirim.',
  401: 'Anda belum masuk ke akun. Silakan masuk terlebih dahulu.',
  403: 'Anda tidak punya izin untuk melakukan aksi ini.',
  404: 'Data yang diminta tidak ditemukan.',
  405: 'Metode permintaan tidak diizinkan.',
  409: 'Data bentrok dengan data yang sudah ada.',
  413: 'Ukuran file terlalu besar.',
  415: 'Jenis file atau format data tidak didukung.',
  422: 'Data yang dikirim gagal validasi. Periksa isian form Anda.',
  429: 'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.',
  500: 'Terjadi kesalahan di server. Silakan coba lagi nanti.',
  502: 'Layanan sedang bermasalah. Silakan coba lagi nanti.',
  503: 'Layanan sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.',
  504: 'Waktu tunggu layanan habis. Silakan coba lagi nanti.',
}

export function pesanUmum(status) {
  return PESAN_UMUM[status] || 'Terjadi kesalahan. Silakan coba lagi.'
}

// Pola error Supabase -> kode status HTTP
const POLA_SUPABASE = [
  // --- Auth ---
  { tes: (e) => e.status === 401 || e.code === 'PGRST301', status: 401 },
  { tes: (e) => e.code === 'invalid_credentials', status: 401 },
  { tes: (e) => e.code === 'session_not_found', status: 401 },
  { tes: (e) => e.code === 'refresh_token_not_found', status: 401 },
  { tes: (e) => e.code === 'user_not_found', status: 401 },
  // --- Otorisasi (RLS) ---
  { tes: (e) => e.code === '42501', status: 403 }, // row level security
  { tes: (e) => e.code === 'insufficient_privilege', status: 403 },
  // --- Validasi database -> 422 ---
  { tes: (e) => e.code === '23505', status: 409 }, // unique violation
  { tes: (e) => e.code === '23503', status: 409 }, // foreign key violation
  { tes: (e) => e.code === '23502', status: 422 }, // not null violation
  { tes: (e) => e.code === '23514', status: 422 }, // check violation
  { tes: (e) => e.code === '22P02', status: 422 }, // invalid text representation
  { tes: (e) => e.code === '22001', status: 422 }, // string too long
  // --- Permintaan rusak ---
  { tes: (e) => e.code === 'PGRST202', status: 400 },
  { tes: (e) => e.code === 'PGRST100', status: 400 },
  { tes: (e) => e.status === 400, status: 400 },
  { tes: (e) => e.status === 415, status: 415 },
  { tes: (e) => e.status === 413, status: 413 },
  // --- Jaringan / layanan luar mati ---
  {
    tes: (e) =>
      e.message === 'Failed to fetch' ||
      e.message === 'NetworkError when attempting to fetch resource.' ||
      e.name === 'TypeError',
    status: 503,
  },
]

/**
 * Petakan error mentah (Supabase / jaringan / tak dikenal) menjadi ApiError
 * dengan kode status HTTP yang tepat dan pesan yang aman untuk pengguna.
 */
export function dariSupabase(error, pesanKustom) {
  if (error instanceof ApiError) return error

  const pola = POLA_SUPABASE.find((p) => {
    try {
      return p.tes(error ?? {})
    } catch {
      return false
    }
  })

  const status = pola?.status ?? 500
  const pesan =
    pesanKustom ||
    (status >= 500 ? pesanUmum(status) : error?.message || pesanUmum(status))

  return new ApiError(status, pesan, {
    code: error?.code || `E${status}`,
    sumber: 'supabase',
  })
}

// ---- Validasi form sisi klien (memakai kode status yang sama dengan server) ----

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HP_RE = /^(\+62|62|0)8[1-9][0-9]{6,11}$/

export function validasiEmail(email) {
  if (!email?.trim()) return new ApiError(400, 'Email wajib diisi.', { code: 'E400' })
  if (!EMAIL_RE.test(email.trim()))
    return new ApiError(400, 'Format email tidak valid. Contoh: nama@domain.com.', {
      code: 'E400',
    })
  return null
}

export function validasiPassword(password) {
  if (!password) return new ApiError(400, 'Password wajib diisi.', { code: 'E400' })
  if (password.length < 6)
    return new ApiError(422, 'Password minimal 6 karakter.', { code: 'E422' })
  return null
}

export function validasiTelepon(nomor) {
  if (!nomor?.trim())
    return new ApiError(422, 'Nomor WhatsApp wajib diisi.', { code: 'E422' })
  if (!HP_RE.test(nomor.trim()))
    return new ApiError(422, 'Format nomor WhatsApp tidak valid. Contoh: 081234567890.', {
      code: 'E422',
    })
  return null
}
