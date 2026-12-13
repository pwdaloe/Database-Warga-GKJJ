'use client'

import { useState } from 'react'
import { pesanGalat } from '@/lib/api'
import type { PenandaKalender, ReferensiKalender, Visibilitas } from '@/lib/tipe'
import { PilihVisibilitas } from '@/components/PilihVisibilitas'
import { Bidang, Input, Kartu, Pemberitahuan, Select, Textarea, Tombol } from '@/components/ui'

export interface FormPenanda { nama: string; mulai: string; selesai: string; kategoriId: string; subkategoriId: string; warnaId: string; tentatif: boolean; keterangan: string; visibilitas: Visibilitas }

export const formPenandaBaru = (mulai: string, ref: ReferensiKalender): FormPenanda => ({
  nama: '', mulai, selesai: '', kategoriId: String(ref.kategori.find((k) => k.kode === 'gkj-jakarta')?.id ?? ref.kategori[0]?.id ?? ''), subkategoriId: String(ref.subkategori[0]?.id ?? ''), warnaId: '', tentatif: false, keterangan: '', visibilitas: 'INTERNAL',
})

export const formDariPenanda = (p: PenandaKalender): FormPenanda => ({
  nama: p.nama, mulai: p.mulai, selesai: p.selesai === p.mulai ? '' : p.selesai, kategoriId: String(p.kategori.id), subkategoriId: String(p.subkategori.id), warnaId: p.warna ? String(p.warna.id) : '', tentatif: p.statusTanggal === 'TENTATIF', keterangan: p.keterangan ?? '', visibilitas: p.visibilitas,
})

export function kePermintaanPenanda(f: FormPenanda): { body: Record<string, unknown> } | { galat: string } {
  if (f.nama.trim().length < 2) return { galat: 'Nama minimal 2 huruf.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.mulai)) return { galat: 'Isi tanggal mulai.' }
  if (f.selesai && f.selesai < f.mulai) return { galat: 'Tanggal selesai tidak boleh sebelum tanggal mulai.' }
  if (!f.kategoriId || !f.subkategoriId) return { galat: 'Pilih kategori dan subkategori.' }
  return { body: { nama: f.nama.trim(), mulai: f.mulai, selesai: f.selesai || null, kategoriId: Number(f.kategoriId), subkategoriId: Number(f.subkategoriId), warnaId: f.warnaId ? Number(f.warnaId) : null, statusTanggal: f.tentatif ? 'TENTATIF' : 'TERKONFIRMASI', keterangan: f.keterangan.trim(), visibilitas: f.visibilitas } }
}

/** Formulir penanda kalender (tanpa jam dan tanpa ruang; kegiatan berjam akan menyusul). */
export function PenandaForm({ judul, awal, ref, simpan, batal }: { judul: string; awal: FormPenanda; ref: ReferensiKalender; simpan: (body: Record<string, unknown>) => Promise<void>; batal: () => void }) {
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const ubah = <K extends keyof FormPenanda>(k: K, v: FormPenanda[K]) => setF((x) => ({ ...x, [k]: v }))

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    const r = kePermintaanPenanda(f)
    if ('galat' in r) return setGalat(r.galat)
    setSibuk(true); setGalat('')
    try { await simpan(r.body) } catch (err) { setGalat(pesanGalat(err)) } finally { setSibuk(false) }
  }

  return (
    <Kartu judul={judul}>
      <form onSubmit={kirim} className="space-y-3">
        <Bidang label="Nama" wajib><Input value={f.nama} onChange={(e) => ubah('nama', e.target.value)} required minLength={2} maxLength={200} autoFocus /></Bidang>
        <div className="grid gap-3 sm:grid-cols-2">
          <Bidang label="Tanggal mulai" wajib><Input type="date" value={f.mulai} onChange={(e) => ubah('mulai', e.target.value)} required /></Bidang>
          <Bidang label="Tanggal selesai" petunjuk="Kosongkan bila hanya satu hari."><Input type="date" value={f.selesai} min={f.mulai} onChange={(e) => ubah('selesai', e.target.value)} /></Bidang>
          <Bidang label="Kategori" wajib><Select value={f.kategoriId} onChange={(e) => ubah('kategoriId', e.target.value)}>{ref.kategori.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</Select></Bidang>
          <Bidang label="Subkategori" wajib><Select value={f.subkategoriId} onChange={(e) => ubah('subkategoriId', e.target.value)}>{ref.subkategori.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</Select></Bidang>
          <Bidang label="Warna liturgi"><Select value={f.warnaId} onChange={(e) => ubah('warnaId', e.target.value)}><option value="">Tidak dicantumkan</option>{ref.warna.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</Select></Bidang>
        </div>
        <PilihVisibilitas nilai={f.visibilitas} ubah={(v) => ubah('visibilitas', v)} />
        <Bidang label="Keterangan"><Textarea value={f.keterangan} onChange={(e) => ubah('keterangan', e.target.value)} maxLength={3000} /></Bidang>
        <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={f.tentatif} onChange={(e) => ubah('tentatif', e.target.checked)} className="h-5 w-5" />Tanggal masih tentatif (perlu dikonfirmasi)</label>
        {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
        <div className="flex gap-2"><Tombol type="submit" sibuk={sibuk}>Simpan</Tombol><Tombol type="button" varian="hantu" onClick={batal}>Batal</Tombol></div>
      </form>
    </Kartu>
  )
}
