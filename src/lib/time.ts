import type { Lang } from '../types'

export const IST_TZ = 'Asia/Kolkata'
const IST_OFFSET_MS = 330 * 60 * 1000
export const HOUR_MS = 60 * 60 * 1000
export const DAY_MS = 24 * HOUR_MS
/** "Closing soon" window (inclusive). */
export const SOON_MS = 7 * DAY_MS
/** "Urgent" window (inclusive). */
export const URGENT_MS = DAY_MS

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/
const HAS_OFFSET = /(Z|[+-]\d{2}:?\d{2})$/i

/**
 * Parse a stored timestamp into epoch ms, always interpreting values without
 * an explicit offset as Asia/Kolkata (never the browser's local timezone).
 * Date-only values mean the START of that IST day.
 */
export function parseTimestamp(value?: string | null): number | null {
  if (!value) return null
  let v = value.trim()
  if (DATE_ONLY.test(v)) v = `${v}T00:00:00+05:30`
  else if (!HAS_OFFSET.test(v)) v = `${v}+05:30`
  const ms = Date.parse(v)
  return Number.isNaN(ms) ? null : ms
}

/** Epoch ms of the last instant of an IST calendar day / timestamp's day. */
export function endOfIstDay(value: string): number | null {
  const start = parseTimestamp(value.length === 10 ? value : value.slice(0, 10))
  return start === null ? null : start + DAY_MS - 1
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Format epoch ms as an ISO string with a +05:30 offset. */
export function toIstIso(ms: number): string {
  const d = new Date(ms + IST_OFFSET_MS)
  return (
    `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}+05:30`
  )
}

export type CountdownLevel = 'normal' | 'soon' | 'urgent' | 'passed'

export interface Countdown {
  totalMs: number
  days: number
  hours: number
  minutes: number
  seconds: number
  level: CountdownLevel
}

/**
 * Countdown to a deadline. Returns null for an unparseable deadline.
 * At or after the deadline instant the level is 'passed' and all parts are 0.
 */
export function getCountdown(deadline: string, now: number = Date.now()): Countdown | null {
  const target = parseTimestamp(deadline)
  if (target === null) return null
  const diff = target - now
  if (diff <= 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, level: 'passed' }
  }
  const totalSeconds = Math.floor(diff / 1000)
  const level: CountdownLevel = diff <= URGENT_MS ? 'urgent' : diff <= SOON_MS ? 'soon' : 'normal'
  return {
    totalMs: diff,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    level,
  }
}

const locale = (lang: Lang) => (lang === 'ta' ? 'ta-IN' : 'en-IN')

/** Display a stored timestamp in IST. */
export function formatIst(value: string | undefined, lang: Lang, withTime = true): string | null {
  const ms = parseTimestamp(value)
  if (ms === null) return null
  const opts: Intl.DateTimeFormatOptions = withTime
    ? { dateStyle: 'medium', timeStyle: 'short', timeZone: IST_TZ }
    : { dateStyle: 'medium', timeZone: IST_TZ }
  return new Intl.DateTimeFormat(locale(lang), opts).format(ms) + (withTime ? ' IST' : '')
}

export function formatDateOnly(value: string | undefined, lang: Lang): string | null {
  return formatIst(value, lang, false)
}
