/**
 * Penguraian Markdown terbatas. Sengaja kecil dan tidak pernah menghasilkan HTML: keluarannya pohon data yang dirender sebagai
 * elemen React (teks otomatis di-escape), sehingga HTML mentah, skrip, atau atribut berbahaya hanya tampil sebagai teks biasa.
 *
 * Didukung: judul (#, ##, ###), paragraf, daftar bertanda dan bernomor (bersarang), kutipan (>), garis (---), **tebal**, *miring*,
 * tautan [teks](alamat) dan alamat https polos. Tidak didukung (sengaja): tabel, gambar, kode, HTML.
 */

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'b'; c: Inline[] }
  | { t: 'i'; c: Inline[] }
  | { t: 'a'; href: string; c: Inline[] }

export interface Item { c: Inline[]; sub: Block | null }
export type Block =
  | { t: 'h'; level: 2 | 3; c: Inline[] }
  | { t: 'p'; baris: Inline[][] }
  | { t: 'ul' | 'ol'; items: Item[] }
  | { t: 'quote'; blok: Block[] }
  | { t: 'hr' }

/** Alamat tautan yang boleh dirender: https, tel, mailto, atau jalur relatif satu situs. Selain itu (javascript:, data:, http:, //host) ditolak. */
export function hrefAman(mentah: string): string | null {
  const u = mentah.trim()
  if (u === '' || u.length > 500 || /[\s\u0000-\u001f\u007f<>"'`\\]/.test(u)) return null
  if (/^https:\/\//i.test(u)) {
    try {
      const url = new URL(u)
      return url.protocol === 'https:' && !url.username && !url.password && url.hostname.includes('.') ? u : null
    } catch {
      return null
    }
  }
  if (/^tel:\+?[0-9()-]{3,25}$/i.test(u)) return u
  if (/^mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i.test(u)) return u
  if (/^\/(?!\/)[A-Za-z0-9\-._~/?#=&%]*$/.test(u)) return u
  return null
}

const POLA_INLINE = /\*\*(.+?)\*\*|\*(?!\s)(.+?)(?<!\s)\*|\[([^\]\n]+)\]\(([^)\s]*)\)|(https:\/\/[^\s<>"')]+[^\s<>"').,;:!?])/g

/** Mengurai teks sebaris. Tautan dengan alamat tidak aman menjadi teks biasa (tanpa tautan). */
export function parseInline(teks: string, kedalaman = 0): Inline[] {
  const hasil: Inline[] = []
  let akhir = 0
  const dorong = (v: string) => { if (v) hasil.push({ t: 'text', v }) }
  for (const m of teks.matchAll(POLA_INLINE)) {
    const awal = m.index ?? 0
    dorong(teks.slice(akhir, awal))
    akhir = awal + m[0].length
    const [, tebal, miring, labelTautan, alamat, polos] = m
    if (tebal !== undefined) hasil.push({ t: 'b', c: kedalaman < 3 ? parseInline(tebal, kedalaman + 1) : [{ t: 'text', v: tebal }] })
    else if (miring !== undefined) hasil.push({ t: 'i', c: kedalaman < 3 ? parseInline(miring, kedalaman + 1) : [{ t: 'text', v: miring }] })
    else if (labelTautan !== undefined) {
      const href = hrefAman(alamat ?? '')
      if (href) hasil.push({ t: 'a', href, c: [{ t: 'text', v: labelTautan }] })
      else dorong(labelTautan)
    } else if (polos !== undefined) {
      const href = hrefAman(polos)
      if (href) hasil.push({ t: 'a', href, c: [{ t: 'text', v: polos }] })
      else dorong(polos)
    }
  }
  dorong(teks.slice(akhir))
  return hasil
}

const POLA_ITEM = /^(\s*)([-*]|\d{1,3}[.)])\s+(.*)$/
const POLA_JUDUL = /^(#{1,3})\s+(.+?)\s*#*\s*$/
const POLA_GARIS = /^\s*([-*_])(\s*\1){2,}\s*$/
const MAKS_BLOK = 500

function parseDaftar(baris: string[], mulai: number, indent: number): { blok: Block; berikut: number } {
  const bernomor = /^\s*\d/.test(baris[mulai]!)
  const items: Item[] = []
  let i = mulai
  while (i < baris.length) {
    const m = POLA_ITEM.exec(baris[i]!)
    if (!m || m[1]!.length < indent) break
    if (m[1]!.length > indent) {
      // Anak dari item sebelumnya.
      const terakhir = items[items.length - 1]
      if (!terakhir || terakhir.sub) break
      const anak = parseDaftar(baris, i, m[1]!.length)
      terakhir.sub = anak.blok
      i = anak.berikut
      continue
    }
    if (/^\d/.test(m[2]!) !== bernomor) break
    items.push({ c: parseInline(m[3]!), sub: null })
    i += 1
  }
  return { blok: { t: bernomor ? 'ol' : 'ul', items }, berikut: i }
}

/** Mengurai dokumen Markdown menjadi daftar blok. Aman terhadap masukan apa pun (tidak melempar galat). */
export function parseMarkdown(sumber: string, kedalaman = 0): Block[] {
  const baris = sumber.replace(/\r\n?/g, '\n').split('\n')
  const hasil: Block[] = []
  let i = 0
  while (i < baris.length && hasil.length < MAKS_BLOK) {
    const b = baris[i]!
    if (b.trim() === '') { i += 1; continue }
    const judul = POLA_JUDUL.exec(b)
    if (judul) {
      hasil.push({ t: 'h', level: judul[1]!.length >= 3 ? 3 : 2, c: parseInline(judul[2]!) })
      i += 1
      continue
    }
    if (POLA_GARIS.test(b)) { hasil.push({ t: 'hr' }); i += 1; continue }
    if (b.trimStart().startsWith('>') && kedalaman < 2) {
      const isi: string[] = []
      while (i < baris.length && baris[i]!.trimStart().startsWith('>')) { isi.push(baris[i]!.replace(/^\s*>\s?/, '')); i += 1 }
      hasil.push({ t: 'quote', blok: parseMarkdown(isi.join('\n'), kedalaman + 1) })
      continue
    }
    const item = POLA_ITEM.exec(b)
    if (item) {
      const d = parseDaftar(baris, i, item[1]!.length)
      hasil.push(d.blok)
      i = d.berikut
      continue
    }
    const para: string[] = []
    while (i < baris.length && baris[i]!.trim() !== '' && !POLA_JUDUL.test(baris[i]!) && !POLA_ITEM.test(baris[i]!) && !POLA_GARIS.test(baris[i]!) && !baris[i]!.trimStart().startsWith('>')) {
      para.push(baris[i]!.trim())
      i += 1
    }
    if (para.length === 0) { para.push(b.trim()); i += 1 }
    hasil.push({ t: 'p', baris: para.map((x) => parseInline(x)) })
  }
  return hasil
}
