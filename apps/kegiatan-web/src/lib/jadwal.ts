import type { JadwalRutin, Pelaksanaan, Visibilitas } from './tipe'
import { NAMA_BULAN } from './kalender'

export const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const
export const JENIS_LABEL = { IBADAH_UMUM: 'Ibadah umum', IBADAH_KATEGORIAL: 'Kebaktian kategorial', LAINNYA: 'Lainnya' } as const
const HARI_MS = 86_400_000
const tambah = (s: string, n: number): string => new Date(new Date(`${s}T00:00:00Z`).getTime() + n * HARI_MS).toISOString().slice(0, 10)

/** Minggu pada atau sebelum tanggal itu (pekan dimulai Minggu). */
export const awalPekan = (s: string): string => tambah(s, -new Date(`${s}T00:00:00Z`).getUTCDay())
export const geserPekan = (awal: string, n: number): string => tambah(awal, n * 7)
export const hariPekan = (awal: string): string[] => Array.from({ length: 7 }, (_, i) => tambah(awal, i))

/** "3–9 Januari 2027", "28 Februari – 6 Maret 2027", atau melewati tahun. */
export function labelPekan(awal: string): string {
  const akhir = tambah(awal, 6)
  const [a, b] = [new Date(`${awal}T00:00:00Z`), new Date(`${akhir}T00:00:00Z`)]
  const [ta, tb] = [a.getUTCFullYear(), b.getUTCFullYear()]
  const [ba, bb] = [NAMA_BULAN[a.getUTCMonth()]!, NAMA_BULAN[b.getUTCMonth()]!]
  if (ta !== tb) return `${a.getUTCDate()} ${ba} ${ta} – ${b.getUTCDate()} ${bb} ${tb}`
  if (a.getUTCMonth() !== b.getUTCMonth()) return `${a.getUTCDate()} ${ba} – ${b.getUTCDate()} ${bb} ${tb}`
  return `${a.getUTCDate()}–${b.getUTCDate()} ${bb} ${tb}`
}

export const namaHari = (s: string): string => NAMA_HARI[new Date(`${s}T00:00:00Z`).getUTCDay()]!
export const tempatTeks = (p: Pick<Pelaksanaan, 'ruangan' | 'tempatLain'>): string => p.ruangan?.nama ?? (p.tempatLain ? `${p.tempatLain} (luar gereja)` : 'Tempat belum diisi')

// ── Formulir kegiatan berjam ─────────────────────────────────

export interface FormPelaksanaan { nama: string; tanggal: string; jamMulai: string; jamSelesai: string; ruanganId: string; tempatLain: string; unitId: string; status: 'TERKONFIRMASI' | 'TENTATIF' | 'DIBATALKAN'; keterangan: string; visibilitas: Visibilitas; pelayan: string }
export const LUAR_GEREJA = 'luar'

export const formPelaksanaanBaru = (tanggal: string, ruanganId = ''): FormPelaksanaan => ({ nama: '', tanggal, jamMulai: '', jamSelesai: '', ruanganId, tempatLain: '', unitId: '', status: 'TERKONFIRMASI', keterangan: '', visibilitas: 'INTERNAL', pelayan: '' })
export const formDariPelaksanaan = (p: Pelaksanaan): FormPelaksanaan => ({
  nama: p.nama, tanggal: p.tanggal, jamMulai: p.jamMulai, jamSelesai: p.jamSelesai, ruanganId: p.ruangan ? String(p.ruangan.id) : LUAR_GEREJA, tempatLain: p.tempatLain ?? '', unitId: p.unit ? String(p.unit.id) : '', status: p.status, keterangan: p.keterangan ?? '', visibilitas: p.visibilitas, pelayan: p.pelayan ?? '',
})

