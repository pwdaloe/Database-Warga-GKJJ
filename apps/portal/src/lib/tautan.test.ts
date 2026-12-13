import { describe, it, expect } from 'vitest'
import { tautanAman } from './tautan'

describe('tautanAman', () => {
  it('hanya https', () => {
    expect(tautanAman('https://www.youtube.com/@x/live')).toBe('https://www.youtube.com/@x/live')
    for (const u of ['javascript:alert(1)', 'http://a.com', 'data:text/html,x', '', null, undefined, 'bukan url']) expect(tautanAman(u as string)).toBeNull()
  })
})
