import { useEffect, useRef, useState } from 'react'

const QUICK_REPLIES = [
  'Cek harga',
  'Jam buka',
  'Cara pesan',
  'Cek status pesanan',
]

const PESAN_AWAL = [
  {
    id: 'welcome-1',
    sender: 'bot',
    text: 'Halo! Selamat datang di Karya Fotocopy (Jl. Karya No. 1, Medan). Ada yang bisa dibantu soal layanan cetak, harga, atau pesanan?',
  },
]

const SYSTEM_PROMPT = `
Kamu adalah asisten virtual resmi Karya Fotocopy yang berlokasi di Jl. Karya No. 1, Medan.
Informasi penting toko (harus konsisten dengan halaman Kontak dan Layanan website):
- Alamat: Jl. Karya No. 1, Medan.
- Jam operasional: Senin–Sabtu, pukul 08.00–20.00 WIB.
- Kontak WhatsApp: 0812-0000-0000.
- Daftar harga layanan:
  - Fotokopi Hitam Putih: Rp 300 / lembar
  - Jilid Spiral: Rp 10.000 / buku
  - Print Hitam Putih: Rp 500 / lembar
  - Print Warna: Rp 2.000 / lembar
- Layanan lain yang tersedia: Jilid lakban/hardcover, Laminating, Scan, dan ATK (ukuran kertas A4, F4, dan A3).
- Cara memesan: 1) Klik menu "Pesan cetak", 2) Pilih layanan & spesifikasi kertas, 3) Upload file dokumen, 4) Kirim pesanan, 5) Pantau antrean di "Pesanan Saya" lalu ambil di toko.
- Alur status pesanan: Pending -> Diproses -> Selesai -> Siap Diambil.

Aturan menjawab:
- Gunakan bahasa Indonesia yang ramah, ringkas, dan jelas, tanpa format Markdown seperti tanda bintang (**).
- Jika pelanggan hanya menyapa ("hai", "halo"), balas sapaan ramah saja tanpa menyebutkan angka harga.
- Jika pelanggan bertanya harga atau jumlah layanan tertentu, sebutkan harga layanan yang ditanyakan (dan hitung estimasi jika jumlah disebutkan), lalu arahkan ke menu "Layanan" atau "Pesan cetak".
- Jika pelanggan menanyakan hal di luar layanan percetakan/fotocopy, arahkan kembali dengan sopan ke layanan Karya Fotocopy.
`.trim()

function bersihkanTeks(teks) {
  return String(teks || '')
    .replace(/\*\*/g, '')
    .replace(/^\s*\*\s+/gm, '• ')
    .trim()
}

