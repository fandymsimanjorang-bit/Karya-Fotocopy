# Dokumentasi Penanganan Kode Status HTTP — Karya-Fotocopy

> Tugas kelompok: implementasi penanganan kode error HTTP (4xx & 5xx) pada
> aplikasi web Karya-Fotocopy.

---

## 1. Gambaran Proyek

**Karya-Fotocopy** adalah aplikasi web pemesanan jasa fotocopy/print/jilid:

| Aspek | Teknologi |
|---|---|
| Frontend | React 19 + Vite 8 (Single Page Application) |
| Routing | react-router-dom v7 (client-side) |
| Backend / database | Supabase (auth, database, storage) — layanan pihak ketiga |
| Deployment | Vercel (`vercel.json`) |
| Gaya visual | Variabel CSS `variables.css`, font Archivo + Public Sans, warna cyan `#0a7ea4` |

Karena aplikasi ini SPA tanpa server aplikasi sendiri, **kode status HTTP yang
"nyata" harus dikembalikan oleh lapisan server**. Untuk itu ditambahkan
lapisan penanganan error terpusat yang dipakai bersama oleh:

1. **Plugin Vite** — server pengembangan (`npm run dev`).
2. **Fungsi Vercel** `api/[...slug].js` — produksi di Vercel.

Sementara itu, di dalam aplikasi React dibuat **registri kode status pusat**,
**komponen halaman error kustom**, **ErrorBoundary**, dan **pemetaan error
Supabase → kode status HTTP**.

---

## 2. Penjelasan Kode Status HTTP

Kode status HTTP adalah angka 3 digit pada baris respons server:

- **1xx** — informasi (100 Continue, dst.)
- **2xx** — sukses (200 OK, 201 Created, 204 No Content)
- **3xx** — pengalihan (301 Moved Permanently, 302 Found, 304 Not Modified)
- **4xx** — **kesalahan klien**: permintaan salah, tidak sah, atau tidak dikenali
- **5xx** — **kesalahan server**: server gagal memproses permintaan yang valid

Tugas ini berfokus pada **4xx** dan **5xx**.

---

## 3. Klasifikasi 4xx — Kesalahan Klien

4xx berarti permintaan dari klien (browser/pengguna) yang bermasalah. Contoh
umum pada aplikasi ini:

- **400** — data form/JSON tidak valid (JSON rusak, field salah).
- **401** — belum login, tapi mengakses halaman terproteksi (`/pesan`, `/pesanan-saya`).
- **403** — sudah login, tapi bukan admin, mengakses halaman admin.
- **404** — alamat tidak dikenal (rute `*` di React Router).
- **405** — metode tidak diizinkan (mis. `POST /` yang hanya menerima `GET`).
- **409** — bentrok data (pesanan dengan kode yang sama sudah ada).
- **413** — file/body terlalu besar (batas 20 MB untuk file cetak; 1 MB untuk body API demonstrasi).
- **415** — `Content-Type` bukan `application/json` pada endpoint API.
- **422** — validasi gagal (field wajib kosong, jumlah < 1, format nomor salah).
- **429** — terlalu banyak permintaan (rate limit 30 permintaan/menit).

---

## 4. Klasifikasi 5xx — Kesalahan Server

5xx berarti server/layanan di belakang aplikasi yang gagal:

- **500** — pengecualian tak terduga (ErrorBoundary React + endpoint demonstrasi `/api/tes/gagal`).
- **502** — gateway/proxy menerima respons tidak valid dari Supabase/CDN.
- **503** — layanan sedang sibuk/tidak tersedia (`Retry-After` dikirim).
- **504** — gateway timeout (Supabase/CDN tidak merespons tepat waktu).
- **505** — versi HTTP tidak didukung server web.

---

## 5. Tabel Referensi Semua Kode Status

Keterangan status:

- **D** = *Diimplementasi* — punya halaman error kustom **dan/atau** dikembalikan sebagai kode HTTP nyata.
- **T** = *Terdokumentasi* — dijelaskan di sini, tidak dikembalikan aplikasi karena tidak relevan.
- **I** = *Infrastruktur* — hanya bisa dikembalikan oleh proxy/infrastruktur (Vercel, CDN, jaringan).

### 4xx

