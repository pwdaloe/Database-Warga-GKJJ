import type { SVGProps } from 'react'

const dasar = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
type P = SVGProps<SVGSVGElement>

export const Home = (p: P) => <svg {...dasar} {...p}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>
export const Church = (p: P) => <svg {...dasar} {...p}><path d="M12 2v4M10 4h4M12 6l6 4v11H6V10zM10 21v-5h4v5" /></svg>
export const CalendarDays = (p: P) => <svg {...dasar} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
export const Pin = (p: P) => <svg {...dasar} {...p}><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
export const Clock = (p: P) => <svg {...dasar} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
export const FileText = (p: P) => <svg {...dasar} {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg>
export const Play = (p: P) => <svg {...dasar} {...p}><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l6-3.5z" /></svg>
export const Info = (p: P) => <svg {...dasar} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
