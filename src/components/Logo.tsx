import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { useLang } from '../hooks/useLang'

export function Logo({ light = false }: { light?: boolean }) {
  const { t } = useLang()
  return (
    <Link to="/" className="flex items-center gap-2" aria-label={`${t('app.name')} — ${t('nav.home')}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy-700 text-saffron-400">
        <Compass size={20} aria-hidden="true" />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy-800'}`}>
        ExamPath<span className="text-saffron-500"> India</span>
      </span>
    </Link>
  )
}
