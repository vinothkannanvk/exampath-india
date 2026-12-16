import type { ApplicationStatus, Authority, Exam, Filters, SortKey } from '../types'
import { SOON_MS, endOfIstDay, parseTimestamp } from './time'

/**
 * Derive the application status ONLY from published dates and official notices.
 * If we cannot support "open" or "closed" from the data, return 'unconfirmed'.
 * Note: this is the status implied by the PUBLISHED deadline; it is not proof
 * that the official portal is (or is not) accepting applications.
 */
export function getApplicationStatus(exam: Exam, now: number = Date.now()): ApplicationStatus {
  if (exam.officialNotice?.type === 'cancelled') return 'cancelled'
  if (exam.officialNotice?.type === 'postponed') return 'postponed'

  const opens = parseTimestamp(exam.applicationOpens)
  const closes = parseTimestamp(exam.applicationCloses)

  if (closes !== null) {
    if (now >= closes) return 'closed'
    if (opens !== null && now < opens) return 'upcoming'
    return closes - now <= SOON_MS ? 'closing-soon' : 'open'
  }
  if (opens !== null && now < opens) return 'upcoming'
  return 'unconfirmed'
}

export const isOpenStatus = (s: ApplicationStatus) => s === 'open' || s === 'closing-soon'

export function isExamUpcoming(exam: Exam, now: number = Date.now()): boolean {
  if (!exam.examDate || exam.officialNotice?.type === 'cancelled') return false
  const end = endOfIstDay(exam.examDate)
  return end !== null && end >= now
}

function norm(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/\s+/g, ' ').trim()
}

export interface SearchContext {
  authorities: Authority[]
  /** Localized labels so users can search "Banking" / "வங்கி" etc. */
  labelFor: (kind: 'category' | 'qualification', id: string) => string
}

function haystack(exam: Exam, ctx: SearchContext): string {
  const authority = ctx.authorities.find((a) => a.id === exam.authorityId)
  return norm(
    [
      exam.name,
      ...(exam.aliases ?? []),
      authority?.name,
      authority?.shortName,
      exam.department,
      exam.state,
      exam.level === 'central' ? 'central government' : 'state government',
      ctx.labelFor('category', exam.category),
      exam.category,
      ...exam.qualifications.map((q) => ctx.labelFor('qualification', q)),
      exam.qualificationText,
      exam.advertisementNo,
    ]
      .filter(Boolean)
      .join(' | '),
  )
}

export function filterExams(
  exams: Exam[],
  f: Filters,
  ctx: SearchContext,
  now: number = Date.now(),
): Exam[] {
  const tokens = norm(f.query).split(' ').filter(Boolean)
  const maxFee = f.maxFee === '' ? null : Number(f.maxFee)
  const age = f.age === '' ? null : Number(f.age)

  return exams.filter((e) => {
    if (f.level && e.level !== f.level) return false
    if (f.state && e.state !== f.state) return false
    if (f.category && e.category !== f.category) return false
    if (f.qualification && !e.qualifications.includes(f.qualification)) return false
    if (f.status && getApplicationStatus(e, now) !== f.status) return false

    // Fee / age filters only match records where the value is actually known.
    if (maxFee !== null && !Number.isNaN(maxFee)) {
      const fees = [e.fee?.general, e.fee?.reserved].filter((v): v is number => typeof v === 'number')
      if (fees.length === 0 || Math.min(...fees) > maxFee) return false
    }
    if (age !== null && !Number.isNaN(age)) {
      const lim = e.ageLimit
      if (!lim || (lim.min === undefined && lim.max === undefined)) return false
      if (lim.min !== undefined && age < lim.min) return false
      if (lim.max !== undefined && age > lim.max) return false
    }

    if (tokens.length) {
      const h = haystack(e, ctx)
      if (!tokens.every((t) => h.includes(t))) return false
    }
    return true
  })
}

const FAR = Number.POSITIVE_INFINITY

export function sortExams(exams: Exam[], key: SortKey, now: number = Date.now()): Exam[] {
  const copy = [...exams]
  if (key === 'deadline') {
    // Upcoming deadlines first (soonest), then unknown, then passed (most recent first).
    const rank = (e: Exam) => {
      const c = parseTimestamp(e.applicationCloses)
      if (c === null) return { g: 1, v: 0 }
      return c > now ? { g: 0, v: c - now } : { g: 2, v: now - c }
    }
    copy.sort((a, b) => {
      const ra = rank(a)
      const rb = rank(b)
      return ra.g - rb.g || ra.v - rb.v
    })
  } else if (key === 'examDate') {
    const val = (e: Exam) => {
      const t = e.examDate ? parseTimestamp(e.examDate) : null
      return t === null ? FAR : t
    }
    copy.sort((a, b) => {
      const va = val(a)
      const vb = val(b)
      if (va === vb) return 0
      return va < vb ? -1 : 1
    })
  } else {
    copy.sort((a, b) => (parseTimestamp(b.updatedAt) ?? 0) - (parseTimestamp(a.updatedAt) ?? 0))
  }
  return copy
}

export interface Stats {
  total: number
  open: number
  upcomingExams: number
  closingSoon: number
  upcomingNotifications: number
}

export function computeStats(exams: Exam[], now: number = Date.now()): Stats {
  let open = 0
  let closingSoon = 0
  let upcomingNotifications = 0
  let upcomingExams = 0
  for (const e of exams) {
    const s = getApplicationStatus(e, now)
    if (isOpenStatus(s)) open++
    if (s === 'closing-soon') closingSoon++
    if (s === 'upcoming') upcomingNotifications++
    if (isExamUpcoming(e, now)) upcomingExams++
  }
  return { total: exams.length, open, upcomingExams, closingSoon, upcomingNotifications }
}

export function uniqueStates(exams: Exam[]): string[] {
  return Array.from(new Set(exams.map((e) => e.state).filter((s): s is string => !!s))).sort()
}

export function getAuthority(authorities: Authority[], id: string): Authority | undefined {
  return authorities.find((a) => a.id === id)
}

/** Search suggestions: exam names / authorities matching the typed text. */
export function suggest(exams: Exam[], authorities: Authority[], text: string, limit = 6): string[] {
  const q = norm(text)
  if (q.length < 2) return []
  const out = new Set<string>()
  for (const e of exams) {
    if (norm(e.name).includes(q)) out.add(e.name)
    if (out.size >= limit) break
  }
  for (const a of authorities) {
    if (out.size >= limit) break
    if (norm(a.name).includes(q) || norm(a.shortName).includes(q)) out.add(a.shortName)
  }
  return Array.from(out).slice(0, limit)
}
