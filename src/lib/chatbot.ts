import type { Authority, Exam, Lang } from '../types'
import { EMPTY_FILTERS } from '../types'
import type { TFn, TKey } from '../i18n'
import { filterExams, getApplicationStatus, isOpenStatus } from './exams'
import { formatIst } from './time'

/* -------------------------------------------------------------------------- */
/* Public types — a future AI provider only has to implement ChatProvider.    */
/* -------------------------------------------------------------------------- */

export interface BotLink {
  label: string
  /** In-app route */
  to?: string
  /** External official URL */
  href?: string
}

export interface BotReply {
  text: string
  links: BotLink[]
  suggestions: string[]
}

export interface ChatContext {
  exams: Exam[]
  authorities: Authority[]
  lang: Lang
  t: TFn
  now?: number
}

export interface ChatProvider {
  reply(input: string, ctx: ChatContext): Promise<BotReply>
}

/* -------------------------------------------------------------------------- */
/* Keyword intents (English + Tamil)                                          */
/* -------------------------------------------------------------------------- */

type Intent =
  | 'sensitive'
  | 'greeting'
  | 'explain'
  | 'deadline'
  | 'eligibility'
  | 'documents'
  | 'apply'
  | 'links'
  | 'fee'
  | 'openNow'
  | 'language'
  | 'help'
  | 'category'
  | 'search'

const KEYWORDS: Record<Exclude<Intent, 'category' | 'search'>, string[]> = {
  sensitive: ['password', 'otp', 'passcode', 'cvv', 'pin number', 'கடவுச்சொல்', 'ஓடிபி'],
  greeting: ['hello', 'hi ', 'hey', 'vanakkam', 'வணக்கம்'],
  explain: ['what is', 'what does', 'meaning', 'mean?', 'explain', 'என்றால் என்ன', 'விளக்க', 'பொருள்'],
  deadline: ['deadline', 'last date', 'closing', 'closes', 'close date', 'countdown', 'கடைசி', 'காலக்கெடு', 'முடிவு தேதி'],
  eligibility: ['eligib', 'qualification', 'age limit', 'age', 'who can', 'தகுதி', 'வயது', 'கல்வி'],
  documents: ['document', 'certificate', 'photo', 'signature', 'upload', 'ஆவண', 'சான்றிதழ்', 'புகைப்பட'],
  apply: ['apply', 'application procedure', 'how to', 'steps', 'procedure', 'விண்ணப்பிக்க', 'எப்படி', 'படிகள்'],
  links: ['link', 'website', 'portal', 'pdf', 'official site', 'இணைய', 'இணைப்பு', 'அதிகாரப்பூர்வ'],
  fee: ['fee', 'fees', 'payment', 'cost', 'கட்டணம்'],
  openNow: ['open now', 'currently open', 'open exams', 'accepting', 'applications open', 'திறந்த', 'இப்போது'],
  language: ['tamil', 'english', 'language', 'தமிழ்', 'மொழி', 'ஆங்கில'],
  help: ['help', 'what can you do', 'உதவி'],
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  upsc: ['upsc', 'civil services', 'ias', 'ips'],
  ssc: ['ssc', 'staff selection'],
  banking: ['bank', 'banking', 'ibps', 'வங்கி'],
  railways: ['railway', 'rrb', 'ntpc', 'ரயில்வே', 'ரயில்'],
  'tn-govt': ['tnpsc', 'tamil nadu govt', 'tamil nadu government', 'தமிழ்நாடு அரசு', 'குரூப்'],
  police: ['police', 'constable', 'tnusrb', 'காவல்'],
  teaching: ['teacher', 'teaching', 'trb', 'ஆசிரியர்'],
  'other-state': ['other state', 'state exams', 'மற்ற மாநில'],
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'for', 'of', 'to', 'in', 'on', 'and', 'or', 'me', 'my', 'what', 'when',
  'how', 'do', 'does', 'can', 'i', 'tell', 'about', 'exam', 'exams', 'last', 'date', 'deadline', 'apply',
  'eligibility', 'documents', 'document', 'fee', 'fees', 'link', 'official', 'sample', 'age', 'limit',
  'qualification', 'required', 'need', 'show', 'find', 'please', 'with', 'this', 'that', 'recruitment',
])

const tokenize = (s: string) =>
  s
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => (w.length >= 2 || /^\d$/.test(w)) && !STOPWORDS.has(w))

function has(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w))
}

