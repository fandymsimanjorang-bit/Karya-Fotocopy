// Fungsi serverless Vercel: seluruh permintaan di bawah /api/*.
// Memakai logika penanganan error yang sama dengan server pengembangan
// (lihat server/errorHandler.js) sehingga kode status HTTP di produksi
// tetap konsisten.

import { tanganiErrorHTTP } from '../server/errorHandler.js'

export default function handler(req, res) {
  try {
    tanganiErrorHTTP(req, res)
  } catch (err) {
    console.error('[api] gagal menangani permintaan:', err)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(
        JSON.stringify({
          error: {
            status: 500,
            code: 'E500',
            pesan: 'Terjadi kesalahan internal pada server.',
            timestamp: new Date().toISOString(),
          },
        })
      )
    }
  }
}