| Kode | Nama (RFC) | Makna | Status |
|---|---|---|---|
| 400 | Bad Request | Permintaan tidak valid / JSON rusak | **D** |
| 401 | Unauthorized | Belum masuk akun | **D** |
| 402 | Payment Required | Perlu pembayaran (tidak dipakai; pembayaran di toko) | T |
| 403 | Forbidden | Tidak punya izin (bukan admin) | **D** |
| 404 | Not Found | Halaman tidak ditemukan | **D** |
| 405 | Method Not Allowed | Metode HTTP tidak diizinkan | **D** |
| 406 | Not Acceptable | Format (`Accept`) tidak bisa disajikan | T |
| 407 | Proxy Authentication Required | Autentikasi proxy korporat/kampus | I |
| 408 | Request Timeout | Permintaan terlalu lama, koneksi diputus | **D** |
| 409 | Conflict | Bentrok dengan data yang sudah ada | **D** |
| 410 | Gone | Resource sudah dihapus permanen | T |
| 411 | Length Required | Wajib menyertakan `Content-Length` | T |
| 412 | Precondition Failed | Prasyarat (`If-Match`, dst.) tidak terpenuhi | T |
| 413 | Content Too Large | Body/file melebihi batas ukuran | **D** |
| 414 | URI Too Long | URL melebihi panjang maksimum | T |
| 415 | Unsupported Media Type | `Content-Type` tidak didukung | **D** |
| 416 | Range Not Satisfiable | Rentang byte di luar ukuran file | T |
| 417 | Expectation Failed | Header `Expect` tidak terpenuhi | T |
| 418 | I'm a Teapot | Lelucon resmi RFC 2324 | T |
| 421 | Misdirected Request | Permintaan salah arah ke server yang tepat | I |
| 422 | Unprocessable Content | Format benar, isi gagal validasi | **D** |
| 423 | Locked | Resource sedang dikunci proses lain | T |
| 424 | Failed Dependency | Gagal karena permintaan sebelumnya gagal | T |
| 425 | Too Early | Permintaan sebelum negosiasi TLS selesai | I |
| 426 | Upgrade Required | Diminta upgrade protokol (HTTP/2, TLS) | I |
| 428 | Precondition Required | Wajib menyertakan prasyarat tertentu | T |
| 429 | Too Many Requests | Melebihi batas laju permintaan | **D** |
| 431 | Request Header Fields Too Large | Header terlalu besar | T |
| 451 | Unavailable For Legal Reasons | Diblokir karena alasan hukum | T |

### 5xx

| Kode | Nama (RFC) | Makna | Status |
|---|---|---|---|
| 500 | Internal Server Error | Kesalahan tak terduga di server/aplikasi | **D** |
| 501 | Not Implemented | Metode belum diimplementasikan server | T |
| 502 | Bad Gateway | Proxy menerima respons rusak dari hulu | **D** |
| 503 | Service Unavailable | Layanan sibuk / pemeliharaan | **D** |
| 504 | Gateway Timeout | Proxy tidak menerima respons hulu | **D** |
| 505 | HTTP Version Not Supported | Versi HTTP klien tidak didukung | **D** |
| 506 | Variant Also Negotiates | Konfigurasi negosiasi isi bermasalah | I |
| 507 | Insufficient Storage | Ruang penyimpanan habis (kuota Storage) | T |
| 508 | Loop Detected | Redirect loop tanpa akhir | T |
| 510 | Not Extended | Ekstensi protokol tidak diaktifkan | I |
| 511 | Network Authentication Required | Wajib autentikasi jaringan (captive portal) | I |

**Ringkasan:** 16 kode diimplementasi, 17 hanya didokumentasikan, 7 bergantung
infrastruktur. Tidak ada kode yang dikembalikan secara keliru hanya untuk
"terlihat lengkap".

---

## 6. Implementasi Penanganan Error

### 6.1 Registri pusat — `src/errors/httpStatus.js`

Seluruh 40 kode status didefinisikan dalam satu tempat: judul, penjelasan
(Bahasa Indonesia), status implementasi, dan tombol yang ditampilkan
(`beranda`, `kembali`, `coba`, `masuk`). Semua halaman error membaca dari
registri ini sehingga pesan selalu konsisten dan mudah diperbarui.

### 6.2 Komponen halaman error kustom — `src/components/common/ErrorPage.jsx`

Komponen reusable yang menampilkan:

1. Nomor kode status (huruf besar, warna cyan untuk 4xx, merah untuk 5xx).
2. Judul error.
3. Penjelasan yang mudah dipahami.
4. Ilustrasi vektor (ikon dokumen + tanda seru, mengikuti warna merek).
5. Tombol **Kembali ke Beranda**, **Kembali ke Halaman Sebelumnya**, **Coba Lagi**
   (atau **Masuk ke Akun** untuk 401) sesuai konfigurasi registri.
6. Informasi bantuan (tautan halaman Kontak).

Desain memakai CSS yang sama dengan seluruh situs (`variables.css`,
kelas `container section center`, tombol `btn btn-primary`/`btn-outline`),
sehingga navbar, footer, dan navigasi tetap utuh.

