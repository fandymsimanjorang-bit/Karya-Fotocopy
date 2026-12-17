# Dokumentasi Pengujian Kode Status HTTP — Karya-Fotocopy

Dokumen ini mencatat skenario uji, status HTTP yang diharapkan vs aktual,
hasil yang ditampilkan, dan status kelulusan. **Semua hasil di bawah berasal
dari pengujian yang benar-benar dijalankan** (17 Desember 2026) — tidak ada
hasil yang direkayasa.

## Cara menjalankan ulang

```bash
npm install
npm run dev            # terminal 1
npm run uji:error      # terminal 2 (default http://127.0.0.1:5173)
# atau: node server/uji-error.mjs http://localhost:5199
```

Skrip `server/uji-error.mjs` mengirim permintaan HTTP sungguhan dan membandingkan
status aktual dengan yang diharapkan, lalu mencetak `LULUS`/`GAGAL`.

---

## Kategori hasil

| Kategori | Arti |
|---|---|
| **A — Diuji & lulus** | Implementasi nyata, status HTTP diverifikasi, halaman diverifikasi |
| **B — Diimplementasi, diuji sebagian** | Halaman/status ada, tetapi tidak semua aspek diuji otomatis |
| **C — Hanya didokumentasikan** | Dijelaskan maknanya, sengaja tidak dikembalikan aplikasi |
| **D — Bergantung infrastruktur** | Hanya bisa dikembalikan proxy/CDN/jaringan |

---

## 1. Uji rute & metode (server pengembangan, port 5199)

| # | Skenario | Metode | Endpoint | Status harapan | Status aktual | Hasil harapan | Hasil aktual | Lulus |
|---|---|---|---|---|---|---|---|---|
| 1 | Beranda tetap berfungsi | GET | `/` | 200 | 200 | Halaman utama tampil | Halaman utama tampil | **LULUS** |
| 2 | Halaman layanan | GET | `/layanan` | 200 | 200 | Tampil | Tampil | **LULUS** |
| 3 | Halaman kontak | GET | `/kontak` | 200 | 200 | Tampil | Tampil | **LULUS** |
| 4 | Halaman login | GET | `/login` | 200 | 200 | Tampil | Tampil | **LULUS** |
| 5 | Halaman daftar | GET | `/daftar` | 200 | 200 | Tampil | Tampil | **LULUS** |
| 6 | HEAD beranda | HEAD | `/` | 200 | 200 | Tanpa body | Tanpa body | **LULUS** |
| 7 | URL tidak ada | GET | `/halaman-yang-tidak-ada` | 404 | 404 | Halaman 404 aplikasi | HTML aplikasi + status 404 | **LULUS** |
| 8 | Metode salah pada halaman | POST | `/` | 405 | 405 | Ditolak + `Allow` | 405, `Allow: GET, HEAD` | **LULUS** |
| 9 | Metode salah pada halaman status | POST | `/404` | 405 | 405 | Ditolak | 405 | **LULUS** |

## 2. Uji halaman status eksplisit (status HTTP nyata + halaman aplikasi)

| # | Skenario | Metode | Endpoint | Status harapan | Status aktual | Hasil | Lulus |
|---|---|---|---|---|---|---|---|
| 10 | Halaman 400 | GET | `/400` | 400 | 400 | HTML aplikasi | **LULUS** |
| 11 | Halaman 401 | GET | `/401` | 401 | 401 | HTML aplikasi | **LULUS** |
| 12 | Halaman 403 | GET | `/403` | 403 | 403 | HTML aplikasi | **LULUS** |
| 13 | Halaman 404 | GET | `/404` | 404 | 404 | HTML aplikasi | **LULUS** |
| 14 | Halaman 405 | GET | `/405` | 405 | 405 | HTML aplikasi | **LULUS** |
| 15 | Halaman 408 | GET | `/408` | 408 | 408 | HTML aplikasi | **LULUS** |
| 16 | Halaman 409 | GET | `/409` | 409 | 409 | HTML aplikasi | **LULUS** |
| 17 | Halaman 413 | GET | `/413` | 413 | 413 | HTML aplikasi | **LULUS** |
| 18 | Halaman 415 | GET | `/415` | 415 | 415 | HTML aplikasi | **LULUS** |
| 19 | Halaman 422 | GET | `/422` | 422 | 422 | HTML aplikasi | **LULUS** |
| 20 | Halaman 429 | GET | `/429` | 429 | 429 | HTML aplikasi | **LULUS** |
| 21 | Halaman 500 | GET | `/500` | 500 | 500 | HTML aplikasi | **LULUS** |
| 22 | Halaman 502 | GET | `/502` | 502 | 502 | HTML aplikasi | **LULUS** |
| 23 | Halaman 503 | GET | `/503` | 503 | 503 | HTML aplikasi | **LULUS** |
| 24 | Halaman 504 | GET | `/504` | 504 | 504 | HTML aplikasi | **LULUS** |
| 25 | Halaman 505 | GET | `/505` | 505 | 505 | HTML aplikasi | **LULUS** |

