import { afterEach, describe, expect, it, vi } from 'vitest'
import { getApplicationStatus } from './exams'
import { loadAutoExams, noticeToExam } from './autoNotices'
import type { AutoNotice } from './autoNotices'

const n: AutoNotice = {
  id: 'abc', authorityId: 'tnpsc', title: 'Notification No. 07/2026 Group IV', url: 'https://x.gov.in/a.pdf',
  sourcePage: 'https://x.gov.in/n', discoveredAt: '2026-12-16T06:00:00+05:30', isPdf: true, flags: ['conflict:exam_date'],
  items: [{ key: 'application_last_date', label: 'Last date to apply', value: '2026-11-05', snippet: 'Last date: 05.11.2026' }],
}
afterEach(() => vi.unstubAllGlobals())

describe('auto-collected notices', () => {
  it('become PENDING records whose facts never drive status', () => {
    const e = noticeToExam(n)
    expect(e.verification).toBe('pending')
    expect(e.applicationCloses).toBeUndefined()
    expect(getApplicationStatus(e)).toBe('unconfirmed')
    expect(e.unverifiedReport?.origin).toBe('auto')
    expect(e.unverifiedReport?.items[0].value).toContain('Last date: 05.11.2026')
    expect(e.category).toBe('tn-govt')
    expect(e.state).toBe('Tamil Nadu')
  })
  it('never makes a clickable link from a non-http url', () => {
    expect(noticeToExam({ ...n, url: 'javascript:alert(1)' }).links).toEqual([])
  })
  it('a missing or broken data file means no auto records, not a crash', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false }))
    expect(await loadAutoExams()).toEqual([])
    vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => { throw new Error('<html>') } }))
    expect(await loadAutoExams()).toEqual([])
  })
  it('skips malformed rows and loads valid ones', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ({ notices: [n, { id: 1 }, null] }) }))
    expect((await loadAutoExams()).length).toBe(1)
  })
})
