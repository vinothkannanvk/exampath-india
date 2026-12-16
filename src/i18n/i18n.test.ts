import { describe, expect, it } from 'vitest'
import { en } from './en'
import { ta } from './ta'
import { translate } from './index'

describe('i18n', () => {
  it('Tamil has every English key with non-empty text', () => {
    for (const k of Object.keys(en)) expect((ta as Record<string, string>)[k]?.length).toBeGreaterThan(0)
  })
  it('placeholders match between languages', () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
    for (const k of Object.keys(en) as (keyof typeof en)[]) expect(vars(ta[k])).toBe(vars(en[k]))
  })
  it('interpolates', () => {
    expect(translate('en', 'f.results', { count: 3 })).toBe('3 exams found')
  })
})
