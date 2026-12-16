import { CATEGORY_IDS, EMPTY_FILTERS, QUALIFICATION_IDS } from '../types'
import type { ApplicationStatus, CategoryId, Filters, GovLevel, QualificationId, SortKey } from '../types'

const STATUSES: ApplicationStatus[] = ['open', 'closing-soon', 'upcoming', 'closed', 'unconfirmed', 'cancelled', 'postponed']
const SORTS: SortKey[] = ['deadline', 'examDate', 'updated']

/** Filters live in the URL so "Back to results" restores them and links are shareable. */
export function filtersFromParams(p: URLSearchParams): Filters {
  const pick = <T extends string>(v: string | null, allowed: readonly T[]): '' | T =>
    v && (allowed as readonly string[]).includes(v) ? (v as T) : ''
  const num = (v: string | null) => (v && /^\d{1,7}$/.test(v) ? v : '')
  return {
    query: p.get('q') ?? '',
    level: pick<GovLevel>(p.get('level'), ['central', 'state']),
    state: p.get('state') ?? '',
    qualification: pick<QualificationId>(p.get('qual'), QUALIFICATION_IDS),
    category: pick<CategoryId>(p.get('cat'), CATEGORY_IDS),
    status: pick<ApplicationStatus>(p.get('status'), STATUSES),
    maxFee: num(p.get('fee')),
    age: num(p.get('age')),
  }
}

export function sortFromParams(p: URLSearchParams): SortKey {
  const v = p.get('sort')
  return v && (SORTS as string[]).includes(v) ? (v as SortKey) : 'deadline'
}

export function paramsFromFilters(f: Filters, sort: SortKey): URLSearchParams {
  const p = new URLSearchParams()
  const set = (k: string, v: string) => v && p.set(k, v)
  set('q', f.query)
  set('level', f.level)
  set('state', f.state)
  set('qual', f.qualification)
  set('cat', f.category)
  set('status', f.status)
  set('fee', f.maxFee)
  set('age', f.age)
  if (sort !== 'deadline') p.set('sort', sort)
  return p
}

export const hasActiveFilters = (f: Filters) =>
  (Object.keys(EMPTY_FILTERS) as (keyof Filters)[]).some((k) => f[k] !== EMPTY_FILTERS[k])
