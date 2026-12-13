import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { HalamanInfo, PengaturanPortal } from '@/lib/info'
import type { Dashboard, Dukungan, HasilBuatJadwal, InfoVersi, JadwalRutin, Master, Pelaksanaan, PenandaKalender, ProgramDetail, ProgramRingkas, ReferensiKalender, Ruangan, TemaBulanKalender } from '@/lib/tipe'

export function useMaster(tahunId?: number) {
  return useQuery({
    queryKey: ['master', tahunId ?? 'aktif'],
    queryFn: async () => (await api.get('/master', { params: tahunId ? { tahunId } : {} })).data.data as Master,
  })
}

export function useProgramList(f: { tahunId?: number; unitId?: number; status?: string }) {
  return useQuery({
    queryKey: ['program', 'daftar', f],
    queryFn: async () => (await api.get('/program', { params: f })).data.data as ProgramRingkas[],
  })
}

export function useProgram(id: number | null) {
  return useQuery({
    queryKey: ['program', id],
    enabled: id !== null,
    queryFn: async () => (await api.get(`/program/${id}`)).data.data as ProgramDetail,
  })
}

export function useDashboard(tahunId?: number) {
  return useQuery({
    queryKey: ['dashboard', tahunId ?? 'aktif'],
    queryFn: async () => (await api.get('/dashboard/pagu', { params: tahunId ? { tahunId } : {} })).data.data as Dashboard,
  })
}

/** Aksi pada program; semua membatalkan cache daftar, detail, dan dashboard. */
export function useAksiProgram() {
  const qc = useQueryClient()
  const segarkan = () => {
    void qc.invalidateQueries({ queryKey: ['program'] })
    void qc.invalidateQueries({ queryKey: ['dashboard'] })
  }
  return {
    buat: useMutation({
      mutationFn: async (b: Record<string, unknown>) => (await api.post('/program', b)).data.data as ProgramDetail,
      onSuccess: segarkan,
    }),
    simpan: useMutation({
      mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => (await api.put(`/program/${id}`, body)).data.data as ProgramDetail,
      onSuccess: segarkan,
    }),
    ajukan: useMutation({
      mutationFn: async (id: number) => (await api.post(`/program/${id}/ajukan`)).data.data as ProgramDetail,
      onSuccess: segarkan,
    }),
    tarik: useMutation({
      mutationFn: async (id: number) => (await api.post(`/program/${id}/tarik`)).data.data as ProgramDetail,
      onSuccess: segarkan,
    }),
    hapus: useMutation({
      mutationFn: async (id: number) => (await api.delete(`/program/${id}`)).data,
      onSuccess: segarkan,
    }),
  }
}

/** Versi aplikasi dan catatan rilis (publik; dapat dipakai sebelum login). */
export function useVersi() {
  return useQuery({
    queryKey: ['versi'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => (await api.get('/versi')).data.data as InfoVersi,
  })
}

/** Publik (tanpa login): nomor WhatsApp pusat bantuan untuk tombol masukan pada Panduan. */
export function useDukunganPublik() {
  return useQuery({
    queryKey: ['dukungan-publik'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => (await api.get('/versi/dukungan')).data.data as Dukungan,
  })
}

export function useRuangan() {
  return useQuery({
    queryKey: ['ruangan'],
    queryFn: async () => {
      const r = (await api.get('/ruangan')).data as { data: Ruangan[]; meta: { bolehKelola: boolean } }
      return { daftar: r.data, bolehKelola: r.meta.bolehKelola }
    },
  })
}

export function useSimpanRuangan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, body }: { id?: number; body: unknown }) =>
      (await (id ? api.put(`/ruangan/${id}`, body) : api.post('/ruangan', body))).data.data as Ruangan,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['ruangan'] }),
  })
}

export function useKalender(dari: string, sampai: string) {
  return useQuery({
    queryKey: ['kalender', dari, sampai],
    queryFn: async () => {
      const r = (await api.get('/kalender', { params: { dari, sampai } })).data as { data: { penanda: PenandaKalender[]; tema: TemaBulanKalender[] }; meta: { bolehKelola: boolean } }
      return { ...r.data, bolehKelola: r.meta.bolehKelola }
    },
    placeholderData: (sebelumnya) => sebelumnya, // pindah bulan tanpa layar kosong
  })
}

export function useReferensiKalender() {
  return useQuery({ queryKey: ['kalender-referensi'], queryFn: async () => (await api.get('/kalender/referensi')).data.data as ReferensiKalender, staleTime: 5 * 60_000 })
}

export function useSimpanPenanda() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, body }: { id?: number; body: unknown }) => (await (id ? api.put(`/kalender/penanda/${id}`, body) : api.post('/kalender/penanda', body))).data.data as PenandaKalender,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['kalender'] }),
  })
}

export function useHapusPenanda() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => (await api.delete(`/kalender/penanda/${id}`)).data.data,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['kalender'] }),
  })
}

export function useJadwal(dari: string, sampai: string) {
  return useQuery({
    queryKey: ['jadwal', dari, sampai],
    queryFn: async () => {
      const r = (await api.get('/jadwal', { params: { dari, sampai } })).data as { data: Pelaksanaan[]; meta: { bolehKelola: boolean } }
      return { daftar: r.data, bolehKelola: r.meta.bolehKelola }
    },
    placeholderData: (sebelumnya) => sebelumnya,
  })
}

export function useJadwalRutin() {
  return useQuery({
    queryKey: ['jadwal-rutin'],
    queryFn: async () => {
      const r = (await api.get('/jadwal/rutin')).data as { data: JadwalRutin[]; meta: { bolehKelola: boolean } }
      return { daftar: r.data, bolehKelola: r.meta.bolehKelola }
    },
  })
}

export function useSimpanPelaksanaan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, body }: { id?: number; body: unknown }) => (await (id ? api.put(`/jadwal/${id}`, body) : api.post('/jadwal', body))).data.data as Pelaksanaan,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['jadwal'] }),
  })
}

export function useSimpanPelayan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (isi: Array<{ id: number; pelayan: string | null }>) => (await api.put('/jadwal/pelayan', { isi })).data.data as { diubah: number },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['jadwal'] }),
  })
}

export function useHapusPelaksanaan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => (await api.delete(`/jadwal/${id}`)).data.data,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['jadwal'] }),
  })
}

export function useSimpanRutin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, body }: { id?: number; body: unknown }) => (await (id ? api.put(`/jadwal/rutin/${id}`, body) : api.post('/jadwal/rutin', body))).data.data as JadwalRutin,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['jadwal-rutin'] }),
  })
}

export function useBuatJadwal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (rentang: { dari: string; sampai: string }) => (await api.post('/jadwal/buat', rentang)).data.data as HasilBuatJadwal,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['jadwal'] }),
  })
}

export function useHalamanInfo() {
  return useQuery({ queryKey: ['info'], queryFn: async () => (await api.get('/info')).data.data as HalamanInfo[] })
}

export function useSimpanHalaman() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, body }: { id?: number; body: unknown }) => (await (id ? api.put(`/info/${id}`, body) : api.post('/info', body))).data.data as HalamanInfo,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['info'] }),
  })
}

export function useHapusHalaman() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => void (await api.delete(`/info/${id}`)),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['info'] }),
  })
}

export function usePengaturanPortal() {
  return useQuery({ queryKey: ['portal'], queryFn: async () => (await api.get('/info/pengaturan')).data.data as PengaturanPortal })
}

export function useSimpanPortal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: PengaturanPortal) => (await api.put('/info/pengaturan', body)).data.data as PengaturanPortal,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['portal'] }),
  })
}