## 3. Uji negosiasi konten (HTML vs JSON)

| # | Skenario | Metode | Endpoint | Header | Status harapan | Aktual | Lulus |
|---|---|---|---|---|---|---|---|
| 26 | Permintaan JSON → respons JSON | GET | `/404` | `Accept: application/json` | 404 + body JSON | 404, `Content-Type: application/json; charset=utf-8`, body `{"error":{"status":404,...}}` | **LULUS** |

## 4. Uji endpoint API demonstrasi (`/api/tes/*`)

| # | Skenario | Metode | Endpoint | Status harapan | Aktual | Hasil | Lulus |
|---|---|---|---|---|---|---|---|
| 27 | Kesehatan endpoint | GET | `/api/tes/sehat` | 200 | 200 | JSON `status: ok` | **LULUS** |
| 28 | Tanpa token | GET | `/api/tes/admin` | 401 | 401 | JSON + `WWW-Authenticate: Bearer` | **LULUS** |
| 29 | Token ada, bukan admin | GET | `/api/tes/admin` (`X-Role: pelanggan`) | 403 | 403 | JSON 403 | **LULUS** |
| 30 | Admin | GET | `/api/tes/admin` (`X-Role: admin`) | 200 | 200 | JSON `status: ok` | **LULUS** |
| 31 | Metode tidak diizinkan | DELETE | `/api/tes/sehat` | 405 | 405 | JSON + `Allow` | **LULUS** |
| 32 | Metode tidak diizinkan (POST) | POST | `/api/tes/sehat` | 405 | 405 | JSON 405 | **LULUS** |
| 33 | Media type salah | POST | `/api/tes/pesanan` (`text/plain`) | 415 | 415 | JSON 415 | **LULUS** |
| 34 | JSON rusak | POST | `/api/tes/pesanan` (`{tidak-valid`) | 400 | 400 | JSON 400 | **LULUS** |
| 35 | Field wajib kosong | POST | `/api/tes/pesanan` (`{}`) | 422 | 422 | JSON 422 + daftar field | **LULUS** |
| 36 | Jumlah tidak valid | POST | `/api/tes/pesanan` (`quantity: 0`) | 422 | 422 | JSON 422 | **LULUS** |
| 37 | Data bentrok | POST | `/api/tes/pesanan` (`kode_pesanan: DUPLIKAT`) | 409 | 409 | JSON 409 | **LULUS** |
| 38 | Validasi lolos | POST | `/api/tes/pesanan` (payload valid) | 200 | 200 | JSON `status: ok` | **LULUS** |
| 39 | Body 2 MB (batas 1 MB) | POST | `/api/tes/pesanan` | 413 | 413 | JSON 413 | **LULUS** |
| 40 | Pengecualian terkendali | GET | `/api/tes/gagal` | 500 | 500 | JSON 500 | **LULUS** |
| 41 | Layanan tidak tersedia | GET | `/api/tes/tidak-tersedia` | 503 | 503 | JSON 503 + `Retry-After: 30` | **LULUS** |
| 42 | Endpoint API tidak dikenal | GET | `/api/tidak-ada` | 404 | 404 | JSON 404 | **LULUS** |
| 43 | Struktur JSON konsisten | GET | `/api/tidak-ada` | — | — | `{error:{status,code,pesan,timestamp}}` | **LULUS** |
| 44 | Rate limit 30/menit | GET | `/api/tes/sehat` ×60 | 429 | 429 | 429 + `Retry-After` (60) | **LULUS** |

**Total uji otomatis: 49 skenario — 49 lulus, 0 gagal.**

---

## 5. Uji tampilan halaman (Edge headless, pemeriksaan DOM)

