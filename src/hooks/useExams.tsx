import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Authority, Exam } from '../types'
import { loadDataset } from '../lib/dataSource'
import type { Dataset } from '../lib/dataSource'
import type { SearchContext } from '../lib/exams'
import type { TKey } from '../i18n'
import { useLang } from './useLang'

interface ExamsCtx {
  exams: Exam[]
  authorities: Authority[]
  mode: Dataset['mode']
  loading: boolean
  error: boolean
  reload: () => void
  searchCtx: SearchContext
}

const Ctx = createContext<ExamsCtx | null>(null)

export function ExamsProvider({ children }: { children: ReactNode }) {
  const { t } = useLang()
  const [data, setData] = useState<Dataset | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const reload = useCallback(() => {
    setLoading(true)
    setError(false)
    loadDataset()
      .then((d) => setData(d))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  useEffect(reload, [reload])

  const value = useMemo<ExamsCtx>(() => {
    const authorities = data?.authorities ?? []
    return {
      exams: data?.exams ?? [],
      authorities,
      mode: data?.mode ?? 'demo',
      loading,
      error,
      reload,
      searchCtx: {
        authorities,
        labelFor: (kind, id) => t(`${kind === 'category' ? 'cat' : 'qual'}.${id}` as TKey),
      },
    }
  }, [data, loading, error, reload, t])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useExams(): ExamsCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useExams must be used inside ExamsProvider')
  return c
}
