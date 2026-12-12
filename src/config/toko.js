export const TOKO = {
  nama: 'Karya Fotocopy',
  alamat: 'Jl. Karya No. 1, Medan',           
  jam: 'Senin-Sabtu, 08.00-20.00',             
  whatsapp: '6281200000000',     
  whatsappTampil: '0812-0000-0000',            
  petaEmbed: 'https://www.google.com/maps?q=Medan&output=embed', 
}

export const linkWA = (teks = '') =>
  `https://wa.me/${TOKO.whatsapp}?text=${encodeURIComponent(teks)}`