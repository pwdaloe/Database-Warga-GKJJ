'use client'

import { useState } from 'react'
import { pesanGalat } from '@/lib/api'
import { type FormRutin, JENIS_LABEL, NAMA_HARI, kePermintaanRutin } from '@/lib/jadwal'
import type { Ruangan, UnitRingkas } from '@/lib/tipe'
import { Bidang, Input, Kartu, Pemberitahuan, Select, Tombol } from '@/components/ui'

/** Formulir templat jadwal rutin mingguan. Mengubah templat tidak mengubah kebaktian yang sudah dibuat. */
export function RutinForm({ judul, awal, urutan, ruangan, unit, simpan, batal }: { judul: string; awal: FormRutin; urutan: number; ruangan: Ruangan[]; unit: UnitRingkas[]; simpan: (body: Record<string, unknown>) => Promise<void>; batal: () => void }) {
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const ubah = <K extends keyof FormRutin>(k: K, v: FormRutin[K]) => setF((x) => ({ ...x, [k]: v }))

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    const r = kePermintaanRutin(f, urutan)
    if ('galat' in r) return setGalat(r.galat)
    setSibuk(true); setGalat('')
    try { await simpan(r.body) } catch (err) { setGalat(pesanGalat(err)) } finally { setSibuk(false) }
  }

  return (
    <Kartu judul={judul}>
      <form onSubmit={kirim} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Bidang label="Nama" wajib><Input value={f.nama} onChange={(e) => ubah('nama', e.target.value)} required minLength={2} maxLength={120} autoFocus /></Bidang>
          <Bidang label="Jenis"><Select value={f.jenis} onChange={(e) => ubah('jenis', e.target.value as FormRutin['jenis'])}>{Object.entries(JENIS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Bidang>
          <Bidang label="Hari"><Select value={f.hari} onChange={(e) => ubah('hari', e.target.value)}>{NAMA_HARI.map((h, i) => <option key={h} value={i}>{h}</option>)}</Select></Bidang>
          <Bidang label="Jam mulai (WIB)" wajib><Input type="time" value={f.jamMulai} onChange={(e) => ubah('jamMulai', e.target.value)} required /></Bidang>
          <Bidang label="Durasi (menit)" petunjuk="Dipakai untuk jam selesai dan pemeriksaan bentrok." wajib><Input inputMode="numeric" value={f.durasiMenit} onChange={(e) => ubah('durasiMenit', e.target.value)} required /></Bidang>
          <Bidang label="Ruangan" wajib><Select value={f.ruanganId} onChange={(e) => ubah('ruanganId', e.target.value)} required><option value="">Pilih ruangan</option>{ruangan.filter((r) => r.aktif || String(r.id) === f.ruanganId).map((r) => <option key={r.id} value={r.id}>{r.nama}{r.aktif ? '' : ' (nonaktif)'}</option>)}</Select></Bidang>
          <Bidang label="Unit penyelenggara" petunjuk="Opsional (mis. Komisi Anak)."><Select value={f.unitId} onChange={(e) => ubah('unitId', e.target.value)}><option value="">Tidak dicantumkan</option>{unit.map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}</Select></Bidang>
          <div className="grid grid-cols-2 gap-3">
            <Bidang label="Berlaku dari" wajib><Input type="date" value={f.berlakuDari} onChange={(e) => ubah('berlakuDari', e.target.value)} required /></Bidang>
            <Bidang label="Berlaku sampai" petunjuk="Kosong = seterusnya."><Input type="date" value={f.berlakuSampai} min={f.berlakuDari} onChange={(e) => ubah('berlakuSampai', e.target.value)} /></Bidang>
          </div>
        </div>
        <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={f.aktif} onChange={(e) => ubah('aktif', e.target.checked)} className="h-5 w-5" />Jadwal aktif (ikut dibuat saat menyusun kebaktian)</label>
        <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={f.siaran} onChange={(e) => ubah('siaran', e.target.checked)} className="h-5 w-5" />Disiarkan langsung (live streaming); portal jemaat menandai kebaktian ini</label>
        <Pemberitahuan>Mengubah jadwal rutin hanya berlaku untuk kebaktian yang dibuat sesudahnya. Kebaktian yang sudah ada diubah satu per satu di tab Pekan.</Pemberitahuan>
        {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
        <div className="flex gap-2"><Tombol type="submit" sibuk={sibuk}>Simpan</Tombol><Tombol type="button" varian="hantu" onClick={batal}>Batal</Tombol></div>
      </form>
    </Kartu>
  )
}
