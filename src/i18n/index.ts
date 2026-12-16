import type { Lang } from '../types'
import { en } from './en'
import type { TKey } from './en'
import { ta } from './ta'

export type { TKey }
export type TFn = (key: TKey, vars?: Record<string, string | number>) => string

export const DICTIONARIES: Record<Lang, Record<TKey, string>> = { en, ta }

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>): string {
  let text: string = DICTIONARIES[lang][key] ?? en[key] ?? key
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v))
  }
  return text
}

export const makeT = (lang: Lang): TFn => (key, vars) => translate(lang, key, vars)

export const LANG_STORAGE_KEY = 'exampath.lang'

export function readStoredLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY)
    return v === 'ta' ? 'ta' : 'en'
  } catch {
    return 'en'
  }
}
