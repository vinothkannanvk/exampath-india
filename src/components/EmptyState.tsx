import type { ReactNode } from 'react'
import { SearchX } from 'lucide-react'

export function EmptyState({ title, desc, action, level = 2 }: { title: string; desc?: string; action?: ReactNode; level?: 1 | 2 }) {
  const H = `h${level}` as 'h1' | 'h2'
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <SearchX className="text-slate-400" size={40} aria-hidden="true" />
      <H className="mt-3 text-lg font-bold">{title}</H>
      {desc && <p className="mt-1 max-w-md text-sm text-slate-600">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