### 6.3 Rute halaman status — `src/App.jsx`

```
/400 /401 /403 /404 /405 /408 /409 /413 /415 /422 /429
/500 /502 /503 /504 /505        → StatusPage (kode dari props)
/error/:kode                    → StatusPage (kode dari URL, mis. /error/418)
*                               → NotFound (halaman 404)
```

### 6.4 ErrorBoundary — `src/components/common/ErrorBoundary.jsx`

Membungkus seluruh aplikasi. Bila komponen React gagal dirender, pengguna
melihat halaman **500** yang rapi (bukan layar kosong). Detail error hanya
ditampilkan di mode pengembangan; di produksi hanya pesan aman
(tanpa stack trace).

### 6.5 Otorisasi — `src/components/common/ProtectedRoute.jsx`

- Belum login → halaman **401** (dengan tombol *Masuk ke Akun*).
- Login tapi bukan admin mengakses `/admin/*` → halaman **403**.
- Status HTTP di browser tetap 200 (keterbatasan SPA), tetapi kode status
  dirender di halaman dan dikirim nyata oleh server untuk rute `/401` `/403`.

### 6.6 Lapisan server — `server/errorHandler.js`

Modul logika murni Node.js yang dipakai dua lingkungan:

| Lingkungan | Pemasangan |
|---|---|
| `vite dev` / `vite preview` | plugin `pluginErrorVite()` di `vite.config.js` |
| Vercel produksi | `api/[...slug].js` |

Perilaku:

| Permintaan | Respons |
|---|---|
| `GET /404`, `/500`, dst. (16 kode) | Status nyata + halaman aplikasi (HTML), atau JSON bila `Accept: application/json` |
| Rute SPA valid (`/layanan`, `/admin`, …) | Diteruskan ke Vite (200) |
| Metode selain GET/HEAD pada rute halaman | **405** + header `Allow: GET, HEAD` |
| Jalur tidak dikenal (tanpa ekstensi berkas) | **404** nyata + halaman aplikasi |
| `/api/*` yang tidak dikenal | **404** JSON terstruktur |
| `/api/tes/*` (endpoint demonstrasi) | 200/400/401/403/405/409/413/415/422/429/500/503 sesuai kasus |

Struktur JSON error (konsisten di semua respons API):

```json
{
  "error": {
    "status": 422,
    "code": "E422",
    "pesan": "Isian wajib belum diisi: quantity.",
    "timestamp": "2026-12-17T05:30:00.000Z"
  }
}
```

### 6.7 Rate limiting

`/api/tes/*` dibatasi **30 permintaan per menit per IP** (in-memory). Melebihi
batas → **429** + header `Retry-After` (detik tunggu).

### 6.8 Pemetaan error Supabase → kode status — `src/lib/httpError.js`

| Error Supabase | Kode status |
|---|---|
| `invalid_credentials`, `PGRST301`, sesi hilang | 401 |
| `42501` (row level security) | 403 |
| `23505` (unique), `23503` (foreign key) | 409 |
| `23502`, `23514`, `22P02`, `22001` | 422 |
| `PGRST202`, `PGRST100`, status 400/415/413 | 400/415/413 |
| `Failed to fetch` / `TypeError` (jaringan mati) | 503 |
| Lainnya | 500 |

File API (`ordersApi`, `servicesApi`, `storageApi`) kini melempar `ApiError`
berisi kode status ini, sehingga halaman dapat menampilkan
`Gagal memuat (kode 503): ...`.

### 6.9 Validasi form sisi klien

- **Login/Daftar**: email kosong/format salah → **400**, password < 6 karakter → **422**.
- **Pesan**: nomor WhatsApp kosong/format salah → **422**, file > 20 MB → **413**.
- Pesan error ditampilkan dengan awalan kode, mis. `[422] Format nomor WhatsApp tidak valid`.

---

## 7. Arsitektur dan Alur Kerja

```
Browser (GET /tidak-ada)
   │
   ▼
server/errorHandler.js  ──► 404 + index.html (status HTTP nyata)
   │
   ▼
React Router (*)  ──►  NotFound  ──►  ErrorPage(404)
                                          │
                          membaca judul/penjelasan/tombol
                                          ▼
                              src/errors/httpStatus.js (registri pusat)

Browser (GET /api/tes/admin tanpa token)
   │
   ▼
server/errorHandler.js  ──► 401 JSON { error: { status, code, pesan, timestamp } }

Error render React
   │
   ▼
ErrorBoundary  ──►  ErrorPage(500)
```

---

## 8. File yang Dibuat dan Dimodifikasi

### File baru

