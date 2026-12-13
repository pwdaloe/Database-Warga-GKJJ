import { afterEach, describe, expect, it, vi } from 'vitest'
import { ambilHalaman } from './data'

afterEach(() => vi.unstubAllGlobals())

describe('ambilHalaman', () => {
  it.each(['../etc/passwd', 'HURUF-BESAR', 'a b', '', 'x'.repeat(61), 'akhir-', '-awal', 'a--b'])('alamat tidak sah "%s" tidak diteruskan ke API', async (slug) => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    expect(await ambilHalaman(slug)).toBe('tidak-ada')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('alamat sah diteruskan dan 404 menjadi tidak-ada', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 404 }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await ambilHalaman('jam-pelayanan-kantor')).toBe('tidak-ada')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('API tidak dapat dihubungi menjadi null (bukan tidak-ada)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    expect(await ambilHalaman('jam-pelayanan-kantor')).toBeNull()
  })
})
