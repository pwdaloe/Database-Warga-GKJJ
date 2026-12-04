import type { Ruangan } from './tipe'

export interface FormRuangan {
  nama: string
  kode: string
  lokasi: string
  deskripsi: string
  luasM2: string
  kapasitas: string
  fasilitas: string // satu per baris atau dipisah koma
  konfigurasi: Array<{ nama: string; kapasitas: string; keterangan: string }>
  catatan: string
  aktif: boolean
}

export const FORM_KOSONG: FormRuangan = { nama: '', kode: '', lokasi: '', deskripsi: '', luasM2: '', kapasitas: '', fasilitas: '', konfigurasi: [], catatan: '', aktif: true }

export function dariRuangan(r: Ruangan): FormRuangan {
  return {
    nama: r.nama,
    kode: r.kode ?? '',
    lokasi: r.lokasi ?? '',
    deskripsi: r.deskripsi ?? '',
    luasM2: r.luasM2 === null ? '' : String(r.luasM2),
    kapasitas: r.kapasitas === null ? '' : String(r.kapasitas),
    fasilitas: r.fasilitas.join('\n'),
    konfigurasi: (r.konfigurasi ?? []).map((k) => ({ nama: k.nama, kapasitas: k.kapasitas === null ? '' : String(k.kapasitas), keterangan: k.keterangan ?? '' })),
    catatan: r.catatan ?? '',
    aktif: r.aktif,
  }
}

/** Angka dari kolom isian; kosong = null, koma desimal Indonesia diterima ("150,5"). NaN bila bukan angka. */
export function keAngka(s: string): number | null {
  const t = s.trim().replace(',', '.')
  return t === '' ? null : Number(t)
}

export function daftarFasilitas(s: string): string[] {
  return [...new Set(s.split(/[\n,]/).map((x) => x.trim()).filter(Boolean))]
}

/** Badan permintaan API; mengembalikan pesan galat bila isian angka tidak sah. */
export function kePermintaan(f: FormRuangan, urutan: number): { body: Record<string, unknown> } | { galat: string } {
  const luas = keAngka(f.luasM2)
  const kap = keAngka(f.kapasitas)
  if (luas !== null && !(luas > 0)) return { galat: 'Luas ruangan harus berupa angka lebih dari 0.' }
  if (kap !== null && !(Number.isInteger(kap) && kap > 0)) return { galat: 'Kapasitas harus berupa bilangan bulat lebih dari 0.' }
  const konfigurasi = []
  for (const k of f.konfigurasi) {
    if (k.nama.trim() === '' && k.kapasitas.trim() === '' && k.keterangan.trim() === '') continue // baris kosong dilewati
    const kk = keAngka(k.kapasitas)
    if (k.nama.trim() === '') return { galat: 'Setiap konfigurasi ruangan harus diberi nama.' }
    if (kk !== null && !(Number.isInteger(kk) && kk > 0)) return { galat: `Kapasitas konfigurasi "${k.nama.trim()}" harus bilangan bulat lebih dari 0.` }
    konfigurasi.push({ nama: k.nama.trim(), kapasitas: kk, keterangan: k.keterangan.trim() })
  }
  return {
    body: {
      nama: f.nama.trim(), kode: f.kode.trim(), lokasi: f.lokasi.trim(), deskripsi: f.deskripsi.trim(),
      luasM2: luas, kapasitas: kap, fasilitas: daftarFasilitas(f.fasilitas), konfigurasi,
      catatan: f.catatan.trim(), urutan, aktif: f.aktif,
    },
  }
}
