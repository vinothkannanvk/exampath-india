import type { Authority } from '../types'

/**
 * Authority registry. Websites are authority HOMEPAGES only (no deep links).
 * Always confirm a homepage is current before relying on it — see
 * docs/data-sources.md for which homepages were confirmed and how.
 */
export const AUTHORITIES: Authority[] = [
  { id: 'upsc', name: 'Union Public Service Commission', shortName: 'UPSC', level: 'central', website: 'https://upsc.gov.in' },
  { id: 'ssc', name: 'Staff Selection Commission', shortName: 'SSC', level: 'central', website: 'https://ssc.gov.in' },
  { id: 'ibps', name: 'Institute of Banking Personnel Selection', shortName: 'IBPS', level: 'central', website: 'https://www.ibps.in' },
  { id: 'rrb', name: 'Railway Recruitment Boards', shortName: 'RRB', level: 'central', website: 'https://indianrailways.gov.in' },
  { id: 'tnpsc', name: 'Tamil Nadu Public Service Commission', shortName: 'TNPSC', level: 'state', state: 'Tamil Nadu', website: 'https://www.tnpsc.gov.in' },
  { id: 'tnusrb', name: 'Tamil Nadu Uniformed Services Recruitment Board', shortName: 'TNUSRB', level: 'state', state: 'Tamil Nadu', website: 'https://www.tnusrb.tn.gov.in' },
  { id: 'trb-tn', name: 'Teachers Recruitment Board, Tamil Nadu', shortName: 'TN TRB', level: 'state', state: 'Tamil Nadu', website: 'https://trb.tn.gov.in' },
  // Fictional authorities used ONLY by SAMPLE records.
  { id: 'sample-central', name: 'Sample Central Recruitment Board (fictional)', shortName: 'SAMPLE-C', level: 'central', website: '' },
  { id: 'sample-state', name: 'Sample State Recruitment Board (fictional)', shortName: 'SAMPLE-S', level: 'state', website: '' },
]
