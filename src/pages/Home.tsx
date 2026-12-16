import { ArrowRight, BookOpen, CalendarClock, Hourglass, Layers, TimerReset } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DataState } from '../components/DataState'
import { DemoBanner } from '../components/DemoBanner'
import { ExamSection } from '../components/ExamGrid'
import { SearchBox } from '../components/SearchBox'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { useTitle } from '../hooks/useTitle'
import { CATEGORY_IDS } from '../types'
import { computeStats, getApplicationStatus, isExamUpcoming, isOpenStatus, sortExams } from '../lib/exams'
import type { TKey } from '../i18n'

function Stat({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700">{icon}</span>
      <div>
        <p className="text-2xl font-extrabold text-navy-800">{value}</p>
        <p className="text-xs font-semibold text-slate-600">{label}</p>
      </div>
    </div>
  )
}

const SUGGESTED = ['UPSC', 'SSC', 'TNPSC', 'Banking', 'Railways', 'Police']

export default function Home() {
  const { t } = useLang()
  const { exams } = useExams()
  useTitle('')

  const now = Date.now()
  const stats = computeStats(exams, now)
  const open = sortExams(exams.filter((e) => isOpenStatus(getApplicationStatus(e, now))), 'deadline', now)
  const closing = sortExams(exams.filter((e) => getApplicationStatus(e, now) === 'closing-soon'), 'deadline', now)
  const notifications = exams.filter((e) => getApplicationStatus(e, now) === 'upcoming')
  const upcomingExams = sortExams(exams.filter((e) => isExamUpcoming(e, now)), 'examDate', now)
  const recent = sortExams(exams, 'updated', now)
  const hasSample = exams.some((e) => e.isSample)

  return (
    <>
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 via-navy-700 to-navy-600 px-5 py-10 text-center text-white sm:px-10 sm:py-14">
        <h1 className="text-3xl font-extrabold tracking-tight !text-white sm:text-5xl">{t('home.heroTitle')}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-navy-100 sm:text-base">{t('home.heroDesc')}</p>
        <div className="mx-auto mt-6 max-w-2xl text-left">
          <SearchBox large />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-navy-100">{t('home.try')}</span>
          {SUGGESTED.map((s) => (
            <Link key={s} to={`/exams?q=${encodeURIComponent(s)}`} className="rounded-full bg-white/10 px-3 py-1 font-medium hover:bg-white/20">
              {s}
            </Link>
          ))}
        </div>
        <Link to="/exams" className="btn-accent mt-6">
          {t('home.browse')} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      {hasSample && (
        <div className="mt-6">
          <DemoBanner />
        </div>
      )}

      <DataState>
        <section className="mt-8" aria-label={t('stats.total')}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon={<Layers size={22} aria-hidden="true" />} value={stats.total} label={t('stats.total')} />
            <Stat icon={<BookOpen size={22} aria-hidden="true" />} value={stats.open} label={t('stats.open')} />
            <Stat icon={<CalendarClock size={22} aria-hidden="true" />} value={stats.upcomingExams} label={t('stats.upcomingExams')} />
            <Stat icon={<TimerReset size={22} aria-hidden="true" />} value={stats.closingSoon} label={t('stats.closingSoon')} />
          </div>
          <p className="mt-2 text-xs text-slate-600">{t('home.statsNote', { count: exams.length })}</p>
        </section>

        <section className="mt-12" aria-labelledby="cats">
          <h2 id="cats" className="mb-4 text-xl font-extrabold sm:text-2xl">
            {t('home.categories')}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORY_IDS.map((c) => {
              const count = exams.filter((e) => e.category === c).length
              return (
                <Link key={c} to={`/exams?cat=${c}`} className="card group p-4 transition hover:border-saffron-400 hover:shadow-md">
                  <p className="font-bold text-navy-800 group-hover:text-navy-600">{t(`cat.${c}` as TKey)}</p>
                  <p className="mt-1 text-xs text-slate-600">{t('f.results', { count })}</p>
                </Link>
              )
            })}
          </div>
        </section>

        <ExamSection title={t('sec.open')} exams={open} viewAllTo="/exams?status=open" note={t('sec.basis')} />
        <ExamSection title={t('sec.closing')} exams={closing} viewAllTo="/exams?status=closing-soon" />
        <ExamSection title={t('sec.notifications')} exams={notifications} viewAllTo="/exams?status=upcoming" />
        <ExamSection title={t('sec.upcomingExams')} exams={upcomingExams} viewAllTo="/exams?sort=examDate" />
        <ExamSection title={t('sec.recent')} exams={recent} viewAllTo="/exams?sort=updated" />

        {exams.length === 0 && (
          <p className="mt-10 flex items-center gap-2 text-slate-600">
            <Hourglass size={18} aria-hidden="true" /> {t('sec.empty')}
          </p>
        )}
      </DataState>
    </>
  )
}
