'use client'

import { MarkdownAman } from '@gkjj/markdown-aman'
import { useState } from 'react'
import { pesanGalat } from '@/lib/api'
import { type FormHalaman, MAKS_ISI, kePermintaanHalaman, slugDariJudul } from '@/lib/info'
import { Bidang, Input, Kartu, Pemberitahuan, Textarea, Tombol } from './ui'

/** Menulis atau mengubah satu halaman info portal. Isi berupa teks Markdown sederhana dengan pratinjau persis seperti yang dilihat jemaat. */
export function HalamanInfoForm({ judul, awal, baru, simpan, batal }: { judul: string; awal: FormHalaman; baru: boolean; simpan: (body: Record<string, unknown>) => Promise<void>; batal: () => void }) {
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const ubah = <K extends keyof FormHalaman>(k: K, v: FormHalaman[K]) => setF((x) => ({ ...x, [k]: v }))
  const slugCalon = f.slug.trim() || (baru ? slugDariJudul(f.judul) : '')

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    const r = kePermintaanHalaman(f, baru)
    if ('galat' in r) return setGalat(r.galat)
    setSibuk(true); setGalat('')
    try { await simpan(r.body) } catch (err) { setGalat(pesanGalat(err)); setSibuk(false) }
  }

  return (
    <Kartu judul={judul}>
      <form onSubmit={kirim} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <Bidang label="Judul" wajib><Input value={f.judul} onChange={(e) => ubah('judul', e.target.value)} required minLength={3} maxLength={150} autoFocus /></Bidang>
          <Bidang label="Urutan" petunjuk="Kecil = di atas."><Input inputMode="numeric" value={f.urutan} onChange={(e) => ubah('urutan', e.target.value)} /></Bidang>
        </div>
        <Bidang label="Alamat halaman" petunjuk={baru ? 'Opsional; dibuat otomatis dari judul. Tidak berubah walau judul diperbaiki, agar tautan yang sudah dibagikan tetap berfungsi.' : 'Mengubahnya memutus tautan lama yang sudah dibagikan.'}>
          <Input value={f.slug} onChange={(e) => ubah('slug', e.target.value.toLowerCase())} maxLength={60} placeholder={baru ? slugDariJudul(f.judul) || 'otomatis' : ''} />
          {slugCalon && <span className="mt-1 block text-xs text-gray-500">my.gkjjakarta.org/info/{slugCalon}</span>}
        </Bidang>
        <div className="grid gap-4 lg:grid-cols-2">
          <Bidang label="Isi (Markdown)" wajib petunjuk="Judul: ## Judul. Daftar: baris diawali - atau 1. Tebal: **teks**. Tautan: [teks](https://…). Baris baru dipertahankan.">
            <Textarea rows={16} value={f.isi} onChange={(e) => ubah('isi', e.target.value)} maxLength={MAKS_ISI} className="font-mono text-sm" />
            <span className="mt-1 block text-right text-xs text-gray-500">{f.isi.length.toLocaleString('id-ID')} / {MAKS_ISI.toLocaleString('id-ID')}</span>
          </Bidang>
          <div>
            <p className="mb-1 text-sm font-medium text-gray-800">Pratinjau (seperti di portal)</p>
            <div className="min-h-[200px] rounded-lg border bg-white p-3">
              {f.isi.trim() ? <MarkdownAman teks={f.isi} /> : <p className="text-sm text-gray-400">Pratinjau tampil di sini.</p>}
            </div>
          </div>
        </div>
        <label className="flex min-h-[44px] items-center gap-3 text-sm">
          <input type="checkbox" className="h-5 w-5" checked={f.terbit} onChange={(e) => ubah('terbit', e.target.checked)} />
          Tampilkan di portal jemaat (tanpa login)
        </label>
        <Pemberitahuan nada="kuning">Isi halaman dapat dibaca siapa pun di internet. Jangan menulis data pribadi (nomor telepon perorangan, nomor rekening atas nama perorangan, nama dan kondisi kesehatan warga).</Pemberitahuan>
        {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
        <div className="flex flex-wrap gap-2"><Tombol type="submit" sibuk={sibuk}>Simpan</Tombol><Tombol type="button" varian="sekunder" onClick={batal} disabled={sibuk}>Batal</Tombol></div>
      </form>
    </Kartu>
  )
}
