import { api } from './api'

/** Nama berkas dari header Content-Disposition; `bawaan` bila tidak ada. */
export function namaDariHeader(header: string | undefined, bawaan: string): string {
  const m = /filename="?([^";]+)"?/i.exec(header ?? '')
  return m?.[1] ?? bawaan
}

/**
 * Dengan responseType 'blob', isi galat dari server juga berupa Blob. Ubah kembali menjadi JSON
 * agar `pesanGalat` dapat menampilkan pesan aslinya (mis. 403 "hanya unit Anda sendiri").
 */
export async function galatDariBlob(e: unknown): Promise<unknown> {
  const respons = (e as { response?: { data?: unknown } })?.response
  if (respons?.data instanceof Blob) {
    try {
      respons.data = JSON.parse(await respons.data.text())
    } catch {
      respons.data = undefined
    }
  }
  return e
}

export interface FilterEkspor {
  tahunId?: number | undefined
  unitId?: number | undefined
  status?: string | undefined
}

/** Meminta berkas Excel kegiatan (cakupan ditentukan server) lalu menyimpannya lewat browser. */
export async function unduhEksporProgram(f: FilterEkspor): Promise<string> {
  const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined && v !== ''))
  let res
  try {
    res = await api.get('/program/ekspor', { params, responseType: 'blob' })
  } catch (e) {
    throw await galatDariBlob(e)
  }
  const nama = namaDariHeader(res.headers['content-disposition'] as string | undefined, 'kegiatan.xlsx')
  const url = URL.createObjectURL(res.data as Blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nama
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return nama
}
