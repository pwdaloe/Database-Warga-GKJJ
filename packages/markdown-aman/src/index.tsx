import { Fragment, type ReactNode } from 'react'
import { type Block, type Inline, parseMarkdown } from './parse'

export { hrefAman, parseInline, parseMarkdown } from './parse'
export type { Block, Inline } from './parse'

function Sebaris({ isi }: { isi: Inline[] }): ReactNode {
  return isi.map((n, i) => {
    if (n.t === 'text') return <Fragment key={i}>{n.v}</Fragment>
    if (n.t === 'b') return <strong key={i}><Sebaris isi={n.c} /></strong>
    if (n.t === 'i') return <em key={i}><Sebaris isi={n.c} /></em>
    const luar = n.href.startsWith('https:')
    return (
      <a key={i} href={n.href} {...(luar ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        <Sebaris isi={n.c} />
      </a>
    )
  })
}

function Daftar({ b }: { b: Extract<Block, { t: 'ul' | 'ol' }> }): ReactNode {
  const Tag = b.t
  return (
    <Tag>
      {b.items.map((it, i) => (
        <li key={i}>
          <Sebaris isi={it.c} />
          {it.sub && <Daftar b={it.sub as Extract<Block, { t: 'ul' | 'ol' }>} />}
        </li>
      ))}
    </Tag>
  )
}

function Blok({ b }: { b: Block }): ReactNode {
  switch (b.t) {
    case 'h': return b.level === 2 ? <h2><Sebaris isi={b.c} /></h2> : <h3><Sebaris isi={b.c} /></h3>
    case 'p': return <p>{b.baris.map((l, i) => <Fragment key={i}>{i > 0 && <br />}<Sebaris isi={l} /></Fragment>)}</p>
    case 'ul':
    case 'ol': return <Daftar b={b} />
    case 'quote': return <blockquote>{b.blok.map((x, i) => <Blok key={i} b={x} />)}</blockquote>
    case 'hr': return <hr />
  }
}

/**
 * Menampilkan teks Markdown terbatas sebagai elemen React. Tidak memakai dangerouslySetInnerHTML; HTML mentah tampil sebagai teks.
 * Gaya diberikan aplikasi pemakai lewat kelas `markdown-aman` (daftar, judul, dan tautan perlu diatur karena reset Tailwind).
 */
export function MarkdownAman({ teks, className = '' }: { teks: string; className?: string }) {
  return <div className={`markdown-aman ${className}`.trim()}>{parseMarkdown(teks).map((b, i) => <Blok key={i} b={b} />)}</div>
}
