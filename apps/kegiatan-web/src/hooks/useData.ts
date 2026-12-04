import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Dashboard, Dukungan, InfoVersi, Master, ProgramDetail, ProgramRingkas, PenandaKalender, ReferensiKalender, Ruangan, TemaBulanKalender } from '@/lib/tipe'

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
