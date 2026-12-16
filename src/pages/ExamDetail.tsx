import { AlertTriangle, ArrowLeft, Bookmark, BookmarkCheck, ExternalLink, FileText, Globe, Info, Link2Off, Megaphone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { StatusBadge, VerificationBadge } from '../components/Badges'
import { CountdownPanel } from '../components/Countdown'
import { DataState } from '../components/DataState'
import { DemoBanner } from '../components/DemoBanner'
import { EmptyState } from '../components/EmptyState'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { useSaved } from '../hooks/useSaved'
import { useTitle } from '../hooks/useTitle'
import { getAuthority } from '../lib/exams'
import { formatDateOnly, formatIst } from '../lib/time'
import type { Exam, SourceLink } from '../types'
import type { TKey } from '../i18n'

function Row({ label, children }: { label: string; children?: ReactNode }) {
  const { t } = useLang()
  const empty = children === undefined || children === null || children === ''
  return (
    <div className="grid gap-1 border-b border-slate-100 py-3 sm:grid-cols-[14rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-slate-600">{label}</dt>
      <dd className={`text-sm ${empty ? 'italic text-slate-500' : 'text-slate-900'}`}>{empty ? t('d.unavailable') : children}</dd>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5" aria-label={title}>
      <h2 className="text-lg font-extrabold">{title}</h2>
      <dl className="mt-2">{children}</dl>
    </section>
  )
}

const listOf = (items?: string[]) =>
  items && items.length > 0 ? (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((i, n) => (
        <li key={n}>{i}</li>
      ))}
    </ul>
  ) : undefined

function LinkRow({ label, link }: { label: string; link?: SourceLink }) {
  const { t } = useLang()
  if (!link) return <Row label={label} />
  if (link.placeholder || !link.url)
    return (
      <Row label={label}>
        <span className="inline-flex items-center gap-2 text-slate-500">
          <Link2Off size={16} aria-hidden="true" /> {t('d.linkPlaceholder')}
        </span>
      </Row>
    )
  return (
    <Row label={label}>
      <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 break-all font-semibold text-navy-600 underline">
        {link.label} <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only"> ({t('common.external')})</span>
      </a>
    </Row>
  )
}

export default function ExamDetail() {
  const { id } = useParams()
  const { exams } = useExams()
  const exam = exams.find((e) => e.id === id)
  return (
    <DataState>
      {exam ? <Detail exam={exam} /> : <NotFoundExam />}
    </DataState>
  )
}

