import ExcelJS from 'exceljs'
import { prisma } from '../utils/prisma.js'
import { AppError } from '../middleware/errorHandler.js'
import type { PenggunaLogin } from '../middleware/auth.js'
import { cakupanDari } from '../domain/akses.js'
import { namaBerkasEkspor, susunSheetEkspor, type SheetEkspor } from '../domain/ekspor.js'
import { dashboardPagu } from './dashboard.service.js'
import { catatAudit } from './audit.service.js'
import { sertakan, serialisasiProgram, whereProgram, type FilterProgram } from './program.service.js'

const FORMAT_RUPIAH = '#,##0'

export async function bangunBerkas(sheets: SheetEkspor[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Kegiatan GKJ Jakarta'
  wb.created = new Date()
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.nama, { views: [{ state: 'frozen', ySplit: 1 }] })
    ws.addRow(s.kepala)
    for (const b of s.baris) ws.addRow(b)
    s.lebar.forEach((w, i) => { ws.getColumn(i + 1).width = w })
    s.kolomRupiah.forEach((i) => { ws.getColumn(i + 1).numFmt = FORMAT_RUPIAH })
    const kepala = ws.getRow(1)
    kepala.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    kepala.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } }
    kepala.alignment = { vertical: 'middle', wrapText: true }
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: s.kepala.length } }
  }
  return Buffer.from(await wb.xlsx.writeBuffer())
}

/**
 * Ekspor Excel seluruh kegiatan: cakupan akses SAMA dengan daftar kegiatan (pengurus UPK hanya unitnya, koordinator hanya bidangnya).
 * Draft ikut (ada kolom Status); data contoh ditandai di kolom "Data contoh".
 */
export async function eksporProgram(user: PenggunaLogin, f: FilterProgram, ip: string | null): Promise<{ berkas: Buffer; nama: string }> {
  const cak = cakupanDari(user)
  if (cak.jenis === 'kosong') throw new AppError(403, 'Anda tidak memiliki cakupan data untuk diekspor.')
  if (cak.jenis === 'unit' && f.unitId && f.unitId !== cak.unitId) throw new AppError(403, 'Anda hanya dapat mengekspor kegiatan unit Anda sendiri.')

  const tahun = f.tahunId
    ? await prisma.tahunAnggaran.findUnique({ where: { id: f.tahunId } })
    : await prisma.tahunAnggaran.findFirst({ where: { aktif: true }, orderBy: { tahun: 'desc' } })
  if (!tahun) throw new AppError(404, 'Tahun anggaran tidak ditemukan')

  const filter: FilterProgram = { ...f, tahunId: tahun.id }
  const [rows, bidang, acuan, dash] = await Promise.all([
    prisma.programKerja.findMany({ where: whereProgram(cak, filter), include: sertakan, orderBy: [{ unitId: 'asc' }, { id: 'asc' }] }),
    prisma.bidang.findMany({ select: { id: true, nama: true } }),
    prisma.acuanStrategis.findMany({ where: { tahunId: tahun.id }, select: { id: true, kode: true, nama: true } }),
    dashboardPagu(user, tahun.id),
  ])

  const sheets = susunSheetEkspor({
    programs: rows.map(serialisasiProgram),
    unitRingkas: dash.unit.filter((u) => !f.unitId || u.unitId === f.unitId),
    bidang: new Map(bidang.map((b) => [b.id, b.nama])),
    acuan: new Map(acuan.map((a) => [a.id, `${a.kode} ${a.nama}`])),
  })
  const berkas = await bangunBerkas(sheets)

  await catatAudit({
    penggunaId: user.id, aksi: 'EKSPOR', entitas: 'program',
    ringkasan: `Ekspor Excel ${rows.length} kegiatan, tahun ${tahun.tahun}${f.unitId ? `, unit ${f.unitId}` : ''}${f.status ? `, status ${f.status}` : ''}`,
    ipAddress: ip,
  })
  return { berkas, nama: namaBerkasEkspor(tahun.tahun, new Date()) }
}
