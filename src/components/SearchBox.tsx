import { Search } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { suggest } from '../lib/exams'

/** Search input with suggestions (ARIA combobox). Navigates to /exams?q=… */
export function SearchBox({ large = false, autoFocus = false, onDone }: { large?: boolean; autoFocus?: boolean; onDone?: () => void }) {
  const { t } = useLang()
  const { exams, authorities } = useExams()
  const nav = useNavigate()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()
  const items = useMemo(() => suggest(exams, authorities, text), [exams, authorities, text])

  const go = (q: string) => {
    const v = q.trim()
    setOpen(false)
    nav(v ? `/exams?q=${encodeURIComponent(v)}` : '/exams')
    onDone?.()
  }

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault()
        go(active >= 0 && items[active] ? items[active] : text)
      }}
    >
      <label htmlFor={`${listId}-in`} className="sr-only">
        {t('nav.search')}
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={large ? 20 : 18} aria-hidden="true" />
          <input
            id={`${listId}-in`}
            className={`input pl-10 ${large ? '!py-3.5 !text-base' : ''}`}
            type="search"
            autoFocus={autoFocus}
            autoComplete="off"
            role="combobox"
            aria-expanded={open && items.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            placeholder={t('home.searchPlaceholder')}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setOpen(true)
              setActive(-1)
            }}
            onBlur={() => window.setTimeout(() => setOpen(false), 120)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, items.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, -1))
              } else if (e.key === 'Escape') setOpen(false)
            }}
          />
        </div>
        <button type="submit" className="btn-accent">
          {t('home.search')}
        </button>
      </div>
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-lg">
          {items.map((s, i) => (
            <li
              key={s}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`cursor-pointer px-4 py-2 text-sm text-slate-800 ${i === active ? 'bg-navy-50' : 'hover:bg-slate-50'}`}
              onMouseDown={(e) => {
                e.preventDefault()
                go(s)
              }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}
