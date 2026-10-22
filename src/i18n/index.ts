import type { Lang, Localized } from '../types'
import { en, type DictKey } from './en'
import { ms } from './ms'
import { zh } from './zh'

export const DICTS = { en, ms, zh }

export const LANG_LABELS: Record<Lang, string> = { en: 'English', ms: 'Bahasa Melayu', zh: '中文' }

export type TFn = (key: DictKey, params?: Record<string, string | number>) => string

export function makeT(lang: Lang): TFn {
  const dict = DICTS[lang]
  return (key, params) => {
    const s = dict[key] ?? en[key] ?? key
    return params ? s.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`)) : s
  }
}

export const pick = (loc: Localized, lang: Lang) => loc[lang] || loc.en

export type { DictKey }
