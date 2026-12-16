import type { Authority, Exam } from '../types'
import { AUTHORITIES } from '../data/authorities'
import { getAllExams } from '../data/exams'
import { loadAutoExams } from './autoNotices'

export interface Dataset {
  exams: Exam[]
  authorities: Authority[]
  /** 'demo' = bundled local data. 'supabase' arrives in Phase 2. */
  mode: 'demo' | 'static' | 'supabase'
}

/**
 * Single entry point for exam data. Phase 2 will add a Supabase branch here
 * (only when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set) and fall back
 * to this local dataset otherwise. Only PUBLISHED/verified rows will be read.
 */
export async function loadDataset(): Promise<Dataset> {
  // SAMPLE records are for development/demo only. Production builds hide them unless
  // VITE_SHOW_SAMPLE_DATA=true is set at build time.
  const showSamples = import.meta.env.DEV || import.meta.env.VITE_SHOW_SAMPLE_DATA === 'true'
  const base = getAllExams().filter((e) => showSamples || !e.isSample)
  const known = new Set(base.flatMap((e) => e.links.map((l) => l.url)))
  const auto = (await loadAutoExams()).filter((e) => !e.links.some((l) => known.has(l.url)))
  return { exams: [...base, ...auto], authorities: AUTHORITIES, mode: showSamples ? 'demo' : 'static' }
}