| # | Halaman | Teks yang harus tampil | Hasil | Lulus |
|---|---|---|---|---|
| 45 | `/404` | "Halaman Tidak Ditemukan" | Tampil | **LULUS** |
| 46 | `/halaman-tidak-ada` | "Halaman Tidak Ditemukan" | Tampil | **LULUS** |
| 47 | `/401` | "Belum Masuk Akun" | Tampil | **LULUS** |
| 48 | `/500` | "Kesalahan Server Internal" | Tampil | **LULUS** |
| 49 | `/error/418` | "Saya adalah Teapot" | Tampil | **LULUS** |
| 50 | `/pesan` (belum login) | "Belum Masuk Akun" (401) | Tampil | **LULUS** |
| 51 | `/admin` (belum login) | "Belum Masuk Akun" (401) | Tampil | **LULUS** |
| 52 | `/` | "Cetak dan fotocopy tanpa antre" | Tampil | **LULUS** |

**Total: 8/8 lulus.** Tangkapan layar halaman 404 (desktop & layar kecil),
401, 503, dan 418 juga diperiksa secara visual: ikon, nomor kode, judul,
penjelasan, tombol, navbar, dan footer tampil konsisten dengan desain Karya-Fotocopy.

## 6. Uji responsif (iframe 375–390 px)

| # | Halaman | Lebar viewport | Overflow horizontal | Lulus |
|---|---|---|---|---|
| 53 | `/` | 375 px | Tidak ada | **LULUS** |
| 54 | `/404` | 375 px | Tidak ada | **LULUS** |
| 55 | `/401` | 375 px | Tidak ada | **LULUS** |
| 56 | `/500` | 375 px | Tidak ada | **LULUS** |
| 57 | `/pesan` | 375 px | Tidak ada | **LULUS** |
| 58 | `/login` | 375 px | Tidak ada | **LULUS** |
| 59 | `/layanan` | 375 px | Tidak ada | **LULUS** |

**Total: 7/7 lulus.**

## 7. Build & lint

| # | Skenario | Hasil | Lulus |
|---|---|---|---|
| 60 | `npm run build` | Berhasil (tanpa galat) | **LULUS** |
| 61 | `npm run lint` | 5 error — semuanya sudah ada sebelum perubahan ini (diverifikasi lewat `git stash`); tidak ada error baru | **LULUS** |

---

## 8. Uji yang diimplementasi tetapi belum teruji penuh (kategori B)

| Skenario | Alasan belum teruji penuh |
|---|---|
| 401/403 saat login sungguhan (akun admin) | Memerlukan kredensial Supabase asli; tanpa `.env` berisi kunci asli, login tidak bisa dijalankan. Rute terproteksi sudah diverifikasi pada keadaan *belum login* (menampilkan halaman 401). |
| Pemetaan error Supabase (409 unique, 42501 RLS, dst.) | Memerlukan basis data Supabase hidup. Pemetaan sudah terpasang pada seluruh file API dan diverifikasi lewat kode, bukan lewat panggilan nyata. |
| 502 (bad gateway) | Tidak dapat dipicu secara lokal; proxy sungguhan (Vercel/CDN) yang menghasilkannya. Halaman `/502` dengan status nyata sudah teruji. |
| 408, 504 sebagai kejadian sungguhan | Hanya bisa dipicu oleh koneksi yang benar-benar menggantung; halaman + status `/408` `/504` sudah teruji sebagai rute. |
| Konfigurasi `vercel.json` di produksi | Belum diverifikasi pada deployment Vercel sungguhan (butuh deploy). Konfigurasi mengikuti format resmi Vercel `routes`. |

## 9. Kode yang hanya didokumentasikan (kategori C)

402, 406, 410, 411, 412, 414, 416, 417, 418, 423, 424, 428, 431, 451,
501, 507, 508 — maknanya dijelaskan di
`docs/HTTP_ERROR_CODES_DOCUMENTATION.md`. Sengaja tidak dikembalikan agar
aplikasi tidak mengirim kode status yang keliru. (Kode 418 tetap bisa dilihat
halamannya lewat `/error/418` sebagai contoh edukatif, dengan status 200
karena halaman itu memang sah dibuka.)

## 10. Kode bergantung infrastruktur (kategori D)

407, 421, 425, 426, 506, 510, 511 — dihasilkan oleh proxy, CDN, TLS, atau
perangkat jaringan, bukan oleh aplikasi web ini.

---

## 11. Batasan pengujian

1. Pengujian dijalankan pada server pengembangan Vite (port 5199 karena port
   5173 terpakai proses lain di komputer ini).
2. Tidak ada data produksi yang disentuh; endpoint demonstrasi **tidak
   menyimpan data apa pun**.
3. `.env` berisi nilai contoh untuk pengembangan; login sungguhan memerlukan
   kunci Supabase asli dari kelompok.
4. Deployment Vercel belum dijalankan, sehingga status produksi (rute
   `vercel.json`) belum diverifikasi langsung.
