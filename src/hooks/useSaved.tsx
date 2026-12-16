import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

const KEY = 'exampath.saved'

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

interface SavedCtx {
  saved: string[]
  isSaved: (id: string) => boolean
  toggle: (id: string) => void
}
const Ctx = createContext<SavedCtx | null>(null)

/** Saved exams live only in this browser (no account, no personal data). */
export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(read)
  const toggle = useCallback((id: string) => {
    setSaved((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])
  const value = useMemo(() => ({ saved, toggle, isSaved: (id: string) => saved.includes(id) }), [saved, toggle])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSaved(): SavedCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSaved must be used inside SavedProvider')
  return c
}
