import { describe, it, expect, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { InputPassword } from './ui'

afterEach(cleanup)

describe('InputPassword', () => {
  it('awalnya tersembunyi; tombol mata menampilkan lalu menyembunyikan lagi, tanpa mengirim form', () => {
    let terkirim = false
    render(<form onSubmit={(e) => { e.preventDefault(); terkirim = true }}><InputPassword aria-label="pw" defaultValue="rahasia123" /></form>)
    const input = screen.getByLabelText('pw') as HTMLInputElement
    expect(input.type).toBe('password')

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan password' }))
    expect(input.type).toBe('text')
    expect(input.value).toBe('rahasia123')
    expect(screen.getByRole('button', { name: 'Sembunyikan password' }).getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: 'Sembunyikan password' }))
    expect(input.type).toBe('password')
    expect(terkirim).toBe(false)
  })
})
