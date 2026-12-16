import { SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DataState } from '../components/DataState'
import { EmptyState } from '../components/EmptyState'
import { ExamGrid } from '../components/ExamGrid'
import { Filters } from '../components/Filters'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { useTitle } from '../hooks/useTitle'
import { filterExams, sortExams, uniqueStates } from '../lib/exams'
import { filtersFromParams, hasActiveFilters, paramsFromFilters, sortFromParams } from '../lib/filterParams'
import type { Filters as F, GovLevel, SortKey } from '../types'
import type { TKey } from '../i18n'

/** One page for All / State / Central — `preset` locks the government level. */
export default function Exams({ preset }: { preset?: GovLevel }) {
  const { t } = useLang()
  const { exams, searchCtx } = useExams()
  const [params, setParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const titleKey: TKey = preset === 'state' ? 'page.state' : preset === 'central' ? 'page.central' : 'page.all'
  useTitle(t(titleKey))

  const parsed = filtersFromParams(params)
  const filters: F = preset ? { ...parsed, level: preset } : parsed
  const sort = sortFromParams(params)

  const update = (next: F, nextSort: SortKey = sort) => setParams(paramsFromFilters(preset ? { ...next, level: '' } : next, nextSort), { replace: true })

  const results = useMemo(
    () => sortExams(filterExams(exams, filters, searchCtx), sort),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams, params, searchCtx, preset],
  )
  const states = useMemo(() => uniqueStates(exams), [exams])
  const canClear = hasActiveFilters(preset ? { ...filters, level: '' } : filters)

  return (
    <>
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t(titleKey)}</h1>
      <DataState>
        <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div>
            <button type="button" className="btn-ghost w-full lg:hidden" aria-expanded={showFilters} aria-controls="filters-panel" onClick={() => setShowFilters((s) => !s)}>
              <SlidersHorizontal size={16} aria-hidden="true" /> {showFilters ? t('f.hide') : t('f.show')}
            </button>
            <aside id="filters-panel" className={`card mt-3 p-4 lg:mt-0 lg:block ${showFilters ? 'block' : 'hidden'}`} aria-label={t('f.title')}>
              <Filters
                value={filters}
                onChange={(n) => update(n)}
                sort={sort}
                onSort={(s) => update(filters, s)}
                states={states}
                lockLevel={!!preset}
                canClear={canClear}
                onClear={() => update({ ...filters, query: '', level: '', state: '', qualification: '', category: '', status: '', maxFee: '', age: '' })}
              />
            </aside>
          </div>

          <section aria-live="polite">
            <p className="mb-3 text-sm font-semibold text-slate-700" role="status">
              {results.length === 1 ? t('f.results1') : t('f.results', { count: results.length })}
            </p>
            {results.length === 0 ? (
              <EmptyState
                title={t('results.emptyTitle')}
                desc={t('results.emptyDesc')}
                action={
                  canClear ? (
                    <button type="button" className="btn-primary" onClick={() => update({ ...filters, query: '', level: '', state: '', qualification: '', category: '', status: '', maxFee: '', age: '' })}>
                      {t('f.clear')}
                    </button>
                  ) : undefined
                }
              />
            ) : (
              <ExamGrid exams={results} />
            )}
          </section>
        </div>
      </DataState>
    </>
  )
}
