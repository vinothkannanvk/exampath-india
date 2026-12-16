import { FlaskConical } from 'lucide-react'
import { useLang } from '../hooks/useLang'

export function DemoBanner() {
  const { t } = useLang()
  return (
    <div role="note" className="flex items-start gap-3 rounded-2xl border border-saffron-400 bg-saffron-50 p-4 text-sm text-navy-900">
      <FlaskConical className="mt-0.5 shrink-0 text-saffron-700" size={20} aria-hidden="true" />
      <div>
        <p className="font-bold">
          {t('sample.bannerTitle')} · {t('sample.label')}
        </p>
        <p className="mt-0.5">{t('sample.bannerBody')}</p>
      </div>
    </div>
  )
}