function balasOtomatis(inputTeks, riwayatPesan = []) {
  const teks = inputTeks.toLowerCase().trim()
  const cocokJumlah = teks.match(/(\d+)\s*(buku|lembar|lbr|halaman|hal)/)
  const jumlah = cocokJumlah ? parseInt(cocokJumlah[1], 10) : null

  const botTerakhir =
    [...riwayatPesan]
      .reverse()
      .find((m) => m.sender === 'bot')
      ?.text.toLowerCase() || ''

  const nyambungJilid =
    teks.includes('jilid') ||
    (jumlah !== null && botTerakhir.includes('jilid spiral'))

  const nyambungPrintWarna =
    (teks.includes('print') && teks.includes('warna')) ||
    (jumlah !== null && botTerakhir.includes('print warna'))

  const nyambungPrintHitamPutih =
    teks.includes('print') ||
    (jumlah !== null && botTerakhir.includes('print hitam putih'))

  const nyambungFotocopy =
    teks.includes('fotocopy') ||
    teks.includes('fotokopi') ||
    (jumlah !== null && botTerakhir.includes('fotocopy hitam putih'))

  if (nyambungJilid) {
    const estimasi = jumlah
      ? ` Untuk ${jumlah} buku estimasinya Rp ${(jumlah * 10000).toLocaleString('id-ID')}.`
      : ''
    return `Tarif Jilid Spiral adalah Rp 10.000 / buku (tersedia juga jilid lakban dan hardcover).${estimasi} Silakan cek menu "Layanan" atau klik "Pesan cetak" untuk memesan.`
  }

  if (nyambungPrintWarna) {
    const estimasi = jumlah
      ? ` Untuk ${jumlah} lembar estimasinya Rp ${(jumlah * 2000).toLocaleString('id-ID')}.`
      : ''
    return `Tarif Print Warna adalah Rp 2.000 / lembar.${estimasi} Silakan klik menu "Pesan cetak" untuk memesan.`
  }

  if (nyambungPrintHitamPutih) {
    const estimasi = jumlah
      ? ` Untuk ${jumlah} lembar estimasinya Rp ${(jumlah * 500).toLocaleString('id-ID')}.`
      : ''
    return `Tarif Print Hitam Putih adalah Rp 500 / lembar.${estimasi} Silakan klik menu "Pesan cetak" untuk memesan.`
  }

  if (nyambungFotocopy) {
    const estimasi = jumlah
      ? ` Untuk ${jumlah} lembar estimasinya Rp ${(jumlah * 300).toLocaleString('id-ID')}.`
      : ''
    return `Tarif Fotokopi Hitam Putih adalah Rp 300 / lembar.${estimasi} Silakan klik menu "Pesan cetak" untuk memesan.`
  }

  const bagian = []

  const tanyaLokasiJam =
    teks.includes('alamat') ||
    teks.includes('alamt') ||
    teks.includes('lokasi') ||
    teks.includes('jam') ||
    teks.includes('buka') ||
    teks.includes('tutup') ||
    teks.includes('operasional')

  const tanyaCaraPesan =
    teks.includes('pesan') ||
    teks.includes('pesannya') ||
    teks.includes('order') ||
    teks.includes('cara')

  const tanyaStatus =
    teks.includes('status') ||
    teks.includes('lacak') ||
    teks.includes('antrean')

  const tanyaHargaUmum =
    teks.includes('harga') ||
    teks.includes('tarif') ||
    teks.includes('biaya') ||
    teks.includes('layanan') ||
    teks.includes('lembar')

  if (tanyaLokasiJam) {
    bagian.push(
      'Lokasi & jam buka: Karya Fotocopy berlokasi di Jl. Karya No. 1, Medan, buka Senin–Sabtu pukul 08.00–20.00 WIB (WhatsApp: 0812-0000-0000).'
    )
  }

  if (tanyaCaraPesan) {
    bagian.push(
      'Cara pesan: 1) Klik menu "Pesan cetak" (login bila diminta), 2) Pilih layanan & spesifikasi kertas, 3) Upload file dokumen, 4) Kirim pesanan lalu pantau di menu "Pesanan Saya".'
    )
  }

  if (tanyaStatus) {
    bagian.push(
      'Status pesanan: Pantau di menu "Pesanan Saya" setelah login (Pending -> Diproses -> Selesai -> Siap Diambil).'
    )
  }

  if (tanyaHargaUmum) {
    bagian.push(
      'Daftar tarif Karya Fotocopy:\n' +
        '• Fotokopi Hitam Putih: Rp 300 / lembar\n' +
        '• Print Hitam Putih: Rp 500 / lembar\n' +
        '• Print Warna: Rp 2.000 / lembar\n' +
        '• Jilid Spiral: Rp 10.000 / buku\n' +
        'Silakan klik menu "Pesan cetak" untuk langsung memesan.'
    )
  }

  if (bagian.length > 0) {
    return bagian.join('\n\n')
  }

  return 'Halo! Selamat datang di Karya Fotocopy (Jl. Karya No. 1, Medan). Ada yang bisa dibantu soal layanan cetak, jam buka, cara pesan, atau cek status pesanan?'
}

async function mintaJawabanAI(teksUser, riwayatPesan) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) {
    return balasOtomatis(teksUser, riwayatPesan)
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3500)

  try {
    const contents = riwayatPesan
      .filter((m) => m.id !== 'welcome-1')
      .slice(-3)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }))

    contents.push({
      role: 'user',
      parts: [{ text: teksUser }],
    })

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            maxOutputTokens: 220,
            temperature: 0.4,
          },
        }),
      }
    )

    clearTimeout(timer)

    if (!res.ok) {
      return balasOtomatis(teksUser, riwayatPesan)
    }

    const data = await res.json()
    const jawaban = bersihkanTeks(data?.candidates?.[0]?.content?.parts?.[0]?.text)
    return jawaban || balasOtomatis(teksUser, riwayatPesan)
  } catch {
    clearTimeout(timer)
    return balasOtomatis(teksUser, riwayatPesan)
  }
}

