export type Lang = 'en' | 'ta'

export type GovLevel = 'central' | 'state'

export const CATEGORY_IDS = [
  'upsc',
  'ssc',
  'banking',
  'railways',
  'tn-govt',
  'police',
  'teaching',
  'other-state',
] as const
export type CategoryId = (typeof CATEGORY_IDS)[number]

export const QUALIFICATION_IDS = [
  '10th',
  '12th',
  'diploma',
  'iti',
  'any-degree',
  'engineering',
  'postgraduate',
  'other',
] as const
export type QualificationId = (typeof QUALIFICATION_IDS)[number]

/**
 * Record-level verification state.
 * - verified: an administrator checked the fields against the official source
 * - pending:  collected / entered but not yet verified (never shown as fact)
 * - sample:   illustrative demo record, NOT an official notice
 */
export type VerificationStatus = 'verified' | 'pending' | 'sample'

/**
 * Application status derived from published dates (see lib/exams.ts).
 * 'unconfirmed' = we do not have enough information to say open or closed.
 */
export type ApplicationStatus =
  | 'open'
  | 'closing-soon'
  | 'upcoming'
  | 'closed'
  | 'unconfirmed'
  | 'cancelled'
  | 'postponed'

export interface SourceLink {
  label: string
  url: string
  kind: 'notification' | 'portal' | 'authority' | 'other'
  /** Placeholder links on SAMPLE records are shown but never clickable. */
  placeholder?: boolean
}

export interface LocalizedText {
  en: string
  ta?: string
}

export interface Authority {
  id: string
  name: string
  shortName: string
  level: GovLevel
  state?: string
  website: string
}

export interface Exam {
  id: string
  name: string
  aliases?: string[]
  isSample: boolean
  authorityId: string
  level: GovLevel
  state?: string
  department?: string
  category: CategoryId
  advertisementNo?: string
  /** Generated summary — distinct from official source facts. */
  summary?: LocalizedText

  qualifications: QualificationId[]
  qualificationText?: string
  ageLimit?: { min?: number; max?: number; note?: string }
  ageRelaxation?: string
  nationality?: string
  otherEligibility?: string[]

  /** ISO 8601 with explicit offset, e.g. 2026-11-05T23:59:00+05:30 */
  applicationOpens?: string
  applicationCloses?: string
  /** Where the published deadline came from. */
  deadlineSource?: string
  /** YYYY-MM-DD (treated as an IST calendar day) or full ISO timestamp */
  examDate?: string
  examDateText?: string
  admitCard?: string

  fee?: { general?: number; reserved?: number; note?: string }
  feeExemptions?: string
  documents?: string[]
  photoSignature?: string
  /** Exam-specific steps only. General guidance lives on the Guide page. */
  applicationProcedure?: string[]
  syllabus?: string
  examDayInstructions?: string[]

  links: SourceLink[]
  verification: VerificationStatus
  lastVerifiedAt?: string
  updatedAt: string

  /**
   * Details reported by a NON-official source (e.g. a news site). Shown in a
   * clearly labelled box. NEVER used for status, countdown, search filters or stats.
   */
  unverifiedReport?: {
    /** 'news' = secondary website (default); 'auto' = collected by the monitor from an official page. */
    origin?: 'news' | 'auto'
    source: string
    url: string
    retrievedAt: string
    items: { label: string; value: string }[]
    flags?: string[]
  }

  /** Only set from an official notice. */
  officialNotice?: { type: 'cancelled' | 'postponed'; note: string; sourceUrl?: string }
  /** Independently verified portal state — distinct from the published deadline. */
  portalStatus?: { accepting: boolean; checkedAt: string }
}

export interface Filters {
  query: string
  level: '' | GovLevel
  state: string
  qualification: '' | QualificationId
  category: '' | CategoryId
  status: '' | ApplicationStatus
  maxFee: string
  age: string
}

export type SortKey = 'deadline' | 'examDate' | 'updated'

export const EMPTY_FILTERS: Filters = {
  query: '',
  level: '',
  state: '',
  qualification: '',
  category: '',
  status: '',
  maxFee: '',
  age: '',
}
