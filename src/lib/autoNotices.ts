import { AUTHORITIES } from '../data/authorities'
import type { CategoryId, Exam } from '../types'

/** Shape written by `python -m backend.export` (public/data/auto-notices.json). */
export interface AutoNotice {
  id: string
  authorityId: string
  title: string
  url: string
  sourcePage: string
  discoveredAt: string
  isPdf: boolean
  flags: string[]
  items: { key: string; label: string; value: string; snippet?: string }[]
}
export interface AutoFile {
  generatedAt: string | null
  notices: AutoNotice[]
}

const CATEGORY_BY_AUTHORITY: Record<string, CategoryId> = {
  tnpsc: 'tn-govt',
  upsc: 'upsc',
  ssc: 'ssc',
  ibps: 'banking',
  rrb: 'railways',
  tnusrb: 'police',
  'trb-tn': 'teaching',
}

const isNotice = (n: unknown): n is AutoNotice => {
  const o = n as Record<string, unknown>
  return !!o && typeof o.id === 'string' && typeof o.title === 'string' && typeof o.url === 'string' && typeof o.authorityId === 'string' && typeof o.discoveredAt === 'string'
}

const httpUrl = (u: string) => /^https?:\/\//i.test(u)

/**
 * Auto-collected notice -> Exam record. Always `pending`: nothing here feeds status,
 * countdown, filters or stats — facts only appear in the labelled "unverified" box.
 */
export function noticeToExam(n: AutoNotice): Exam {
  const authority = AUTHORITIES.find((a) => a.id === n.authorityId)
  return {
    id: `auto-${n.id}`,
    name: n.title.slice(0, 160),
    isSample: false,
    authorityId: n.authorityId,
    level: authority?.level ?? 'central',
    state: authority?.state,
    category: CATEGORY_BY_AUTHORITY[n.authorityId] ?? 'other-state',
    qualifications: [],
    links: httpUrl(n.url) ? [{ kind: 'notification', label: n.title.slice(0, 80), url: n.url }] : [],
    verification: 'pending',
    updatedAt: n.discoveredAt,
    unverifiedReport: {
      origin: 'auto',
      source: 'Auto-collected from the authority’s official notifications page',
      url: httpUrl(n.url) ? n.url : n.sourcePage,
      retrievedAt: n.discoveredAt,
      items: n.items.map((i) => ({ label: i.label, value: i.snippet ? `${i.value}  —  “${i.snippet}”` : i.value })),
      flags: n.flags,
    },
  }
}

/** Fetch auto-collected notices. Any problem (file missing, bad JSON) => no auto records, site still works. */
export async function loadAutoExams(): Promise<Exam[]> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/auto-notices.json`, { cache: 'no-cache' })
    if (!res.ok) return []
    const data = (await res.json()) as Partial<AutoFile>
    if (!data || !Array.isArray(data.notices)) return []
    return data.notices.filter(isNotice).map((n) => noticeToExam({ ...n, items: Array.isArray(n.items) ? n.items : [], flags: Array.isArray(n.flags) ? n.flags : [] }))
  } catch {
    return []
  }
}
