import { Menu, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChatBot } from '../components/ChatBot'
import { Logo } from '../components/Logo'
import { SearchBox } from '../components/SearchBox'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { useSaved } from '../hooks/useSaved'
import type { TKey } from '../i18n'

const NAV: { to: string; key: TKey; end?: boolean }[] = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/exams', key: 'nav.all', end: true },
  { to: '/state', key: 'nav.state' },
  { to: '/central', key: 'nav.central' },
  { to: '/guide', key: 'nav.guide' },
  { to: '/saved', key: 'nav.saved' },
]

function LangToggle() {
  const { lang, setLang, t } = useLang()
  return (
    <div role="group" aria-label={t('nav.language')} className="flex overflow-hidden rounded-lg border border-slate-300 text-sm font-semibold">
      {(['en', 'ta'] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`px-2.5 py-1.5 ${lang === l ? 'bg-navy-700 text-white' : 'bg-white text-navy-700 hover:bg-slate-50'}`}
        >
          {t(`lang.${l}` as TKey)}
        </button>
      ))}
    </div>
  )
}

export function Layout() {
  const { t } = useLang()
  const { saved } = useSaved()
  const { mode } = useExams()
  const loc = useLocation()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)

  useEffect(() => {
    setMenu(false)
    setSearch(false)
    window.scrollTo?.(0, 0)
  }, [loc.pathname])

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-navy-50 text-navy-800' : 'text-slate-700 hover:bg-slate-100'}`

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold">
        {t('a11y.skip')}
      </a>
      <div className="h-1 bg-gradient-to-r from-saffron-500 via-white to-emerald-600" aria-hidden="true" />
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <nav aria-label={t('nav.main')} className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
                {t(n.key)}
                {n.to === '/saved' && saved.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-saffron-500 px-1.5 text-xs text-navy-900">{saved.length}</span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSearch((s) => !s)} aria-expanded={search} aria-label={t('nav.search')} className="rounded-lg p-2 text-navy-700 hover:bg-slate-100">
              <Search size={20} aria-hidden="true" />
            </button>
            <LangToggle />
            <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu ? t('nav.closeMenu') : t('nav.menu')} className="rounded-lg p-2 text-navy-700 hover:bg-slate-100 lg:hidden">
              {menu ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {search && (
          <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
            <div className="mx-auto max-w-3xl">
              <SearchBox autoFocus onDone={() => setSearch(false)} />
            </div>
          </div>
        )}
        {menu && (
          <nav id="mobile-nav" aria-label={t('nav.main')} className="border-t border-slate-100 px-4 pb-3 lg:hidden">
            <ul className="flex flex-col gap-1 pt-2">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} className={(s) => `block ${linkCls(s)}`}>
                    {t(n.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="mt-8 bg-navy-900 text-slate-300">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-8 text-sm">
          <Logo light />
          <p className="font-semibold text-saffron-400">{t('app.tagline')}</p>
          <p>{t('footer.disclaimer')}</p>
          <p>{t('footer.privacy')}</p>
          <p className="text-xs text-slate-400">
            {mode === 'demo' && <>{t('mode.demo')} · </>}
            <Link to="/guide" className="underline">
              {t('nav.guide')}
            </Link>
          </p>
        </div>
      </footer>
      <ChatBot />
    </div>
  )
}