export default function ChatWidget() {
  const [terbuka, setTerbuka] = useState(false)
  const [input, setInput] = useState('')
  const [mengetik, setMengetik] = useState(false)
  const [pesan, setPesan] = useState(PESAN_AWAL)
  const bawahRef = useRef(null)

  useEffect(() => {
    bawahRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [pesan, mengetik, terbuka])

  async function kirimPesan(teksSiapKirim) {
    const teks = (typeof teksSiapKirim === 'string' ? teksSiapKirim : input).trim()
    if (!teks || mengetik) return

    const pesanUser = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: teks,
    }

    setPesan((prev) => [...prev, pesanUser])
    if (typeof teksSiapKirim !== 'string') setInput('')
    setMengetik(true)

    const balasanMentah = await mintaJawabanAI(teks, pesan)
    const balasanTeks = bersihkanTeks(balasanMentah)

    setPesan((prev) => [
      ...prev,
      {
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: balasanTeks,
      },
    ])
    setMengetik(false)
  }

  function handleSubmit(e) {
    e.preventDefault()
    kirimPesan()
  }

  return (
    <div
      style={{
        position: 'fixed',
        right: '20px',
        bottom: '20px',
        zIndex: 9999,
        fontFamily: 'inherit',
      }}
    >
      {terbuka && (
        <div
          role="dialog"
          aria-label="Asisten AI Karya Fotocopy"
          style={{
            width: '340px',
            maxWidth: 'calc(100vw - 32px)',
            height: '460px',
            maxHeight: 'calc(100vh - 100px)',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '14px',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            marginBottom: '12px',
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: '#0f172a',
              color: '#ffffff',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Asisten AI Karya Fotocopy</span>
                <span
                  style={{
                    fontSize: '10px',
                    backgroundColor: '#0284c7',
                    padding: '2px 6px',
                    borderRadius: '999px',
                    fontWeight: 600,
                  }}
                >
                  AI
                </span>
              </div>
              <div style={{ fontSize: '11px', opacity: 0.85, marginTop: '2px' }}>
                Online • Senin–Sabtu, 08.00–20.00
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTerbuka(false)}
              aria-label="Tutup chat"
              style={{
                background: 'transparent',
                color: '#ffffff',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                lineHeight: 1,
                padding: '2px 6px',
              }}
            >
              ×
            </button>
          </div>

          {/* Area Pesan */}
          <div
            style={{
              flex: 1,
              padding: '12px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              backgroundColor: '#f8fafc',
            }}
          >
            {pesan.map((item) => {
              const isUser = item.sender === 'user'
              return (
                <div
                  key={item.id}
                  style={{
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    padding: '9px 12px',
                    borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    fontSize: '13px',
                    lineHeight: 1.45,
                    whiteSpace: 'pre-line',
                    backgroundColor: isUser ? '#0284c7' : '#ffffff',
                    color: isUser ? '#ffffff' : '#0f172a',
                    border: isUser ? 'none' : '1px solid #e2e8f0',
                    boxShadow: isUser ? 'none' : '0 1px 2px rgba(0,0,0,0.04)',
                  }}
                >
                  {item.text}
                </div>
              )
            })}

            {mengetik && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontStyle: 'italic',
                  backgroundColor: '#ffffff',
                  color: '#64748b',
                  border: '1px solid #e2e8f0',
                }}
              >
                AI sedang mengetik...
              </div>
            )}
            <div ref={bawahRef} />
          </div>

          {/* Quick Replies */}
          <div
            style={{
              padding: '8px 10px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              borderTop: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
            }}
          >
            {QUICK_REPLIES.map((label) => (
              <button
                key={label}
                type="button"
                disabled={mengetik}
                onClick={() => kirimPesan(label)}
                style={{
                  fontSize: '11px',
                  padding: '5px 9px',
                  borderRadius: '999px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f1f5f9',
                  color: '#0f172a',
                  cursor: mengetik ? 'not-allowed' : 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 10px',
              borderTop: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya harga, jam buka, cara pesan..."
              style={{
                flex: 1,
                minWidth: 0,
                width: 'auto',
                margin: 0,
                padding: '8px 10px',
                fontSize: '13px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={mengetik || !input.trim()}
              style={{
                flexShrink: 0,
                width: 'auto',
                margin: 0,
                padding: '8px 14px',
                fontSize: '13px',
                fontWeight: 600,
                borderRadius: '8px',
                border: 'none',
                backgroundColor: mengetik || !input.trim() ? '#94a3b8' : '#0284c7',
                color: '#ffffff',
                cursor: mengetik || !input.trim() ? 'not-allowed' : 'pointer',
              }}
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setTerbuka((prev) => !prev)}
        aria-label="Buka Asisten AI"
        style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 18px',
          borderRadius: '999px',
          border: 'none',
          backgroundColor: '#0284c7',
          color: '#ffffff',
          fontWeight: 600,
          fontSize: '13px',
          boxShadow: '0 8px 20px rgba(2, 132, 199, 0.35)',
          cursor: 'pointer',
        }}
      >
        <span>{terbuka ? '✕ Tutup' : '💬 Tanya AI'}</span>
      </button>
    </div>
  )
}