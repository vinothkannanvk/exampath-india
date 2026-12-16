import { ShieldAlert } from 'lucide-react'
import { useLang } from '../hooks/useLang'
import { useTitle } from '../hooks/useTitle'
import type { TKey } from '../i18n'

export default function Guide() {
  const { t } = useLang()
  useTitle(t('nav.guide'))
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t('guide.title')}</h1>
      <p className="mt-2 text-slate-700">{t('guide.intro')}</p>
      <p className="mt-4 inline-block rounded-full bg-navy-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy-700">{t('guide.general')}</p>
      <ol className="mt-4 space-y-3">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <li key={n} className="card flex gap-4 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-saffron-500 font-extrabold text-navy-900">{n}</span>
            <div>
              <h2 className="text-base font-bold">{t(`guide.t${n}` as TKey)}</h2>
              <p className="mt-1 text-sm text-slate-700">{t(`guide.b${n}` as TKey)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
        <ShieldAlert className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
        <div>
          <p className="font-bold">{t('guide.warnTitle')}</p>
          <p className="mt-1">{t('guide.warn')}</p>
        </div>
      </div>
    </div>
  )
}
