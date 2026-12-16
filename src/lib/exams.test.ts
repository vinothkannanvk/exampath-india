import { describe, expect, it } from 'vitest'
import { AUTHORITIES } from '../data/authorities'
import { getAllExams } from '../data/exams'
import { EMPTY_FILTERS } from '../types'
import type { Exam } from '../types'
import { computeStats, filterExams, getApplicationStatus, sortExams, suggest } from './exams'

const ctx = { authorities: AUTHORITIES, labelFor: (_k: 'category' | 'qualification', id: string) => id }
const base: Exam = {
  id: 'x', name: 'Test Exam', isSample: true, authorityId: 'sample-central', level: 'central', category: 'ssc',
  qualifications: ['12th'], links: [], verification: 'sample', updatedAt: '2026-01-01T00:00:00+05:30',
}
const NOW = Date.parse('2026-10-17T12:00:00+05:30')

describe('getApplicationStatus', () => {
  it('is unconfirmed without dates (never guesses open/closed)', () => {
    expect(getApplicationStatus(base, NOW)).toBe('unconfirmed')
  })
  it('open / closing-soon / closed / upcoming from published dates', () => {
    expect(getApplicationStatus({ ...base, applicationOpens: '2026-10-01', applicationCloses: '2026-12-01T23:59:00+05:30' }, NOW)).toBe('open')
    expect(getApplicationStatus({ ...base, applicationCloses: '2026-10-20T23:59:00+05:30' }, NOW)).toBe('closing-soon')
    expect(getApplicationStatus({ ...base, applicationCloses: '2026-10-17T11:00:00+05:30' }, NOW)).toBe('closed')
    expect(getApplicationStatus({ ...base, applicationOpens: '2026-10-25', applicationCloses: '2026-12-01' }, NOW)).toBe('upcoming')
  })
  it('official notices override dates', () => {
    expect(getApplicationStatus({ ...base, applicationCloses: '2026-12-01', officialNotice: { type: 'postponed', note: 'n' } }, NOW)).toBe('postponed')
  })
})

describe('filterExams', () => {
  const exams = getAllExams()
  it('combines filters', () => {
    const r = filterExams(exams, { ...EMPTY_FILTERS, level: 'state', state: 'Tamil Nadu', category: 'police' }, ctx)
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((e) => e.level === 'state' && e.state === 'Tamil Nadu' && e.category === 'police')).toBe(true)
  })
  it('searches by authority short name and department', () => {
    expect(filterExams(exams, { ...EMPTY_FILTERS, query: 'TNPSC' }, ctx).length).toBeGreaterThan(0)
    expect(filterExams(exams, { ...EMPTY_FILTERS, query: 'forest' }, ctx).length).toBeGreaterThan(0)
  })
  it('fee and age filters only match records with known values', () => {
    const r = filterExams(exams, { ...EMPTY_FILTERS, maxFee: '100' }, ctx)
    expect(r.every((e) => e.fee !== undefined)).toBe(true)
    const a = filterExams(exams, { ...EMPTY_FILTERS, age: '40' }, ctx)
    expect(a.every((e) => e.ageLimit !== undefined)).toBe(true)
  })
  it('returns empty for nonsense', () => {
    expect(filterExams(exams, { ...EMPTY_FILTERS, query: 'zzzzqqq' }, ctx)).toEqual([])
  })
})

describe('sort, stats, suggestions, data integrity', () => {
  const exams = getAllExams()
  it('deadline sort puts soonest future deadline first, passed last', () => {
    const s = sortExams(exams, 'deadline')
    const first = s[0]
    expect(first.applicationCloses).toBeDefined()
    expect(Date.parse(first.applicationCloses!)).toBeGreaterThan(Date.now())
  })
  it('stats are computed from data', () => {
    const st = computeStats(exams)
    expect(st.total).toBe(exams.length)
    expect(st.closingSoon).toBeLessThanOrEqual(st.open)
  })
  it('suggests by name', () => {
    expect(suggest(exams, AUTHORITIES, 'bank').length).toBeGreaterThan(0)
    expect(suggest(exams, AUTHORITIES, 'b')).toEqual([])
  })
  it('every sample record is flagged and has no clickable fake links', () => {
    for (const e of exams.filter((x) => x.isSample)) {
      expect(e.verification).toBe('sample')
      expect(e.name.startsWith('SAMPLE')).toBe(true)
      expect(e.links.every((l) => l.placeholder && !l.url)).toBe(true)
    }
  })
  it('unverified reports never feed status, dates or filters', () => {
    const g4 = exams.find((e) => e.id === 'ref-tnpsc-g4')!
    expect(g4.unverifiedReport?.items.length).toBeGreaterThan(0)
    expect(g4.applicationCloses).toBeUndefined()
    expect(g4.verification).toBe('pending')
    expect(getApplicationStatus(g4)).toBe('unconfirmed')
  })
  it('real reference records carry no invented dates, fees or eligibility', () => {
    for (const e of exams.filter((x) => !x.isSample)) {
      expect(e.verification).toBe('pending')
      expect(e.applicationOpens ?? e.applicationCloses ?? e.examDate ?? e.fee ?? e.ageLimit).toBeUndefined()
    }
  })
})
