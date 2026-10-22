import type { Lang } from '../types'

export const LOCALE: Record<Lang, string> = { en: 'en-MY', ms: 'ms-MY', zh: 'zh-CN' }

const pad = (n: number) => String(n).padStart(2, '0')

export const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
export const dayKey = (d: Date) => `${monthKey(d)}-${pad(d.getDate())}`

export function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1)
}

export function daysInMonth(key: string) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

export function parseMonth(key: string) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1)
}

export function formatMonth(key: string, lang: Lang, style: 'short' | 'long' = 'short') {
  return parseMonth(key).toLocaleDateString(LOCALE[lang], { month: style, year: style === 'long' ? 'numeric' : undefined })
}

export function formatDate(iso: string, lang: Lang, withTime = false) {
  const d = new Date(iso)
  return d.toLocaleDateString(LOCALE[lang], {
    day: 'numeric',
    month: 'short',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  })
}

export function formatNumber(n: number, lang: Lang, digits = 0) {
  return n.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function formatRM(n: number, lang: Lang) {
  return `RM${formatNumber(n, lang, 2)}`
}

export const uid = () => Math.random().toString(36).slice(2, 10)