| File | Fungsi |
|---|---|
| `src/errors/httpStatus.js` | Registri pusat 40 kode status HTTP |
| `src/components/common/ErrorPage.jsx` | Komponen halaman error reusable |
| `src/components/common/ErrorBoundary.jsx` | Penangkap error React → halaman 500 |
| `src/pages/errors/StatusPage.jsx` | Halaman untuk rute status/`/error/:kode` |
| `src/lib/httpError.js` | `ApiError`, pemetaan error Supabase, validasi form |
| `server/errorHandler.js` | Logika penanganan error sisi server (dev + produksi) |
| `server/uji-error.mjs` | Skrip uji otomatis kode status (49 skenario) |
| `api/[...slug].js` | Fungsi serverless Vercel untuk `/api/*` |
| `docs/HTTP_ERROR_CODES_DOCUMENTATION.md` | Dokumen ini |
| `docs/HTTP_ERROR_CODES_TESTING.md` | Dokumen pengujian |

### File yang dimodifikasi

| File | Perubahan |
|---|---|
| `vite.config.js` | Memasang plugin penanganan error |
| `vercel.json` | Rute status HTTP nyata untuk produksi |
| `src/App.jsx` | Rute halaman status + ErrorBoundary |
| `src/components/common/ProtectedRoute.jsx` | 401/403 alih-alih dialihkan diam-diam |
| `src/pages/NotFound.jsx` | Memakai ErrorPage (404) |
| `src/pages/Login.jsx` | Validasi 400/422, pemetaan 401 |
| `src/pages/Register.jsx` | Validasi 400/422, pemetaan error |
| `src/pages/Pesan.jsx` | Validasi 413/422, pemetaan error |
| `src/pages/Riwayat.jsx`, `admin/Dashboard.jsx`, `admin/KelolaPesanan.jsx`, `admin/KelolaLayanan.jsx` | Menampilkan kode status saat gagal muat |
| `src/services/ordersApi.js`, `servicesApi.js`, `storageApi.js` | Melempar `ApiError` terpetakan |
| `src/styles/global.css` | Gaya halaman error |
| `eslint.config.js` | Global Node.js untuk folder `server/` & `api/` |
| `.gitignore` | Mengabaikan `.env` |
| `package.json` | Skrip `uji:error` |

---

## 9. Prosedur Pengujian

1. Siapkan proyek: `npm install`.
2. Salin `.env.example` → `.env`, isi nilai Supabase asli (untuk fitur login/data).
3. Jalankan server: `npm run dev` (port 5173; uji terakhir memakai port 5199 karena port 5173 terpakai).
4. Jalankan uji otomatis: `npm run uji:error` (atau `node server/uji-error.mjs http://localhost:5199`).
5. Periksa visual dengan browser sungguhan atau Edge headless (DOM halaman error).
6. Periksa tata letak sempit (≤ 390 px) untuk memastikan tidak ada overflow horizontal.
7. `npm run build` untuk memastikan tidak ada galat build.

Detail skenario dan hasil: lihat `docs/HTTP_ERROR_CODES_TESTING.md`.

---

## 10. Hasil Pengujian (ringkas)

| Jenis uji | Hasil |
|---|---|
| Uji HTTP otomatis (`server/uji-error.mjs`) | **49/49 lulus** |
| Uji tampilan DOM halaman error (Edge headless) | **8/8 lulus** |
| Uji responsif 375–390 px (tidak ada overflow) | **7/7 halaman lulus** |
| Build produksi (`npm run build`) | **Berhasil** |
| ESLint | 5 error tersisa — **semuanya sudah ada sebelum perubahan ini** (diverifikasi dengan `git stash`); tidak ada error baru |

---

## 11. Kesimpulan

1. Seluruh 40 kode status HTTP (29× 4xx + 11× 5xx) terdefinisi di registri
   pusat dengan penjelasan Bahasa Indonesia.
2. **16 kode** diimplementasi penuh: punya halaman kustom **dan** (untuk rute
   `/kode` serta endpoint `/api/tes/*`) dikembalikan sebagai kode HTTP nyata.
3. **17 kode** hanya didokumentasikan karena tidak relevan dengan alur bisnis
   fotocopy (mis. 402 pembayaran daring, 418 teapot, 451 blokir hukum).
4. **7 kode** bergantung infrastruktur (proxy, CDN, jaringan) dan tidak dapat
   dikembalikan oleh aplikasi dengan jujur.
5. Penanganan error terpusat: satu registri, satu komponen halaman, satu
   modul server, satu struktur JSON — sehingga mudah dirawat dan diperluas.
6. Fungsi lama aplikasi (beranda, layanan, login, daftar, pesanan, riwayat,
   admin, chat widget) tidak berubah; hanya lapisan penanganan error yang ditambah.