function detectIntent(text: string): Intent {
  const lower = ` ${text.toLowerCase()} `
  if (has(lower, KEYWORDS.sensitive)) return 'sensitive'
  if (has(lower, KEYWORDS.openNow)) return 'openNow'
  if (has(lower, KEYWORDS.explain) && has(lower, ['relaxation', 'nationality', 'qualification', 'age', 'eligib', 'தகுதி', 'வயது', 'தளர்வு', 'குடியுரிமை'])) return 'explain'
  if (has(lower, KEYWORDS.deadline)) return 'deadline'
  if (has(lower, KEYWORDS.fee)) return 'fee'
  if (has(lower, KEYWORDS.documents)) return 'documents'
  if (has(lower, KEYWORDS.links)) return 'links'
  if (has(lower, KEYWORDS.eligibility)) return 'eligibility'
  if (has(lower, KEYWORDS.apply)) return 'apply'
  if (has(lower, KEYWORDS.language)) return 'language'
  if (has(lower, KEYWORDS.help)) return 'help'
  if (has(lower, KEYWORDS.greeting)) return 'greeting'
  if (Object.values(CATEGORY_KEYWORDS).some((ws) => has(lower, ws))) return 'category'
  return 'search'
}

/* -------------------------------------------------------------------------- */
/* Exam matching                                                              */
/* -------------------------------------------------------------------------- */

function matchExams(text: string, ctx: ChatContext): Exam[] {
  const q = tokenize(text)
  if (q.length === 0) return []
  let best = 0
  let winners: Exam[] = []
  for (const e of ctx.exams) {
    const a = ctx.authorities.find((x) => x.id === e.authorityId)
    const pool = new Set(tokenize([e.name, ...(e.aliases ?? []), a?.shortName ?? ''].join(' ')))
    const score = q.filter((w) => pool.has(w)).length
    if (score > best) {
      best = score
      winners = [e]
    } else if (score === best && score > 0) {
      winners.push(e)
    }
  }
  return winners
}

/* -------------------------------------------------------------------------- */
/* Reply helpers                                                              */
/* -------------------------------------------------------------------------- */

const detailLink = (e: Exam): BotLink => ({ label: e.name, to: `/exams/${e.id}` })

function officialLinks(e: Exam): BotLink[] {
  return e.links
    .filter((l) => !l.placeholder && l.url)
    .map((l) => ({ label: l.label, href: l.url }))
}

function sampleTag(e: Exam, t: TFn): string {
  return e.isSample ? ` (${t('sample.short')})` : ''
}

export function suggestionsFor(t: TFn): string[] {
  return (['chat.s1', 'chat.s2', 'chat.s3', 'chat.s4', 'chat.s5'] as TKey[]).map((k) => t(k))
}

function reply(text: string, ctx: ChatContext, links: BotLink[] = []): BotReply {
  return { text, links, suggestions: suggestionsFor(ctx.t) }
}

/* -------------------------------------------------------------------------- */
/* Main answer function                                                       */
/* -------------------------------------------------------------------------- */

