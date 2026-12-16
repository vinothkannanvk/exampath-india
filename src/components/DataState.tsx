import type { ReactNode } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'

/** Shows loading / error UI, otherwise renders children. */
export function DataState({ children }: { children: ReactNode }) {
  const { loading, error, reload } = useExams()
  const { t } = useLang()
  if (loading)
    return (
      <div role="status" className="flex items-center justify-center gap-3 py-24 text-slate-600">
        <Loader2 className="animate-spin" aria-hidden="true" /> {t('common.loading')}
      </div>
    )
  if (error)
    return (
      <div role="alert" className="card mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center">
        <AlertCircle className="text-red-600" size={36} aria-hidden="true" />
        <h2 className="text-lg font-bold">{t('common.errorTitle')}</h2>
        <p className="text-sm text-slate-600">{t('common.errorDesc')}</p>
        <button type="button" className="btn-primary" onClick={reload}>
          {t('common.retry')}
        </button>
      </div>
    )
  return <>{children}</>
}
