import { describe, it, expect } from 'vitest'
import { galatDariBlob, namaDariHeader } from './unduh'
import { pesanGalat } from './api'

describe('namaDariHeader', () => {
  it('mengambil nama berkas, dengan atau tanpa tanda kutip', () => {
    expect(namaDariHeader('attachment; filename="kegiatan-2027-20261215.xlsx"', 'x.xlsx')).toBe('kegiatan-2027-20261215.xlsx')
    expect(namaDariHeader('attachment; filename=laporan.xlsx', 'x.xlsx')).toBe('laporan.xlsx')
  })
  it('memakai nama bawaan bila header kosong', () => {
    expect(namaDariHeader(undefined, 'kegiatan.xlsx')).toBe('kegiatan.xlsx')
    expect(namaDariHeader('attachment', 'kegiatan.xlsx')).toBe('kegiatan.xlsx')
  })
})

describe('galatDariBlob', () => {
  it('mengubah isi galat berupa Blob menjadi JSON agar pesan server terbaca', async () => {
    const e = { response: { data: new Blob([JSON.stringify({ success: false, error: 'Anda hanya dapat mengekspor kegiatan unit Anda sendiri.' })]) } }
    await galatDariBlob(e)
    expect(pesanGalat(e)).toBe('Anda hanya dapat mengekspor kegiatan unit Anda sendiri.')
  })
  it('isi bukan JSON → pakai pesan bawaan; galat tanpa respons dibiarkan', async () => {
    const e = { response: { data: new Blob(['<html>502</html>']) } }
    await galatDariBlob(e)
    expect(pesanGalat(e, 'Gagal mengunduh.')).toBe('Gagal mengunduh.')
    const tanpa = new Error('Network Error')
    expect(await galatDariBlob(tanpa)).toBe(tanpa)
  })
})
