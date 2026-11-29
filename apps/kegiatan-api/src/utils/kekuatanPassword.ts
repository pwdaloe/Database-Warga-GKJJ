/** Kata dasar yang terlalu umum; dicocokkan terhadap password tanpa angka/simbol, tanpa membedakan huruf. */
const KATA_UMUM = new Set([
  'password', 'passw', 'passwd', 'katasandi', 'sandi', 'rahasia', 'qwerty', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
  'admin', 'administrator', 'sekretariat', 'gkjj', 'gkjjakarta', 'gkjakarta', 'gerejajakarta', 'kegiatan', 'kegiatangkj',
  'kegiatangkjj', 'welcome', 'iloveyou', 'sayangkamu', 'indonesia', 'jakarta', 'tuhanyesus', 'haleluya', 'shalom',
])

/** 0123456789 / 9876543210 dan potongannya, atau satu karakter berulang. */
function terlaluMudah(p: string): boolean {
  if (new Set(p).size <= 2) return true
  const urut = '01234567890123456789'
  const mundur = '98765432109876543210'
  return urut.includes(p) || mundur.includes(p)
}

/** Mengembalikan alasan penolakan, atau null bila password baru dapat diterima. Panjang minimal dicek terpisah. */
export function periksaPasswordBaru(baru: string, username: string): string | null {
  const kecil = baru.toLowerCase()
  const huruf = kecil.replace(/[^a-z]/g, '')
  const nama = username.trim().toLowerCase()
  if (nama.length >= 3 && kecil.includes(nama)) return 'Password tidak boleh memuat username Anda.'
  if (terlaluMudah(kecil) || KATA_UMUM.has(huruf)) return 'Password terlalu mudah ditebak. Gunakan kombinasi yang lebih sulit, misalnya beberapa kata yang tidak berhubungan.'
  return null
}