function ReportBox({ report }: { report: NonNullable<Exam['unverifiedReport']> }) {
  const { t, lang } = useLang()
  const auto = report.origin === 'auto'
  const ageDays = Math.floor((Date.now() - Date.parse(report.retrievedAt)) / 86400000)
  return (
    <section role="note" className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5" aria-label={t(auto ? 'd.reportTitleAuto' : 'd.reportTitle')}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold text-amber-900">
        <AlertTriangle size={20} aria-hidden="true" /> {t(auto ? 'd.reportTitleAuto' : 'd.reportTitle')}
      </h2>
      <p className="mt-1 text-sm text-amber-900">{t(auto ? 'd.reportNoteAuto' : 'd.reportNote')}</p>
      {ageDays >= 14 && (
        <p role="alert" className="mt-2 rounded-lg bg-red-100 px-3 py-2 text-sm font-bold text-red-800">
          {t('d.reportStale', { days: ageDays })}
        </p>
      )}
      <dl className="mt-3 rounded-xl bg-white px-4">
        {report.items.map((i) => (
          <div key={i.label} className="grid gap-1 border-b border-slate-100 py-2 text-sm last:border-0 sm:grid-cols-[16rem_1fr] sm:gap-4">
            <dt className="font-semibold text-slate-600">{i.label}</dt>
            <dd className="text-slate-900">{i.value}</dd>
          </div>
        ))}
      </dl>
      {report.flags && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-900">
          {report.flags.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-slate-700">
        {t('d.reportSource')}:{' '}
        <a href={report.url} target="_blank" rel="noopener noreferrer" className="break-all font-semibold underline">
          {report.source}
        </a>{' '}
        · {t('d.reportRetrieved')}: {formatIst(report.retrievedAt, lang)}
      </p>
    </section>
  )
}

function NotFoundExam() {
  const { t } = useLang()
  useTitle(t('d.notFound'))
  return (
    <EmptyState
      level={1}
      title={t('d.notFound')}
      desc={t('d.notFoundDesc')}
      action={
        <Link to="/exams" className="btn-primary">
          {t('nav.all')}
        </Link>
      }
    />
  )
}

function Detail({ exam }: { exam: Exam }) {
  const { t, lang } = useLang()
  const { authorities } = useExams()
  const { isSaved, toggle } = useSaved()
  const loc = useLocation()
  const back = (loc.state as { from?: string } | null)?.from ?? '/exams'
  useTitle(exam.name)

  const authority = getAuthority(authorities, exam.authorityId)
  const saved = isSaved(exam.id)
  const byKind = (k: SourceLink['kind']) => exam.links.find((l) => l.kind === k)
  const dateFmt = (v?: string) => (v ? (v.length === 10 ? formatDateOnly(v, lang) : formatIst(v, lang)) ?? undefined : undefined)
  const age = exam.ageLimit
  const ageText =
    age && (age.min !== undefined || age.max !== undefined)
      ? `${age.min ?? '—'} – ${age.max ?? '—'}${age.note ? ` (${age.note})` : ''}`
      : undefined
  const fee = exam.fee
  const feeText =
    fee && (fee.general !== undefined || fee.reserved !== undefined)
      ? [
          fee.general !== undefined ? `${t('d.feeGeneral')}: ₹${fee.general}` : null,
          fee.reserved !== undefined ? `${t('d.feeReserved')}: ₹${fee.reserved}` : null,
          fee.note ?? null,
        ]
          .filter(Boolean)
          .join(' · ')
      : undefined
  const summary = exam.summary ? (lang === 'ta' && exam.summary.ta ? exam.summary.ta : exam.summary.en) : undefined

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to={back} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> {t('d.back')}
      </Link>

      {exam.isSample && (
        <div role="note" className="rounded-2xl border-2 border-saffron-500 bg-saffron-50 px-4 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-navy-900">
          {t('sample.label')}
        </div>
      )}
      {exam.isSample && <DemoBanner />}

      <header className="card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge exam={exam} />
          <VerificationBadge exam={exam} />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">{exam.name}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {authority?.name ?? exam.authorityId}
          {exam.state ? ` · ${exam.state}` : ''}
        </p>
        <button type="button" onClick={() => toggle(exam.id)} aria-pressed={saved} className="btn-ghost mt-4">
          {saved ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
          {saved ? t('card.unsave') : t('card.save')}
        </button>
      </header>

      {exam.officialNotice && (
        <div role="alert" className="flex gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          <Megaphone className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
          <div>
            <p className="font-bold">
              {t('d.noticeTitle')}: {t(`status.${exam.officialNotice.type}` as TKey)}
            </p>
            <p className="mt-1">{exam.officialNotice.note}</p>
            {exam.officialNotice.sourceUrl && (
              <a href={exam.officialNotice.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold underline">
                {t('d.notification')}
              </a>
            )}
          </div>
        </div>
      )}

      {exam.unverifiedReport && <ReportBox report={exam.unverifiedReport} />}

      <CountdownPanel exam={exam} />

      {summary && (
        <section className="card p-5" aria-label={t('d.summary')}>
          <h2 className="text-lg font-extrabold">{t('d.summary')}</h2>
          <p className="mt-2 text-sm text-slate-800">{summary}</p>
          <p className="mt-2 flex items-start gap-2 text-xs text-slate-600">
            <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('d.summaryNote')}
          </p>
          {lang === 'ta' && <p className="mt-1 text-xs text-slate-600">{t('d.tamilNote')}</p>}
        </section>
      )}

      <Section title={t('d.secOverview')}>
        <Row label={t('d.name')}>{exam.name}</Row>
        <Row label={t('d.authority')}>{authority?.name}</Row>
        <Row label={t('d.level')}>{exam.level === 'central' ? t('f.central') : t('f.state')}</Row>
        <Row label={t('d.state')}>{exam.state}</Row>
        <Row label={t('d.department')}>{exam.department}</Row>
        <Row label={t('d.category')}>{t(`cat.${exam.category}` as TKey)}</Row>
        <Row label={t('d.advNo')}>{exam.advertisementNo}</Row>
      </Section>

      <Section title={t('d.secEligibility')}>
        <Row label={t('d.qualification')}>
          {exam.qualificationText ?? (exam.qualifications.length ? exam.qualifications.map((q) => t(`qual.${q}` as TKey)).join(', ') : undefined)}
        </Row>
        <Row label={t('d.ageLimit')}>{ageText}</Row>
        <Row label={t('d.ageRelaxation')}>{exam.ageRelaxation}</Row>
        <Row label={t('d.nationality')}>{exam.nationality}</Row>
        <Row label={t('d.otherEligibility')}>{listOf(exam.otherEligibility)}</Row>
        <div className="mt-3 flex gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('d.eligibilityCaution')}
        </div>
      </Section>

      <Section title={t('d.secDates')}>
        <Row label={t('d.opens')}>{dateFmt(exam.applicationOpens)}</Row>
        <Row label={t('d.closes')}>{dateFmt(exam.applicationCloses)}</Row>
        <Row label={t('d.examDate')}>{dateFmt(exam.examDate) ?? exam.examDateText}</Row>
        <Row label={t('d.admitCard')}>{exam.admitCard}</Row>
      </Section>

      <Section title={t('d.secFees')}>
        <Row label={t('d.fee')}>{feeText}</Row>
        <Row label={t('d.feeExemptions')}>{exam.feeExemptions}</Row>
        <Row label={t('d.documents')}>
          {listOf(exam.documents)}
        </Row>
        <Row label={t('d.photoSignature')}>{exam.photoSignature}</Row>
      </Section>

      <Section title={t('d.secApply')}>
        <Row label={t('d.procedure')}>
          {exam.applicationProcedure?.length ? (
            <>
              <p className="mb-1 text-xs text-slate-600">{t('d.examSpecificNote')}</p>
              <ol className="list-decimal space-y-1 pl-5">
                {exam.applicationProcedure.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </>
          ) : undefined}
        </Row>
        <Row label={t('d.syllabus')}>{exam.syllabus}</Row>
        <Row label={t('d.examDay')}>
          {listOf(exam.examDayInstructions)}
        </Row>
        <div className="mt-3 text-sm">
          <Link to="/guide" className="font-semibold text-navy-600 underline">
            {t('d.guideGeneral')}
          </Link>
        </div>
      </Section>

      <section className="rounded-2xl border-2 border-navy-200 bg-navy-50 p-5" aria-label={t('d.secLinks')}>
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Globe size={20} aria-hidden="true" /> {t('d.secLinks')}
        </h2>
        <p className="mt-1 text-xs text-slate-700">{t('d.linksNote')}</p>
        <dl className="mt-2 rounded-xl bg-white px-4">
          <LinkRow label={t('d.notification')} link={byKind('notification')} />
          <LinkRow label={t('d.portal')} link={byKind('portal')} />
          <LinkRow label={t('d.authoritySite')} link={byKind('authority')} />
        </dl>
      </section>

      <section className="card p-5" aria-label={t('d.verifStatus')}>
        <dl>
          <Row label={t('d.verifStatus')}>
            <VerificationBadge exam={exam} />
          </Row>
          <Row label={t('d.lastVerified')}>{dateFmt(exam.lastVerifiedAt)}</Row>
          <Row label={t('d.lastUpdated')}>{dateFmt(exam.updatedAt)}</Row>
        </dl>
        <p className="mt-2 flex items-center gap-2 text-xs text-slate-600">
          <FileText size={14} aria-hidden="true" /> {t('d.linksNote')}
        </p>
      </section>
    </div>
  )
}
