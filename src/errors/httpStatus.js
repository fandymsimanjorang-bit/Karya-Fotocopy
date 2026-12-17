// Registri pusat kode status HTTP untuk Karya-Fotocopy.
//
// status:
//   'diimplementasi'   -> punya halaman error kustom DAN/ATAU dikembalikan
//                         sebagai status HTTP nyata oleh lapisan penanganan error.
//   'didokumentasikan' -> dijelaskan di dokumentasi, tidak dikembalikan aplikasi
//                         ini karena tidak relevan dengan alur bisnis fotocopy.
//   'infrastruktur'    -> hanya bisa dikembalikan oleh proxy/infrastruktur
//                         (mis. Vercel, load balancer), bukan oleh aplikasi.
//
// tombol: 'beranda' | 'kembali' | 'coba'  (tombol yang ditampilkan halaman)

export const KELAS_ERROR = {
  4: { nama: 'Kesalahan Klien (4xx)', warna: 'var(--cyan)' },
  5: { nama: 'Kesalahan Server (5xx)', warna: 'var(--bahaya)' },
}

export const HTTP_STATUS = {
  // ---------------- 4xx: Kesalahan klien ----------------
  400: {
    judul: 'Permintaan Tidak valid',
    penjelasan:
      'Server tidak dapat memproses permintaan Anda karena data yang dikirim tidak sesuai format. Periksa kembali isian form atau parameter yang Anda kirim, lalu coba lagi.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  401: {
    judul: 'Belum Masuk Akun',
    penjelasan:
      'Anda harus masuk ke akun terlebih dahulu untuk mengakses halaman ini. Silakan masuk dengan email dan password Anda, atau daftar akun baru jika belum punya.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'masuk'],
  },
  402: {
    judul: 'Pembayaran Diperlukan',
    penjelasan:
      'Permintaan ini memerlukan pembayaran terlebih dahulu. Karya-Fotocopy belum menerima pembayaran daring, sehingga status ini tidak digunakan pada aplikasi ini. Pembayaran dilakukan di toko saat pengambilan pesanan.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  403: {
    judul: 'Akses Ditolak',
    penjelasan:
      'Akun Anda tidak memiliki izin untuk membuka halaman ini. Halaman admin hanya dapat diakses oleh akun admin. Jika Anda merasa seharusnya punya akses, hubungi pengelola toko.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali'],
  },
  404: {
    judul: 'Halaman Tidak Ditemukan',
    penjelasan:
      'Halaman yang Anda tuju tidak ada atau sudah dipindahkan. Periksa kembali alamat yang Anda ketik, atau kembali ke beranda untuk melihat layanan Karya-Fotocopy.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  405: {
    judul: 'Metode Tidak Diizinkan',
    penjelasan:
      'Alamat ini hanya menerima jenis permintaan tertentu (GET). Permintaan dengan metode lain seperti POST, PUT, atau DELETE tidak diizinkan di alamat tersebut.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali'],
  },
  406: {
    judul: 'Format Tidak Dapat Diterima',
    penjelasan:
      'Server tidak dapat menyajikan respons dalam format yang diminta oleh klien (mis. Accept header). Aplikasi ini menyajikan HTML untuk halaman dan JSON untuk endpoint API.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  407: {
    judul: 'Autentikasi Proxy Diperlukan',
    penjelasan:
      'Klien harus mengautentikasi diri dengan proxy terlebih dahulu. Status ini muncul di jaringan korporat/kampus yang memakai proxy berbayar, bukan oleh aplikasi web ini.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
  408: {
    judul: 'Waktu Permintaan Habis',
    penjelasan:
      'Server menunggu permintaan terlalu lama sehingga koneksi diputus. Hal ini biasanya terjadi karena koneksi internet lambat. Periksa koneksi Anda, lalu coba lagi.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  409: {
    judul: 'Konflik Data',
    penjelasan:
      'Permintaan Anda bertabrakan dengan data yang sudah ada, misalnya pesanan dengan kode yang sama sudah terdaftar. Muat ulang data terbaru, lalu kirim ulang dengan data yang berbeda.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  410: {
    judul: 'Resource Tidak Tersedia Lagi',
    penjelasan:
      'Alamat ini pernah ada tetapi sudah dihapus permanen dan tidak akan kembali. Berbeda dengan 404, status ini memberi tahu bahwa sumber daya memang sudah dihapus.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  411: {
    judul: 'Panjang Konten Wajib',
    penjelasan:
      'Server menolak permintaan tanpa header Content-Length yang menyatakan ukuran data. Klien harus mengirim panjang konten sebelum server memprosesnya.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  412: {
    judul: 'Prasyarat Gagal',
    penjelasan:
      'Salah satu syarat dalam header permintaan (If-Match, If-None-Match, dll.) tidak terpenuhi saat server memproses permintaan, misalnya data sudah berubah sejak terakhir dibaca.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  413: {
    judul: 'Ukuran Konten Terlalu Besar',
    penjelasan:
      'File atau data yang Anda kirim melebihi batas ukuran yang diizinkan. Untuk pesanan di Karya-Fotocopy, file cetak maksimal 20 MB. Kompres atau potong filenya terlebih dahulu.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  414: {
    judul: 'Alamat Terlalu Panjang',
    penjelasan:
      'URL yang dikirim melebihi panjang maksimum yang diizinkan server. Perpendek alamat atau pindahkan data panjang ke dalam isi permintaan (body).',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  415: {
    judul: 'Jenis Media Tidak Didukung',
    penjelasan:
      'Format data yang dikirim tidak didukung server (Content-Type tidak sesuai). Endpoint API hanya menerima application/json, dan form hanya menerima jenis file yang tercantum di halaman pesanan.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  416: {
    judul: 'Rentang Tidak Terpenuhi',
    penjelasan:
      'Permintaan mengambil sebagian data (Range) berada di luar jangkauan file yang tersedia, misalnya mengunduh bagian melebihi ukuran file.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  417: {
    judul: 'Ekspektasi Tidak Terpenuhi',
    penjelasan:
      'Header Expect pada permintaan (mis. 100-continue) tidak dapat dipenuhi server sehingga permintaan dibatalkan sebelum diproses.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  418: {
    judul: 'Saya adalah Teapot',
    penjelasan:
      'Kode lelucon resmi dari RFC 2324: server menolak mengubah dirinya menjadi teapot. Tidak digunakan dalam produksi, tetapi menjadi contoh bahwa kode 4xx dapat bermakna apa pun yang didefinisikan server.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  421: {
    judul: 'Permintaan Salah Arah',
    penjelasan:
      'Server menolak permintaan karena dialamatkan ke server yang tidak sanggup memprosesnya, biasanya akibat URL berbagi host (mis. HTTP/2 connection coalescing) di belakang CDN.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
  422: {
    judul: 'Konten Tidak Dapat Diproses',
    penjelasan:
      'Format permintaan sudah benar, tetapi isinya gagal validasi: ada isian wajib yang kosong, format nomor WhatsApp tidak sesuai, atau jumlah pesanan tidak valid. Periksa pesan validasi pada form.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  423: {
    judul: 'Resource Terkunci',
    penjelasan:
      'Sumber daya sedang dikunci oleh proses lain sehingga tidak bisa diubah. Pada aplikasi ini muncul bila data pesanan sedang diproses admin dan tidak boleh diubah bersamaan.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  424: {
    judul: 'Permintaan Sebelumnya Gagal',
    penjelasan:
      'Permintaan ini gagal karena bergantung pada permintaan lain yang gagal terlebih dahulu (mis. gagal unggah file sehingga pesanan tidak bisa dibuat).',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  425: {
    judul: 'Terlalu Cepat',
    penjelasan:
      'Klien mengirim permintaan sebelum koneksi TLS selesai dinegosiasikan ulang, sehingga permintaan dianggap terlalu dini dan ditolak demi keamanan.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
  426: {
    judul: 'Upgrade Protokol Diperlukan',
    penjelasan:
      'Server menolak permintaan dan meminta klien meningkatkan protokol, mis. dari HTTP/1.1 ke HTTP/2 atau mengaktifkan TLS. Ditangani oleh server web, bukan oleh logika aplikasi.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
  428: {
    judul: 'Prasyarat Wajib',
    penjelasan:
      'Server menuntut kondisi tertentu (mis. header If-Match) pada permintaan tanpa syarat agar data tidak tertimpa oleh perubahan bersamaan.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  429: {
    judul: 'Terlalu Banyak Permintaan',
    penjelasan:
      'Anda mengirim permintaan terlalu cepat dalam waktu singkat dan terkena batas laju (rate limit). Tunggu sebentar sesuai waktu yang dianjurkan, lalu coba lagi.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  431: {
    judul: 'Header Permintaan Terlalu Besar',
    penjelasan:
      'Ukuran header permintaan melebihi batas server. Biasanya terjadi karena cookie atau header kustom yang sangat panjang.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  451: {
    judul: 'Tidak Tersedia karena Alasan Hukum',
    penjelasan:
      'Konten dihapus atau diblokir karena alasan hukum (mis. permintaan penegak hukum). Aplikasi ini tidak menyajikan konten yang dibatasi hukum, jadi status ini hanya dokumentasi.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },

  // ---------------- 5xx: Kesalahan server ----------------
  500: {
    judul: 'Kesalahan Server Internal',
    penjelasan:
      'Terjadi kesalahan tak terduga di server saat memproses permintaan Anda. Tim kami perlu memeriksa ini. Coba lagi beberapa saat; jika terus terjadi, hubungi toko.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  501: {
    judul: 'Permintaan Belum Diimplementasikan',
    penjelasan:
      'Server tidak mengenali atau menolak metode permintaan (mis. TRACE). Server web Karya-Fotocopy hanya menerapkan metode yang dipakai aplikasi, sehingga status ini jarang muncul.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  502: {
    judul: 'Gateway Tidak Valid',
    penjelasan:
      'Server proxy/gateway menerima respons tidak valid dari server hulu. Pada aplikasi ini bisa terjadi bila layanan Supabase atau CDN mengembalikan respons rusak.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  503: {
    judul: 'Layanan Tidak Tersedia',
    penjelasan:
      'Server sedang sibuk atau dalam pemeliharaan sehingga permintaan tidak dapat dilayani sementara. Coba lagi beberapa menit lagi.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  504: {
    judul: 'Waktu Gateway Habis',
    penjelasan:
      'Proxy tidak menerima respons dari server hulu dalam waktu yang ditentukan. Biasanya disebabkan koneksi ke layanan luar (mis. Supabase) yang lambat.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  },
  505: {
    judul: 'Versi HTTP Tidak Didukung',
    penjelasan:
      'Server menolak permintaan karena versi protokol HTTP yang dipakai klien tidak didukung. Ditangani oleh server web, bukan oleh logika aplikasi.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali'],
  },
  506: {
    judul: 'Varian Juga Bernegosiasi',
    penjelasan:
      'Konfigurasi negosiasi isi (content negotiation) menyebabkan server merujuk dirinya sendiri, sehingga proses pemilihan varian gagal. Kesalahan konfigurasi server, bukan aplikasi.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
  507: {
    judul: 'Penyimpanan Tidak Cukup',
    penjelasan:
      'Server kehabisan ruang penyimpanan untuk menyimpan isi permintaan. Pada Karya-Fotocopy ini bisa terjadi bila kuota penyimpanan file cetak (Supabase Storage) penuh.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  508: {
    judul: 'Loop Terdeteksi',
    penjelasan:
      'Server mendeteksi loop redirect tanpa akhir saat memproses permintaan sehingga memutus prosesnya.',
    status: 'didokumentasikan',
    tombol: ['beranda', 'kembali'],
  },
  510: {
    judul: 'Perpanjangan Tidak Didukung',
    penjelasan:
      'Server menolak permintaan karena perluasan protokol (extension) yang diminta tidak diaktifkan pada konfigurasi server.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
  511: {
    judul: 'Autentikasi Jaringan Diperlukan',
    penjelasan:
      'Klien harus mengautentikasi ke jaringan terlebih dahulu (mis. captive portal hotel/kampus) sebelum mengakses internet. Ditangani oleh perangkat jaringan, bukan aplikasi.',
    status: 'infrastruktur',
    tombol: ['beranda', 'kembali'],
  },
}

export const DAFTAR_STATUS = Object.entries(HTTP_STATUS).map(([kode, info]) => ({
  kode: Number(kode),
  ...info,
}))

export const KODE_DIIMPLEMENTASI = DAFTAR_STATUS.filter(
  (s) => s.status === 'diimplementasi'
).map((s) => s.kode)

export function getErrorInfo(kode) {
  const info = HTTP_STATUS[kode]
  if (info) return { kode: Number(kode), ...info }
  return {
    kode: Number(kode) || 500,
    judul: 'Terjadi Kesalahan',
    penjelasan:
      'Terjadi kesalahan yang tidak dikenali. Silakan kembali ke beranda atau coba lagi.',
    status: 'diimplementasi',
    tombol: ['beranda', 'kembali', 'coba'],
  }
}
