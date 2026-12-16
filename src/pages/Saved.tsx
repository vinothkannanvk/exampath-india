import { Link } from 'react-router-dom'
import { DataState } from '../components/DataState'
import { EmptyState } from '../components/EmptyState'
import { ExamGrid } from '../components/ExamGrid'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { useSaved } from '../hooks/useSaved'
import { useTitle } from '../hooks/useTitle'

export default function Saved() {
  const { t } = useLang()
  const { exams } = useExams()
  const { saved } = useSaved()
  useTitle(t('nav.saved'))
  const list = exams.filter((e) => saved.includes(e.id))
  return (
    <>
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t('nav.saved')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('saved.note')}</p>
      <div className="mt-6">
        <DataState>
          {list.length === 0 ? (
            <EmptyState
              title={t('saved.empty')}
              desc={t('saved.emptyDesc')}
              action={
                <Link to="/exams" className="btn-primary">
                  {t('home.browse')}
                </Link>
              }
            />
          ) : (
            <ExamGrid exams={list} />
          )}
        </DataState>
      </div>
    </>
  )
}
