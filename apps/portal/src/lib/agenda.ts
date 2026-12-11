import type { Acara, Penanda } from './tipe'
import { tambahHari } from './tanggal'

export interface HariAgenda { tanggal: string; acara: Acara[]; penanda: Penanda[] }
export type Saringan = 'semua' | 'ibadah' | 'kegiatan'

export const saringanValid = (s: unknown): Saringan => (s === 'ibadah' || s === 'kegiatan' ? s : 'semua')
export const adalahIbadah = (a: Acara): boolean => a.jenis !== 'KEGIATAN'

/** Kelompokkan per hari; hari tanpa acara dan tanpa penanda tidak ditampilkan. Penanda rentang muncul di setiap harinya. */
export function kelompokkanPerHari(acara: Acara[], penanda: Penanda[], dari: string, sampai: string, saringan: Saringan = 'semua'): HariAgenda[] {
  const peta = new Map<string, HariAgenda>()
  const hari = (t: string): HariAgenda => {
    let h = peta.get(t)
    if (!h) { h = { tanggal: t, acara: [], penanda: [] }; peta.set(t, h) }
    return h
  }
  for (const a of acara) {
    if (a.tanggal < dari || a.tanggal > sampai) continue
    if (saringan === 'ibadah' && !adalahIbadah(a)) continue
    if (saringan === 'kegiatan' && adalahIbadah(a)) continue
    hari(a.tanggal).acara.push(a)
  }
  if (saringan !== 'kegiatan') {
    for (const p of penanda) {
      for (let t = p.mulai < dari ? dari : p.mulai; t <= p.selesai && t <= sampai; t = tambahHari(t, 1)) hari(t).penanda.push(p)
    }
  }
  const urutJam = (a: Acara, b: Acara): number => a.jamMulai.localeCompare(b.jamMulai) || a.id - b.id
  return [...peta.values()].filter((h) => h.acara.length > 0 || h.penanda.length > 0).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map((h) => ({ ...h, acara: [...h.acara].sort(urutJam) }))
}

/** Penanda yang jatuh pada tanggal tertentu (untuk titik di kisi bulan). */
export const penandaPadaTanggal = (penanda: Penanda[], iso: string): Penanda[] => penanda.filter((p) => p.mulai <= iso && iso <= p.selesai)
