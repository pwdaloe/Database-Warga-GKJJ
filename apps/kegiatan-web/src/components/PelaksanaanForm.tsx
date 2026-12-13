'use client'

import { useState } from 'react'
import { pesanGalat } from '@/lib/api'
import { type FormPelaksanaan, LUAR_GEREJA, kePermintaanPelaksanaan } from '@/lib/jadwal'
import type { Ruangan, UnitRingkas } from '@/lib/tipe'
import { PilihVisibilitas } from '@/components/PilihVisibilitas'
import { Bidang, Input, Kartu, Pemberitahuan, Select, Textarea, Tombol } from '@/components/ui'

/** Formulir kegiatan berjam (kebaktian atau kegiatan lain). Bentrok ruang ditolak server dan pesannya ditampilkan di sini. */
export function PelaksanaanForm({ judul, awal, ruangan, unit, simpan, batal }: { judul: string; awal: FormPelaksanaan; ruangan: Ruangan[]; unit: UnitRingkas[]; simpan: (body: Record<string, unknown>) => Promise<void>; batal: () => void }) {
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const ubah = <K extends keyof FormPelaksanaan>(k: K, v: FormPelaksanaan[K]) => setF((x) => ({ ...x, [k]: v }))
  const luar = f.ruanganId === LUAR_GEREJA || f.ruanganId === ''

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    const r = kePermintaanPelaksanaan(f)
    if ('galat' in r) return setGalat(r.galat)
    setSibuk(true); setGalat('')
    try { await simpan(r.body) } catch (err) { setGalat(pesanGalat(err)) } finally { setSibuk(false) }
  }

  return (
    <Kartu judul={judul}>
      <form onSubmit={kirim} className="space-y-3">
        <Bidang label="Nama kegiatan" wajib><Input value={f.nama} onChange={(e) => ubah('nama', e.target.value)} required minLength={2} maxLength={200} autoFocus /></Bidang>
        <div className="grid gap-3 sm:grid-cols-3">
          <Bidang label="Tanggal" wajib><Input type="date" value={f.tanggal} onChange={(e) => ubah('tanggal', e.target.value)} required /></Bidang>
          <Bidang label="Jam mulai" wajib><Input type="time" value={f.jamMulai} onChange={(e) => ubah('jamMulai', e.target.value)} required /></Bidang>
          <Bidang label="Jam selesai" wajib><Input type="time" value={f.jamSelesai} min={f.jamMulai} onChange={(e) => ubah('jamSelesai', e.target.value)} required /></Bidang>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Bidang label="Tempat" wajib>
            <Select value={f.ruanganId || LUAR_GEREJA} onChange={(e) => ubah('ruanganId', e.target.value)}>
              {ruangan.filter((r) => r.aktif || String(r.id) === f.ruanganId).map((r) => <option key={r.id} value={r.id}>{r.nama}{r.aktif ? '' : ' (nonaktif)'}</option>)}
              <option value={LUAR_GEREJA}>Di luar gereja</option>
            </Select>
          </Bidang>
          {luar && <Bidang label="Nama tempat di luar gereja" wajib><Input value={f.tempatLain} onChange={(e) => ubah('tempatLain', e.target.value)} maxLength={200} /></Bidang>}
          <Bidang label="Penyelenggara (unit)" petunjuk="Opsional."><Select value={f.unitId} onChange={(e) => ubah('unitId', e.target.value)}><option value="">Tidak dicantumkan</option>{unit.map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}</Select></Bidang>
          <Bidang label="Status"><Select value={f.status} onChange={(e) => ubah('status', e.target.value as FormPelaksanaan['status'])}><option value="TERKONFIRMASI">Terkonfirmasi</option><option value="TENTATIF">Tentatif</option><option value="DIBATALKAN">Dibatalkan</option></Select></Bidang>
        </div>
        <Bidang label="Pengkhotbah / pelayan firman" petunjuk="Opsional. Tampil di portal jemaat (mis. Pdt. Nama, S.Th.). Untuk kebaktian rutin, lebih cepat diisi sekaligus lewat panel Pelayan firman di tab Pekan."><Input value={f.pelayan} onChange={(e) => ubah('pelayan', e.target.value)} maxLength={200} /></Bidang>
        <PilihVisibilitas nilai={f.visibilitas} ubah={(v) => ubah('visibilitas', v)} />
        <Bidang label="Keterangan"><Textarea value={f.keterangan} onChange={(e) => ubah('keterangan', e.target.value)} maxLength={3000} /></Bidang>
        {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
        <div className="flex gap-2"><Tombol type="submit" sibuk={sibuk}>Simpan</Tombol><Tombol type="button" varian="hantu" onClick={batal}>Batal</Tombol></div>
      </form>
    </Kartu>
  )
}
