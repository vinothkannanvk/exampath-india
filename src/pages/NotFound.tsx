import { Link } from 'react-router-dom'
import { useLang } from '../hooks/useLang'
import { useTitle } from '../hooks/useTitle'

export default function NotFound() {
  const { t } = useLang()
  useTitle(t('notfound.title'))
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-extrabold">{t('notfound.title')}</h1>
      <p className="mt-2 text-slate-600">{t('notfound.desc')}</p>
      <Link to="/" className="btn-primary mt-6">
        {t('notfound.home')}
      </Link>
    </div>
  )
}
