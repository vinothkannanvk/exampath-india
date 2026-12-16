import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Exam } from '../types'
import { ExamCard } from './ExamCard'
import { useLang } from '../hooks/useLang'

export function ExamGrid({ exams }: { exams: Exam[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {exams.map((e) => (
        <ExamCard key={e.id} exam={e} />
      ))}
    </div>
  )
}

/** Dashboard section. Hidden entirely when there is nothing to show. */
export function ExamSection({
  title,
  exams,
  viewAllTo,
  note,
  limit = 3,
}: {
  title: string
  exams: Exam[]
  viewAllTo?: string
  note?: ReactNode
  limit?: number
}) {
  const { t } = useLang()
  if (exams.length === 0) return null
  return (
    <section className="mt-12" aria-labelledby={`sec-${title}`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={`sec-${title}`} className="text-xl font-extrabold sm:text-2xl">
            {title}
          </h2>
          {note && <p className="mt-0.5 text-xs text-slate-600">{note}</p>}
        </div>
        {viewAllTo && (
          <Link to={viewAllTo} className="text-sm font-semibold text-navy-600 hover:underline">
            {t('sec.viewAll')} →
          </Link>
        )}
      </div>
      <ExamGrid exams={exams.slice(0, limit)} />
    </section>
  )
}
