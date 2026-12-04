import { keDate, keIso, selisihHari } from './kalender.js'

/** Jam dalam menit sejak tengah malam. "06:30" = 390. */
const POLA_JAM = /^([01]\d|2[0-3]):[0-5]\d$/
export const jamValid = (s: string): boolean => POLA_JAM.test(s)
export const jamKeMenit = (s: string): number => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5))
export const menitKeJam = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export interface Rentang { mulai: number; selesai: number }
/** Setengah terbuka [mulai, selesai): kebaktian yang berakhir pukul 08.00 tidak bentrok dengan yang mulai pukul 08.00. */
export const tumpangTindih = (a: Rentang, b: Rentang): boolean => a.mulai < b.selesai && b.mulai < a.selesai

/** Semua tanggal berhari-minggu `hari` (0 = Minggu) dalam [dari, sampai], urut naik. */
export function tanggalBerhari(dari: string, sampai: string, hari: number): string[] {
  const hasil: string[] = []
  const n = selisihHari(dari, sampai)
  const mulaiHari = keDate(dari).getUTCDay()
  for (let i = (hari - mulaiHari + 7) % 7; i <= n; i += 7) hasil.push(keIso(new Date(keDate(dari).getTime() + i * 86_400_000)))
  return hasil
}

export interface TemplatJadwal {
  id: number
  nama: string
  hari: number
  mulaiMenit: number
  durasiMenit: number
  ruanganId: number
  unitId: number | null
  berlakuDari: string
  berlakuSampai: string | null
  aktif: boolean
  ruanganAktif: boolean
}
export interface Terpakai { ruanganId: number; tanggal: string; mulai: number; selesai: number; nama: string }
export interface KandidatBaru { jadwalRutinId: number; tanggal: string; nama: string; mulaiMenit: number; selesaiMenit: number; ruanganId: number; unitId: number | null }
export interface Dilewati { tanggal: string; nama: string; alasan: string }

/**
 * Menyusun kebaktian yang perlu dibuat dari templat mingguan untuk [dari, sampai].
 * Idempoten: pasangan (jadwal, tanggal) yang sudah ada (termasuk yang dibatalkan atau diubah manual) tidak disentuh.
 * Kandidat yang bentrok dengan yang sudah terpakai (atau dengan kandidat lain) DILEWATI dan dilaporkan, bukan ditimpa.
 */
export function rencanakanPelaksanaan(p: { templat: TemplatJadwal[]; dari: string; sampai: string; sudahAda: Set<string>; terpakai: Terpakai[] }): { baru: KandidatBaru[]; sudahAda: number; dilewati: Dilewati[] } {
  const baru: KandidatBaru[] = []
  const dilewati: Dilewati[] = []
  let sudahAda = 0
  const dipakai = [...p.terpakai]
  const urut = [...p.templat].filter((t) => t.aktif).sort((a, b) => a.mulaiMenit - b.mulaiMenit || a.id - b.id)
  const semua: Array<{ t: TemplatJadwal; tanggal: string }> = []
  for (const t of urut) {
    const dari = t.berlakuDari > p.dari ? t.berlakuDari : p.dari
    const sampai = t.berlakuSampai && t.berlakuSampai < p.sampai ? t.berlakuSampai : p.sampai
    if (dari > sampai) continue
    for (const tanggal of tanggalBerhari(dari, sampai, t.hari)) semua.push({ t, tanggal })
  }
  semua.sort((a, b) => (a.tanggal < b.tanggal ? -1 : a.tanggal > b.tanggal ? 1 : a.t.mulaiMenit - b.t.mulaiMenit || a.t.id - b.t.id))
  for (const { t, tanggal } of semua) {
    if (p.sudahAda.has(`${t.id}|${tanggal}`)) { sudahAda += 1; continue }
    if (!t.ruanganAktif) { dilewati.push({ tanggal, nama: t.nama, alasan: 'Ruangan nonaktif' }); continue }
    const r = { mulai: t.mulaiMenit, selesai: t.mulaiMenit + t.durasiMenit }
    const lawan = dipakai.find((x) => x.ruanganId === t.ruanganId && x.tanggal === tanggal && tumpangTindih(r, { mulai: x.mulai, selesai: x.selesai }))
    if (lawan) { dilewati.push({ tanggal, nama: t.nama, alasan: `Bentrok dengan ${lawan.nama} (${menitKeJam(lawan.mulai)}-${menitKeJam(lawan.selesai)})` }); continue }
    baru.push({ jadwalRutinId: t.id, tanggal, nama: t.nama, mulaiMenit: r.mulai, selesaiMenit: r.selesai, ruanganId: t.ruanganId, unitId: t.unitId })
    dipakai.push({ ruanganId: t.ruanganId, tanggal, mulai: r.mulai, selesai: r.selesai, nama: t.nama })
  }
  return { baru, sudahAda, dilewati }
}