export function answerQuestion(input: string, ctx: ChatContext): BotReply {
  const { t, lang, exams } = ctx
  const now = ctx.now ?? Date.now()
  const text = input.trim()
  if (!text) return reply(t('chat.help'), ctx)

  const intent = detailIntent(text)

  if (intent === 'sensitive') return reply(t('chat.secure'), ctx)
  if (intent === 'greeting') return reply(t('chat.welcome'), ctx)
  if (intent === 'help') return reply(t('chat.help'), ctx)
  if (intent === 'language') return reply(t('chat.langHint'), ctx)

  if (intent === 'explain') {
    const lower = text.toLowerCase()
    const key: TKey = has(lower, ['relaxation', 'தளர்வு'])
      ? 'chat.explain.relaxation'
      : has(lower, ['nationality', 'குடியுரிமை'])
        ? 'chat.explain.nationality'
        : has(lower, ['age', 'வயது'])
          ? 'chat.explain.age'
          : has(lower, ['qualification', 'கல்வி'])
            ? 'chat.explain.qualification'
            : 'chat.explain.other'
    return reply(`${t(key)}\n\n${t('chat.eligibilityCaution')}`, ctx)
  }

  if (intent === 'openNow') {
    const open = exams.filter((e) => isOpenStatus(getApplicationStatus(e, now))).slice(0, 6)
    if (open.length === 0) return reply(t('chat.noneOpen'), ctx)
    return reply(`${t('chat.openNowIntro')}\n\n${t('chat.deadlineCaution')}`, ctx, open.map(detailLink))
  }

  if (intent === 'category') {
    const lower = text.toLowerCase()
    const catId = Object.keys(CATEGORY_KEYWORDS).find((id) => has(lower, CATEGORY_KEYWORDS[id]))!
    const inCat = exams.filter((e) => e.category === catId).slice(0, 8)
    if (inCat.length === 0) return reply(t('chat.noResults'), ctx)
    return reply(t('chat.categoryIntro', { category: t(`cat.${catId}` as TKey) }), ctx, inCat.map(detailLink))
  }

  // Exam-specific intents
  const matches = matchExams(text, ctx)
  const needsExam: Intent[] = ['deadline', 'eligibility', 'documents', 'apply', 'links', 'fee']

  if (needsExam.includes(intent)) {
    if (matches.length === 0) {
      if (intent === 'apply') {
        return reply(t('chat.applyGeneral'), ctx, [{ label: t('nav.guide'), to: '/guide' }])
      }
      return reply(t('chat.askWhich'), ctx)
    }
    if (matches.length > 1) {
      return reply(t('chat.didYouMean'), ctx, matches.slice(0, 5).map(detailLink))
    }
    const e = matches[0]
    const link = detailLink(e)
    const tag = sampleTag(e, t)

    switch (intent) {
      case 'deadline': {
        const date = formatIst(e.applicationCloses, lang)
        if (!date) {
          const hint = e.unverifiedReport ? `\n\n${t('chat.unverifiedHint')}` : ''
          return reply(`${e.name}${tag}: ${t('chat.deadlineNone')}${hint}`, ctx, [link, ...officialLinks(e)])
        }
        return reply(
          `${e.name}${tag}\n${t('chat.deadlineText', { date })}\n\n${t('chat.deadlineCaution')}`,
          ctx,
          [link, ...officialLinks(e)],
        )
      }
      case 'eligibility': {
        const lines: string[] = []
        if (e.qualificationText) lines.push(`${t('d.qualification')}: ${e.qualificationText}`)
        if (e.qualifications.length)
          lines.push(`${t('d.qualification')}: ${e.qualifications.map((q) => t(`qual.${q}` as TKey)).join(', ')}`)
        if (e.ageLimit && (e.ageLimit.min !== undefined || e.ageLimit.max !== undefined)) {
          lines.push(`${t('d.ageLimit')}: ${e.ageLimit.min ?? '—'} – ${e.ageLimit.max ?? '—'}`)
        }
        if (e.ageRelaxation) lines.push(`${t('d.ageRelaxation')}: ${e.ageRelaxation}`)
        if (e.nationality) lines.push(`${t('d.nationality')}: ${e.nationality}`)
        e.otherEligibility?.forEach((o) => lines.push(`• ${o}`))
        const body = lines.length ? lines.join('\n') : t('chat.notAvailable')
        return reply(`${e.name}${tag}\n${body}\n\n${t('chat.eligibilityCaution')}`, ctx, [link, ...officialLinks(e)])
      }
      case 'documents': {
        const body = e.documents?.length ? e.documents.map((d) => `• ${d}`).join('\n') : t('chat.notAvailable')
        const photo = e.photoSignature ? `\n\n${t('d.photoSignature')}: ${e.photoSignature}` : ''
        return reply(`${e.name}${tag}\n${body}${photo}`, ctx, [link, ...officialLinks(e)])
      }
      case 'apply': {
        if (e.applicationProcedure?.length) {
          const steps = e.applicationProcedure.map((s, i) => `${i + 1}. ${s}`).join('\n')
          return reply(`${e.name}${tag}\n${steps}\n\n${t('chat.applyGeneral')}`, ctx, [link, ...officialLinks(e)])
        }
        return reply(`${e.name}${tag}\n${t('chat.notAvailable')}\n\n${t('chat.applyGeneral')}`, ctx, [
          link,
          { label: t('nav.guide'), to: '/guide' },
          ...officialLinks(e),
        ])
      }
      case 'links': {
        const links = officialLinks(e)
        if (links.length === 0) return reply(`${e.name}${tag}\n${t('chat.notAvailable')}`, ctx, [link])
        return reply(`${e.name}${tag}\n${t('chat.linksIntro')}`, ctx, [link, ...links])
      }
      case 'fee': {
        const f = e.fee
        const parts: string[] = []
        if (f?.general !== undefined) parts.push(`${t('d.feeGeneral')}: ₹${f.general}`)
        if (f?.reserved !== undefined) parts.push(`${t('d.feeReserved')}: ₹${f.reserved}`)
        if (f?.note) parts.push(f.note)
        if (e.feeExemptions) parts.push(`${t('d.feeExemptions')}: ${e.feeExemptions}`)
        const body = parts.length ? parts.join('\n') : t('chat.notAvailable')
        return reply(`${e.name}${tag}\n${body}`, ctx, [link, ...officialLinks(e)])
      }
      default:
        break
    }
  }

  // General search fallback
  const searchCtx = {
    authorities: ctx.authorities,
    labelFor: (kind: 'category' | 'qualification', id: string) =>
      t(`${kind === 'category' ? 'cat' : 'qual'}.${id}` as TKey),
  }
  const found = filterExams(exams, { ...EMPTY_FILTERS, query: tokenize(text).join(' ') }, searchCtx, now)
  if (matches.length > 0) {
    return reply(t('chat.searchIntro'), ctx, matches.slice(0, 5).map(detailLink))
  }
  if (found.length > 0) {
    return reply(t('chat.searchIntro'), ctx, found.slice(0, 5).map(detailLink))
  }
  return reply(t('chat.noResults'), ctx)
}

// Indirection keeps detectIntent easy to unit test.
function detailIntent(text: string): Intent {
  return detectIntent(text)
}

export const ruleBasedProvider: ChatProvider = {
  async reply(input, ctx) {
    return answerQuestion(input, ctx)
  },
}

export { detectIntent }