export function kePermintaanPelaksanaan(f: FormPelaksanaan): { body: Record<string, unknown> } | { galat: string } {
  if (f.nama.trim().length < 2) return { galat: 'Nama minimal 2 huruf.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.tanggal)) return { galat: 'Isi tanggal.' }
  if (!/^\d{2}:\d{2}$/.test(f.jamMulai) || !/^\d{2}:\d{2}$/.test(f.jamSelesai)) return { galat: 'Isi jam mulai dan jam selesai.' }
  if (f.jamSelesai <= f.jamMulai) return { galat: 'Jam selesai harus sesudah jam mulai.' }
  const luar = f.ruanganId === LUAR_GEREJA || f.ruanganId === ''
  if (luar && f.tempatLain.trim() === '') return { galat: 'Pilih ruangan, atau isi tempat di luar gereja.' }
  return { body: { nama: f.nama.trim(), tanggal: f.tanggal, jamMulai: f.jamMulai, jamSelesai: f.jamSelesai, ruanganId: luar ? null : Number(f.ruanganId), tempatLain: luar ? f.tempatLain.trim() : null, unitId: f.unitId ? Number(f.unitId) : null, status: f.status, keterangan: f.keterangan.trim(), visibilitas: f.visibilitas, pelayan: f.pelayan.trim() } }
}

// ── Formulir jadwal rutin ────────────────────────────────────

export interface FormRutin { nama: string; jenis: 'IBADAH_UMUM' | 'IBADAH_KATEGORIAL' | 'LAINNYA'; hari: string; jamMulai: string; durasiMenit: string; ruanganId: string; unitId: string; berlakuDari: string; berlakuSampai: string; aktif: boolean; siaran: boolean }
export const formRutinBaru = (berlakuDari: string): FormRutin => ({ nama: '', jenis: 'IBADAH_KATEGORIAL', hari: '0', jamMulai: '', durasiMenit: '60', ruanganId: '', unitId: '', berlakuDari, berlakuSampai: '', aktif: true, siaran: false })
export const formDariRutin = (j: JadwalRutin): FormRutin => ({ nama: j.nama, jenis: j.jenis, hari: String(j.hari), jamMulai: j.jamMulai, durasiMenit: String(j.durasiMenit), ruanganId: String(j.ruangan.id), unitId: j.unit ? String(j.unit.id) : '', berlakuDari: j.berlakuDari, berlakuSampai: j.berlakuSampai ?? '', aktif: j.aktif, siaran: j.siaran })

export function kePermintaanRutin(f: FormRutin, urutan: number): { body: Record<string, unknown> } | { galat: string } {
  if (f.nama.trim().length < 2) return { galat: 'Nama minimal 2 huruf.' }
  if (!/^\d{2}:\d{2}$/.test(f.jamMulai)) return { galat: 'Isi jam mulai.' }
  const durasi = Number(f.durasiMenit)
  if (!Number.isInteger(durasi) || durasi < 15 || durasi > 600) return { galat: 'Durasi harus 15 sampai 600 menit.' }
  const [jj, mm] = f.jamMulai.split(':').map(Number)
  if (jj! * 60 + mm! + durasi > 1440) return { galat: 'Kebaktian tidak boleh melewati tengah malam.' }
  if (!f.ruanganId) return { galat: 'Pilih ruangan.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.berlakuDari)) return { galat: 'Isi tanggal mulai berlaku.' }
  if (f.berlakuSampai && f.berlakuSampai < f.berlakuDari) return { galat: 'Berlaku sampai tidak boleh sebelum berlaku dari.' }
  return { body: { nama: f.nama.trim(), jenis: f.jenis, hari: Number(f.hari), jamMulai: f.jamMulai, durasiMenit: durasi, ruanganId: Number(f.ruanganId), unitId: f.unitId ? Number(f.unitId) : null, berlakuDari: f.berlakuDari, berlakuSampai: f.berlakuSampai || null, aktif: f.aktif, siaran: f.siaran, urutan } }
}

// ── Pelayan firman sepekan ───────────────────────────────────

/** Kebaktian rutin (dari jadwal rutin) yang tidak dibatalkan: yang perlu diisi pengkhotbahnya tiap pekan. Urut tanggal lalu jam. */
export const kebaktianUntukPelayan = (daftar: Pelaksanaan[]): Pelaksanaan[] =>
  daftar.filter((p) => p.jadwalRutinId !== null && p.status !== 'DIBATALKAN').sort((a, b) => (a.tanggal + a.jamMulai).localeCompare(b.tanggal + b.jamMulai) || a.id - b.id)

/** Hanya yang berubah dari nilai tersimpan yang dikirim. */
export function perubahanPelayan(daftar: Pelaksanaan[], isian: Record<number, string>): Array<{ id: number; pelayan: string | null }> {
  return daftar
    .filter((p) => isian[p.id] !== undefined && isian[p.id]!.trim() !== (p.pelayan ?? ''))
    .map((p) => ({ id: p.id, pelayan: isian[p.id]!.trim() || null }))
}
