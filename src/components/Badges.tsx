import { AlertTriangle, CheckCircle2, Clock, FlaskConical, HelpCircle, Hourglass, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ApplicationStatus, Exam } from '../types'
import { getApplicationStatus } from '../lib/exams'
import { useLang } from '../hooks/useLang'
import type { TKey } from '../i18n'

const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold'

/**
 * Green is reserved for VERIFIED records that are open by published dates.
 * Sample / pending records use a neutral navy tone so they never look verified.
 */
export function StatusBadge({ exam, now }: { exam: Exam; now?: number }) {
  const { t } = useLang()
  const s: ApplicationStatus = getApplicationStatus(exam, now)
  const verified = exam.verification === 'verified'
  let cls = 'bg-slate-100 text-slate-700'
  let icon: ReactNode = <HelpCircle size={14} aria-hidden="true" />
  if (s === 'open') {
    cls = verified ? 'bg-emerald-100 text-emerald-800' : 'bg-navy-50 text-navy-700'
    icon = <CheckCircle2 size={14} aria-hidden="true" />
  } else if (s === 'closing-soon') {
    cls = 'bg-amber-100 text-amber-900'
    icon = <Clock size={14} aria-hidden="true" />
  } else if (s === 'upcoming') {
    cls = 'bg-navy-50 text-navy-700'
    icon = <Hourglass size={14} aria-hidden="true" />
  } else if (s === 'closed') {
    cls = 'bg-slate-200 text-slate-700'
    icon = <XCircle size={14} aria-hidden="true" />
  } else if (s === 'cancelled') {
    cls = 'bg-red-100 text-red-800'
    icon = <XCircle size={14} aria-hidden="true" />
  } else if (s === 'postponed') {
    cls = 'bg-red-50 text-red-800 ring-1 ring-red-200'
    icon = <AlertTriangle size={14} aria-hidden="true" />
  }
  return (
    <span className={`${base} ${cls}`}>
      {icon}
      {t(`status.${s}` as TKey)}
    </span>
  )
}

export function VerificationBadge({ exam }: { exam: Exam }) {
  const { t } = useLang()
  if (exam.verification === 'verified')
    return (
      <span className={`${base} bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200`} title={t('verif.hintVerified')}>
        <CheckCircle2 size={14} aria-hidden="true" />
        {t('verif.verified')}
      </span>
    )
  if (exam.verification === 'sample')
    return (
      <span className={`${base} bg-saffron-100 text-saffron-700 ring-1 ring-saffron-400`} title={t('verif.hintSample')}>
        <FlaskConical size={14} aria-hidden="true" />
        {t('verif.sample')}
      </span>
    )
  return (
    <span className={`${base} bg-slate-100 text-slate-700 ring-1 ring-slate-300`} title={t('verif.hintPending')}>
      <HelpCircle size={14} aria-hidden="true" />
      {t('verif.pending')}
    </span>
  )
}
