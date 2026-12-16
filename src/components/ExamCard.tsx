import { Bookmark, BookmarkCheck, Building2, CalendarClock, CalendarDays, MapPin } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { Exam } from '../types'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { useSaved } from '../hooks/useSaved'
import { getAuthority, getApplicationStatus } from '../lib/exams'
import { formatDateOnly, formatIst } from '../lib/time'
import { StatusBadge, VerificationBadge } from './Badges'
import { CountdownInline } from './Countdown'
import type { TKey } from '../i18n'

export function ExamCard({ exam }: { exam: Exam }) {
  const { t, lang } = useLang()
  const { authorities } = useExams()
  const { isSaved, toggle } = useSaved()
  const loc = useLocation()
  const authority = getAuthority(authorities, exam.authorityId)
  const saved = isSaved(exam.id)
  const status = getApplicationStatus(exam)
  const showCountdown = exam.applicationCloses && (status === 'open' || status === 'closing-soon')
  const closes = formatIst(exam.applicationCloses, lang)
  const opens = formatIst(exam.applicationOpens, lang)
  const examDate = exam.examDate
    ? exam.examDate.length === 10
      ? formatDateOnly(exam.examDate, lang)
      : formatIst(exam.examDate, lang)
    : null
  const hasDates = !!(closes || opens || examDate)

  return (
    <article className="card flex h-full flex-col p-5 transition hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge exam={exam} />
        <VerificationBadge exam={exam} />
      </div>

      <h3 className="mt-3 text-base font-bold leading-snug">
        <Link
          to={`/exams/${exam.id}`}
          state={{ from: loc.pathname + loc.search }}
          className="after:absolute-none hover:text-navy-600 hover:underline"
        >
          {exam.name}
        </Link>
      </h3>

      <ul className="mt-2 space-y-1 text-sm text-slate-600">
        <li className="flex items-center gap-2">
          <Building2 size={14} aria-hidden="true" /> {authority?.shortName ?? exam.authorityId}
          {exam.department ? ` · ${exam.department}` : ''}
        </li>
        <li className="flex items-center gap-2">
          <MapPin size={14} aria-hidden="true" /> {exam.state ?? t('card.central')} · {t(`cat.${exam.category}` as TKey)}
        </li>
      </ul>

      <div className="mt-3 space-y-1 text-sm">
        {hasDates ? (
          <>
            {opens && status === 'upcoming' && (
              <p className="flex items-center gap-2 text-slate-700">
                <CalendarClock size={14} aria-hidden="true" /> {t('card.opens')}: {opens}
              </p>
            )}
            {closes && (
              <p className="flex items-center gap-2 font-medium text-slate-800">
                <CalendarClock size={14} aria-hidden="true" /> {t('card.closes')}: {closes}
              </p>
            )}
            {examDate && (
              <p className="flex items-center gap-2 text-slate-700">
                <CalendarDays size={14} aria-hidden="true" /> {t('card.examDate')}: {examDate}
              </p>
            )}
          </>
        ) : (
          <p className="text-slate-600">{t('card.noDates')}</p>
        )}
        {exam.unverifiedReport && (
          <p className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900">{t('card.reported')}</p>
        )}
        {showCountdown && exam.applicationCloses && <CountdownInline deadline={exam.applicationCloses} />}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <Link
          to={`/exams/${exam.id}`}
          state={{ from: loc.pathname + loc.search }}
          className="btn-primary !px-3 !py-2"
        >
          {t('card.view')}
        </Link>
        <button
          type="button"
          onClick={() => toggle(exam.id)}
          aria-pressed={saved}
          aria-label={`${saved ? t('card.unsave') : t('card.save')}: ${exam.name}`}
          className="rounded-xl p-2 text-navy-700 hover:bg-navy-50"
        >
          {saved ? <BookmarkCheck size={20} aria-hidden="true" /> : <Bookmark size={20} aria-hidden="true" />}
        </button>
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        {t('card.updated')}: {formatDateOnly(exam.updatedAt, lang)}
      </p>
    </article>
  )
}
