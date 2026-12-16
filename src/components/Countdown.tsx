import { AlertOctagon, AlertTriangle, ShieldAlert, ShieldCheck, TimerOff } from 'lucide-react'
import { useNow } from '../hooks/useNow'
import { useLang } from '../hooks/useLang'
import { formatIst, getCountdown } from '../lib/time'
import type { Exam } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')

function Unit({ value, label, tone }: { value: string; label: string; tone: string }) {
  return (
    <div className={`flex min-w-[3.6rem] flex-1 flex-col items-center rounded-xl px-2 py-2 sm:min-w-[4.5rem] ${tone}`}>
      <span className="text-2xl font-extrabold tabular-nums sm:text-3xl">{value}</span>
      <span className="text-[11px] font-semibold uppercase tracking-wide">{label}</span>
    </div>
  )
}

/** Compact one-line countdown for cards. */
export function CountdownInline({ deadline }: { deadline: string }) {
  const now = useNow(1000)
  const { t, lang } = useLang()
  const c = getCountdown(deadline, now)
  if (!c) return null
  if (c.level === 'passed') return <span className="text-xs font-semibold text-slate-600">{t('cd.passed')}</span>
  const cls = c.level === 'urgent' ? 'text-red-700' : c.level === 'soon' ? 'text-amber-800' : 'text-slate-700'
  return (
    <span className={`text-xs font-semibold tabular-nums ${cls}`}>
      {c.days}
      {lang === 'ta' ? 'நா' : 'd'} {pad(c.hours)}:{pad(c.minutes)}:{pad(c.seconds)}
    </span>
  )
}

/** Full countdown panel for the details page. */
export function CountdownPanel({ exam }: { exam: Exam }) {
  const now = useNow(1000)
  const { t, lang } = useLang()
  const deadline = exam.applicationCloses

  if (!deadline) {
    return (
      <div className="card p-5">
        <h3 className="text-base font-bold">{t('cd.title')}</h3>
        <p className="mt-2 text-sm text-slate-700">{t('cd.noDeadline')}</p>
        <PortalNote exam={exam} />
      </div>
    )
  }
  const c = getCountdown(deadline, now)
  if (!c) {
    return (
      <div className="card p-5">
        <h3 className="text-base font-bold">{t('cd.title')}</h3>
        <p className="mt-2 text-sm text-slate-700">{t('cd.noDeadline')}</p>
      </div>
    )
  }

  const tone =
    c.level === 'passed'
      ? { box: 'border-slate-300 bg-slate-50', unit: 'bg-slate-200 text-slate-600' }
      : c.level === 'urgent'
        ? { box: 'border-red-300 bg-red-50', unit: 'bg-red-600 text-white' }
        : c.level === 'soon'
          ? { box: 'border-amber-300 bg-amber-50', unit: 'bg-amber-500 text-navy-900' }
          : { box: 'border-slate-200 bg-white', unit: 'bg-navy-50 text-navy-800' }

  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${tone.box}`}>
      <h3 className="text-base font-bold">{t('cd.title')}</h3>
      <p className="mt-1 text-sm text-slate-700">{formatIst(deadline, lang)}</p>

      {c.level === 'urgent' && (
        <p role="alert" className="mt-3 flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white">
          <AlertOctagon size={18} aria-hidden="true" /> {t('cd.urgent')}
        </p>
      )}
      {c.level === 'soon' && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">
          <AlertTriangle size={18} aria-hidden="true" /> {t('cd.soon')}
        </p>
      )}

      {c.level === 'passed' ? (
        <div className="mt-3">
          <p className="flex items-center gap-2 text-lg font-extrabold text-slate-700">
            <TimerOff size={22} aria-hidden="true" /> {t('cd.passed')}
          </p>
          <p className="mt-1 text-sm text-slate-600">{t('cd.passedNote')}</p>
        </div>
      ) : (
        <div
          role="timer"
          aria-label={t('cd.liveLabel', { d: c.days, h: c.hours, m: c.minutes, s: c.seconds })}
          className="mt-3 flex gap-2"
        >
          <Unit value={String(c.days)} label={t('cd.days')} tone={tone.unit} />
          <Unit value={pad(c.hours)} label={t('cd.hours')} tone={tone.unit} />
          <Unit value={pad(c.minutes)} label={t('cd.minutes')} tone={tone.unit} />
          <Unit value={pad(c.seconds)} label={t('cd.seconds')} tone={tone.unit} />
        </div>
      )}

      <p className="mt-3 text-xs text-slate-600">
        <span className="font-semibold">{t('cd.source')}:</span> {exam.deadlineSource ?? t('cd.sourceUnknown')}
      </p>
      <PortalNote exam={exam} />
    </div>
  )
}

/** Published deadline ≠ verified portal status — always say so. */
function PortalNote({ exam }: { exam: Exam }) {
  const { t, lang } = useLang()
  const ps = exam.portalStatus
  return (
    <div className="mt-3 space-y-2 text-xs">
      {ps ? (
        <p
          className={`flex items-start gap-2 rounded-lg px-3 py-2 font-semibold ${
            ps.accepting ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
          }`}
        >
          {ps.accepting ? <ShieldCheck size={16} aria-hidden="true" /> : <ShieldAlert size={16} aria-hidden="true" />}
          {t(ps.accepting ? 'cd.portalOpen' : 'cd.portalClosed', { time: formatIst(ps.checkedAt, lang) ?? '' })}
        </p>
      ) : (
        <p className="flex items-start gap-2 text-slate-600">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('cd.portalUnchecked')}
        </p>
      )}
      <p className="text-slate-600">{t('cd.disclaimer')}</p>
    </div>
  )
}
