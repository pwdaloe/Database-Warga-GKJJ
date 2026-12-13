import { describe, it, expect } from 'vitest'
import { buatIcs, escapeIcs, lipatBaris, pilihTanggalIbadahBerikut, sekarangWib } from '../../src/domain/publik.js'

describe('sekarangWib', () => {
  it('mengubah UTC ke tanggal dan menit WIB, termasuk melewati tengah malam', () => {
    expect(sekarangWib(new Date('2027-02-13T23:30:00Z'))).toEqual({ tanggal: '2027-02-14', menit: 6 * 60 + 30 })
    expect(sekarangWib(new Date('2027-02-14T10:00:00Z'))).toEqual({ tanggal: '2027-02-14', menit: 17 * 60 })
  })
})

describe('pilihTanggalIbadahBerikut', () => {
  const umum = (tanggal: string, selesaiMenit: number, status = 'TERKONFIRMASI') => ({ tanggal, selesaiMenit, status, jenis: 'IBADAH_UMUM' })
  const rows = [umum('2027-02-14', 480), umum('2027-02-14', 630), umum('2027-02-14', 1110), umum('2027-02-21', 480)]

  it('hari ini dipakai selama masih ada ibadah umum yang belum selesai', () => {
    expect(pilihTanggalIbadahBerikut(rows, '2027-02-14', 17 * 60)).toBe('2027-02-14')
  })
  it('setelah ibadah terakhir hari ini selesai, menunjuk Minggu berikutnya', () => {
    expect(pilihTanggalIbadahBerikut(rows, '2027-02-14', 18 * 60 + 30)).toBe('2027-02-21')
  })
  it('hari tanpa ibadah umum (Rabu) menunjuk Minggu terdekat', () => {
    expect(pilihTanggalIbadahBerikut(rows, '2027-02-10', 600)).toBe('2027-02-14')
  })
  it('mengabaikan ibadah dibatalkan dan kebaktian kategorial', () => {
    const r = [umum('2027-02-14', 480, 'DIBATALKAN'), { tanggal: '2027-02-14', selesaiMenit: 480, status: 'TERKONFIRMASI', jenis: 'IBADAH_KATEGORIAL' }, umum('2027-02-21', 480)]
    expect(pilihTanggalIbadahBerikut(r, '2027-02-10', 0)).toBe('2027-02-21')
  })
  it('tanpa data → null', () => {
    expect(pilihTanggalIbadahBerikut([], '2027-02-10', 0)).toBeNull()
  })
})

describe('ICS', () => {
  it('meloloskan karakter khusus', () => {
    expect(escapeIcs('A, B; C\\D\nE')).toBe('A\\, B\\; C\\\\D\\nE')
    expect(escapeIcs('A\rB')).toBe('A\\nB')
  })
  it('melipat baris panjang tanpa memotong karakter UTF-8 dan setiap potongan ≤ 75 oktet', () => {
    const lipat = lipatBaris(`SUMMARY:${'é'.repeat(80)}`)
    for (const b of lipat.split('\r\n')) expect(Buffer.byteLength(b)).toBeLessThanOrEqual(75)
    expect(lipat.split('\r\n').map((b, i) => (i ? b.slice(1) : b)).join('')).toBe(`SUMMARY:${'é'.repeat(80)}`)
  })
  it('acara berjam diubah dari WIB ke UTC; seharian memakai DTEND eksklusif (hari berikutnya)', () => {
    const ics = buatIcs('GKJ Jakarta', [
      { uid: 'a@x', judul: 'Ibadah Pagi', status: 'CONFIRMED', lokasi: 'Ruang Ibadah', berjam: { tanggal: '2027-02-14', mulaiMenit: 390, selesaiMenit: 480 } },
      { uid: 'b@x', judul: 'Pekan Doa', status: 'TENTATIVE', seharian: { mulai: '2027-12-31', selesai: '2027-12-31' } },
      { uid: 'c@x', judul: 'Batal', status: 'CANCELLED', berjam: { tanggal: '2027-02-14', mulaiMenit: 60, selesaiMenit: 120 } },
    ], new Date('2027-01-01T00:00:00Z'))
    expect(ics).toContain('DTSTART:20270213T233000Z') // 06.30 WIB = 23.30 UTC hari sebelumnya
    expect(ics).toContain('DTEND:20270214T010000Z')
    expect(ics).toContain('DTSTART;VALUE=DATE:20271231')
    expect(ics).toContain('DTEND;VALUE=DATE:20280101')
    expect(ics).toContain('STATUS:TENTATIVE')
    expect(ics).toContain('STATUS:CANCELLED')
    expect(ics).toContain('LOCATION:Ruang Ibadah')
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
})
