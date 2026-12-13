import { keDate, keIso } from './kalender.js'

/** Waktu dinding WIB (UTC+7, tanpa DST). Server berjalan di UTC; "hari ini" bagi jemaat adalah tanggal WIB. */
export function sekarangWib(d: Date = new Date()): { tanggal: string; menit: number } {
  const w = new Date(d.getTime() + 7 * 3_600_000)
  return { tanggal: keIso(w), menit: w.getUTCHours() * 60 + w.getUTCMinutes() }
}

export interface BarisIbadah { tanggal: string; selesaiMenit: number; status: string; jenis: string | null }

/**
 * Tanggal "ibadah berikutnya": tanggal pertama (mulai hari ini) yang punya ibadah umum tidak dibatalkan.
 * Pada hari ini, ibadah yang sudah selesai tidak dihitung, sehingga Minggu sore setelah ibadah terakhir beranda sudah menunjuk Minggu depan.
 */
export function pilihTanggalIbadahBerikut(baris: BarisIbadah[], hariIni: string, menitSekarang: number): string | null {
  const layak = baris
    .filter((b) => b.jenis === 'IBADAH_UMUM' && b.status !== 'DIBATALKAN' && (b.tanggal > hariIni || (b.tanggal === hariIni && b.selesaiMenit > menitSekarang)))
    .map((b) => b.tanggal)
    .sort()
  return layak[0] ?? null
}

// ── iCalendar (RFC 5545) ─────────────────────────────────────

export interface AcaraIcs {
  uid: string
  judul: string
  status: 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED'
  lokasi?: string | null
  /** Seharian: tanggal mulai dan selesai (inklusif) */
  seharian?: { mulai: string; selesai: string }
  /** Berjam: tanggal + menit sejak tengah malam, waktu WIB */
  berjam?: { tanggal: string; mulaiMenit: number; selesaiMenit: number }
}

export const escapeIcs = (t: string): string => t.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,')

/** Lipat baris > 75 oktet (RFC 5545 3.1); sambungan diawali satu spasi. Memotong per karakter agar UTF-8 tidak terbelah. */
export function lipatBaris(baris: string): string {
  if (Buffer.byteLength(baris) <= 75) return baris
  const bagian: string[] = []
  let kini = ''
  let batas = 75
  for (const ch of baris) {
    if (Buffer.byteLength(kini + ch) > batas) { bagian.push(kini); kini = ''; batas = 74 }
    kini += ch
  }
  bagian.push(kini)
  return bagian.join('\r\n ')
}

const ymd = (iso: string): string => iso.replaceAll('-', '')
const tambahHari = (iso: string, n: number): string => keIso(new Date(keDate(iso).getTime() + n * 86_400_000))
const stampUtc = (d: Date): string => `${d.toISOString().slice(0, 19).replaceAll('-', '').replaceAll(':', '')}Z`
/** Menit WIB pada tanggal tertentu menjadi stempel UTC (WIB = UTC+7). */
const wibKeUtc = (tanggal: string, menit: number): string => stampUtc(new Date(keDate(tanggal).getTime() + menit * 60_000 - 7 * 3_600_000))

export function buatIcs(namaKalender: string, acara: AcaraIcs[], sekarang: Date = new Date()): string {
  const baris: string[] = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GKJ Jakarta//Kalender Jemaat//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${escapeIcs(namaKalender)}`, 'X-WR-TIMEZONE:Asia/Jakarta']
  for (const a of acara) {
    baris.push('BEGIN:VEVENT', `UID:${a.uid}`, `DTSTAMP:${stampUtc(sekarang)}`)
    if (a.seharian) {
      baris.push(`DTSTART;VALUE=DATE:${ymd(a.seharian.mulai)}`, `DTEND;VALUE=DATE:${ymd(tambahHari(a.seharian.selesai, 1))}`)
    } else if (a.berjam) {
      baris.push(`DTSTART:${wibKeUtc(a.berjam.tanggal, a.berjam.mulaiMenit)}`, `DTEND:${wibKeUtc(a.berjam.tanggal, a.berjam.selesaiMenit)}`)
    }
    baris.push(`SUMMARY:${escapeIcs(a.judul)}`)
    if (a.lokasi) baris.push(`LOCATION:${escapeIcs(a.lokasi)}`)
    baris.push(`STATUS:${a.status}`, 'END:VEVENT')
  }
  baris.push('END:VCALENDAR')
  return `${baris.map(lipatBaris).join('\r\n')}\r\n`
}

