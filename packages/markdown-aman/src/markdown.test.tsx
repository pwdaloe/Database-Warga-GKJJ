import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MarkdownAman, hrefAman, parseInline, parseMarkdown } from './index'

const html = (t: string) => renderToStaticMarkup(<MarkdownAman teks={t} />)

describe('hrefAman', () => {
  it('menerima https, tel, mailto, dan jalur satu situs', () => {
    for (const u of ['https://www.gkjjakarta.org', 'https://maps.app.goo.gl/abc?x=1', 'tel:+62811102164', 'tel:0811-1021-642', 'mailto:gkjjkt@bitnet.net.id', '/info/jam-kantor', '/dokumen?k=WARTA']) expect(hrefAman(u)).toBe(u)
  })
  it('menolak skema berbahaya dan bentuk akal-akalan', () => {
    for (const u of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'data:text/html,<script>', 'vbscript:x', 'http://a.com', '//evil.com', '/\\evil.com', 'https://user:pw@a.com', 'https://localhost', 'https://a.com/"onmouseover="x', 'https://a.com/<x>', 'file:///etc/passwd', '', 'tel:abc', 'https://a.com/a b']) expect(hrefAman(u)).toBeNull()
  })
})

describe('parseInline', () => {
  it('tebal, miring, tautan, dan alamat polos (tanda baca penutup tidak ikut)', () => {
    expect(parseInline('a **b** *c* [d](https://x.id) https://y.id/z.')).toEqual([
      { t: 'text', v: 'a ' }, { t: 'b', c: [{ t: 'text', v: 'b' }] }, { t: 'text', v: ' ' }, { t: 'i', c: [{ t: 'text', v: 'c' }] }, { t: 'text', v: ' ' },
      { t: 'a', href: 'https://x.id', c: [{ t: 'text', v: 'd' }] }, { t: 'text', v: ' ' }, { t: 'a', href: 'https://y.id/z', c: [{ t: 'text', v: 'https://y.id/z' }] }, { t: 'text', v: '.' },
    ])
  })
  it('tautan beralamat tidak aman menjadi teks tanpa tautan', () => {
    expect(parseInline('[klik](javascript:alert(1))')).toEqual([{ t: 'text', v: 'klik' }, { t: 'text', v: ')' }])
    expect(JSON.stringify(parseInline('[x](data:text/html,aaa)'))).not.toContain('"a"')
  })
  it('tanda bintang tunggal dan tanda kurung biasa tidak merusak teks', () => {
    expect(parseInline('Rp 50.001, - * (misal)')).toEqual([{ t: 'text', v: 'Rp 50.001, - * (misal)' }])
  })
})

describe('parseMarkdown (struktur)', () => {
  it('judul # dan ## menjadi h2, ### menjadi h3', () => {
    const b = parseMarkdown('# A\n## B\n### C')
    expect(b.map((x) => (x.t === 'h' ? x.level : 0))).toEqual([2, 2, 3])
  })
  it('paragraf mempertahankan baris baru sebagai baris terpisah', () => {
    const [p] = parseMarkdown('Jl. Balai Pustaka\nRawamangun')
    expect(p).toMatchObject({ t: 'p' })
    expect(p!.t === 'p' && p!.baris.length).toBe(2)
  })
  it('daftar bertanda, bernomor, dan bersarang', () => {
    const [ul, ol] = parseMarkdown('- satu\n- dua\n\n1. a\n   - a1\n   - a2\n2. b')
    expect(ul).toMatchObject({ t: 'ul' })
    expect(ol).toMatchObject({ t: 'ol' })
    if (ol?.t !== 'ol') throw new Error('bukan daftar bernomor')
    expect(ol.items).toHaveLength(2)
    expect(ol.items[0]!.sub).toMatchObject({ t: 'ul' })
  })
  it('masukan kosong, aneh, atau sangat panjang tidak melempar galat', () => {
    expect(parseMarkdown('')).toEqual([])
    expect(() => parseMarkdown('\u0000\n>\n- \n#\n*\n```\n' + '> '.repeat(500))).not.toThrow()
    expect(parseMarkdown('x\n\n'.repeat(5000)).length).toBeLessThanOrEqual(500)
  })
})

describe('MarkdownAman (keluaran HTML)', () => {
  it('HTML mentah di-escape, bukan dijalankan', () => {
    const h = html('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n<a href="javascript:alert(1)">x</a>')
    expect(h).not.toContain('<script')
    expect(h).not.toContain('<img')
    expect(h).toContain('&lt;script&gt;')
    expect(h.match(/<a /g)).toBeNull()
  })
  it('tautan luar membuka tab baru dengan rel aman; tel tanpa target', () => {
    const h = html('[situs](https://www.gkjjakarta.org) dan [telp](tel:0214893435)')
    expect(h).toContain('href="https://www.gkjjakarta.org" target="_blank" rel="noopener noreferrer"')
    expect(h).toContain('<a href="tel:0214893435">telp</a>')
  })
  it('tautan berbahaya dalam Markdown tidak menjadi elemen a', () => {
    for (const mdUrl of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=', 'http://a.com', '//evil.com']) expect(html(`[x](${mdUrl})`)).not.toContain('<a ')
  })
  it('merender struktur dasar', () => {
    const h = html('## Jam\n- Selasa **09.00**\n- Minggu')
    expect(h).toContain('<h2>Jam</h2>')
    expect(h).toContain('<ul><li>Selasa <strong>09.00</strong></li><li>Minggu</li></ul>')
    expect(h.startsWith('<div class="markdown-aman">')).toBe(true)
  })
})
