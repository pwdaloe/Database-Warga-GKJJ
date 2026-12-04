'use client'

import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { pesanGalat } from '@/lib/api'
import { type FormRuangan, kePermintaan } from '@/lib/ruangan'
import { Bidang, Input, Kartu, Pemberitahuan, Textarea, Tombol } from '@/components/ui'

/** Formulir tambah/ubah ruangan. Hanya nama yang wajib; sisanya dilengkapi bertahap oleh sekretariat dan kepala kantor. */
export function RuanganForm({ judul, awal, urutan, simpan, batal }: { judul: string; awal: FormRuangan; urutan: number; simpan: (body: Record<string, unknown>) => Promise<void>; batal: () => void }) {
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const ubah = <K extends keyof FormRuangan>(k: K, v: FormRuangan[K]) => setF((x) => ({ ...x, [k]: v }))
  const ubahKonf = (i: number, k: 'nama' | 'kapasitas' | 'keterangan', v: string) => setF((x) => ({ ...x, konfigurasi: x.konfigurasi.map((b, j) => (j === i ? { ...b, [k]: v } : b)) }))

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    const r = kePermintaan(f, urutan)
    if ('galat' in r) return setGalat(r.galat)
    setSibuk(true)
    setGalat('')
    try {
      await simpan(r.body)
    } catch (err) {
      setGalat(pesanGalat(err))
    } finally {
      setSibuk(false)
    }
  }

  return (
    <Kartu judul={judul}>
      <form onSubmit={kirim} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Bidang label="Nama ruangan" wajib className="sm:col-span-2"><Input value={f.nama} onChange={(e) => ubah('nama', e.target.value)} required minLength={2} maxLength={100} autoFocus /></Bidang>
          <Bidang label="Kode" petunjuk="Singkatan, opsional."><Input value={f.kode} onChange={(e) => ubah('kode', e.target.value)} maxLength={20} /></Bidang>
          <Bidang label="Lokasi" petunjuk="Gedung atau lantai." className="sm:col-span-3"><Input value={f.lokasi} onChange={(e) => ubah('lokasi', e.target.value)} maxLength={100} /></Bidang>
          <Bidang label="Luas (m²)"><Input inputMode="decimal" value={f.luasM2} onChange={(e) => ubah('luasM2', e.target.value)} placeholder="mis. 150" /></Bidang>
          <Bidang label="Kapasitas maksimum (orang)"><Input inputMode="numeric" value={f.kapasitas} onChange={(e) => ubah('kapasitas', e.target.value)} placeholder="mis. 120" /></Bidang>
        </div>

        <Bidang label="Fasilitas" petunjuk="Satu per baris, mis. Proyektor, Sound system, AC."><Textarea value={f.fasilitas} onChange={(e) => ubah('fasilitas', e.target.value)} rows={4} /></Bidang>

        <div>
          <p className="mb-1 text-sm font-medium text-gray-800">Konfigurasi ruangan</p>
          <p className="mb-2 text-xs text-gray-500">Tata ruang yang tersedia dan kapasitasnya pada tiap tata ruang, mis. Teater 120 orang, Kelas 60 orang, Meja bundar 80 orang.</p>
          <div className="space-y-2">
            {f.konfigurasi.map((k, i) => (
              <div key={i} className="grid grid-cols-[1fr_6rem_auto] gap-2 rounded-lg border p-2 sm:grid-cols-[12rem_7rem_1fr_auto]">
                <Input aria-label="Nama konfigurasi" placeholder="Nama (mis. Teater)" value={k.nama} onChange={(e) => ubahKonf(i, 'nama', e.target.value)} maxLength={60} />
                <Input aria-label="Kapasitas konfigurasi" inputMode="numeric" placeholder="Orang" value={k.kapasitas} onChange={(e) => ubahKonf(i, 'kapasitas', e.target.value)} />
                <Input aria-label="Keterangan konfigurasi" placeholder="Keterangan (opsional)" value={k.keterangan} onChange={(e) => ubahKonf(i, 'keterangan', e.target.value)} maxLength={300} className="col-span-2 sm:col-span-1" />
                <button type="button" aria-label="Hapus konfigurasi" onClick={() => setF((x) => ({ ...x, konfigurasi: x.konfigurasi.filter((_, j) => j !== i) }))} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
          <Tombol type="button" varian="sekunder" className="mt-2" onClick={() => setF((x) => ({ ...x, konfigurasi: [...x.konfigurasi, { nama: '', kapasitas: '', keterangan: '' }] }))}><Plus size={16} /> Tambah konfigurasi</Tombol>
        </div>

        <Bidang label="Deskripsi"><Textarea value={f.deskripsi} onChange={(e) => ubah('deskripsi', e.target.value)} maxLength={3000} /></Bidang>
        <Bidang label="Catatan pemakaian" petunjuk="Aturan atau pesan untuk peminjam, mis. wajib izin kantor."><Textarea value={f.catatan} onChange={(e) => ubah('catatan', e.target.value)} maxLength={3000} /></Bidang>

        <label className="flex min-h-[44px] items-center gap-2 text-sm">
          <input type="checkbox" checked={f.aktif} onChange={(e) => ubah('aktif', e.target.checked)} className="h-5 w-5" />
          Ruangan aktif (dapat dipilih sebagai tempat kegiatan)
        </label>

        {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
        <div className="flex gap-2">
          <Tombol type="submit" sibuk={sibuk}>Simpan</Tombol>
          <Tombol type="button" varian="hantu" onClick={batal}>Batal</Tombol>
        </div>
      </form>
    </Kartu>
  )
}
