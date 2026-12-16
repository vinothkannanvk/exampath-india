import { describe, expect, it } from 'vitest'
import { URGENT_MS, SOON_MS, endOfIstDay, getCountdown, parseTimestamp, toIstIso } from './time'

const DL = '2026-11-05T23:59:00+05:30'
const dl = Date.parse(DL)

describe('parseTimestamp (Asia/Kolkata)', () => {
  it('treats offset-less values as IST, not browser/UTC time', () => {
    expect(parseTimestamp('2026-11-05T23:59:00')).toBe(dl)
  })
  it('treats date-only as start of the IST day', () => {
    expect(parseTimestamp('2026-11-05')).toBe(Date.parse('2026-11-05T00:00:00+05:30'))
  })
  it('keeps explicit offsets and rejects garbage', () => {
    expect(parseTimestamp('2026-11-05T18:29:00Z')).toBe(dl)
    expect(parseTimestamp('nonsense')).toBeNull()
    expect(parseTimestamp(undefined)).toBeNull()
  })
  it('endOfIstDay is the last millisecond of that IST day', () => {
    expect(endOfIstDay('2026-11-05')).toBe(Date.parse('2026-11-06T00:00:00+05:30') - 1)
  })
  it('toIstIso round-trips', () => {
    expect(toIstIso(dl)).toBe(DL)
  })
})

describe('getCountdown edge cases', () => {
  it('normal when more than 7 days remain', () => {
    const c = getCountdown(DL, dl - SOON_MS - 1000)!
    expect(c.level).toBe('normal')
  })
  it('soon at exactly 7 days and inside the window', () => {
    expect(getCountdown(DL, dl - SOON_MS)!.level).toBe('soon')
    expect(getCountdown(DL, dl - 3 * 86400000)!.level).toBe('soon')
  })
  it('urgent at exactly 24h and inside the window', () => {
    expect(getCountdown(DL, dl - URGENT_MS)!.level).toBe('urgent')
    expect(getCountdown(DL, dl - 5000)!.level).toBe('urgent')
  })
  it('splits days/hours/minutes/seconds correctly', () => {
    const c = getCountdown(DL, dl - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000)!
    expect([c.days, c.hours, c.minutes, c.seconds]).toEqual([2, 3, 4, 5])
  })
  it('is passed exactly at the deadline and after, with zeroed parts', () => {
    for (const now of [dl, dl + 1, dl + 10 * 86400000]) {
      const c = getCountdown(DL, now)!
      expect(c.level).toBe('passed')
      expect(c.totalMs + c.days + c.hours + c.minutes + c.seconds).toBe(0)
    }
  })
  it('returns null for an invalid deadline (no assumption of extension)', () => {
    expect(getCountdown('bad')).toBeNull()
  })
})
