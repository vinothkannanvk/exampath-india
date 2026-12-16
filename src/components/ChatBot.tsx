import { Bot, MessageCircle, Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useExams } from '../hooks/useExams'
import { useLang } from '../hooks/useLang'
import { ruleBasedProvider, suggestionsFor } from '../lib/chatbot'
import type { BotReply } from '../lib/chatbot'

interface Msg {
  from: 'user' | 'bot'
  text: string
  reply?: BotReply
}

/**
 * ExamBuddy. Talks to a ChatProvider; today that is the rule-based provider.
 * An AI provider can be swapped in later without touching the rest of the site.
 */
export function ChatBot() {
  const { t, lang } = useLang()
  const { exams, authorities } = useExams()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' })
  }, [msgs, open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const ask = async (q: string) => {
    const text = q.trim()
    if (!text) return
    setInput('')
    const r = await ruleBasedProvider.reply(text, { exams, authorities, lang, t })
    setMsgs((m) => [...m, { from: 'user', text }, { from: 'bot', text: r.text, reply: r }])
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('chat.open')}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-saffron-500 px-4 py-3 font-bold text-navy-900 shadow-lg hover:bg-saffron-600"
      >
        <MessageCircle size={20} aria-hidden="true" /> ExamBuddy
      </button>
    )
  }

  const suggestions = suggestionsFor(t)
  return (
    <section
      role="dialog"
      aria-label={t('chat.title')}
      className="fixed inset-x-2 bottom-2 z-40 flex max-h-[85vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[24rem]"
    >
      <header className="flex items-center justify-between bg-navy-700 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Bot size={20} aria-hidden="true" />
          <div>
            <p className="font-bold leading-tight">{t('chat.title')}</p>
            <p className="text-[11px] text-navy-100">{t('chat.subtitle')}</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label={t('chat.close')} className="rounded-lg p-1 hover:bg-navy-600">
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <p className="bg-amber-50 px-4 py-2 text-[11px] text-amber-900">{t('chat.disclaimer')}</p>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3" aria-live="polite">
        <div className="max-w-[90%] whitespace-pre-line rounded-2xl rounded-tl-sm bg-slate-100 px-3 py-2 text-sm text-slate-800">
          {t('chat.welcome')}
        </div>
        {msgs.map((m, i) =>
          m.from === 'user' ? (
            <div key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-navy-700 px-3 py-2 text-sm text-white">
              {m.text}
            </div>
          ) : (
            <div key={i} className="max-w-[92%] rounded-2xl rounded-tl-sm bg-slate-100 px-3 py-2 text-sm text-slate-800">
              <p className="whitespace-pre-line">{m.text}</p>
              {m.reply && m.reply.links.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {m.reply.links.map((l, j) => (
                    <li key={j}>
                      {l.to ? (
                        <Link to={l.to} onClick={() => setOpen(false)} className="font-semibold text-navy-600 underline">
                          {l.label}
                        </Link>
                      ) : (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy-600 underline">
                          {l.label}
                          <span className="sr-only"> ({t('common.external')})</span>
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-slate-200 px-3 pt-2">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">{t('chat.suggested')}</p>
        <div className="flex gap-1.5 overflow-x-auto pb-2">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => ask(s)} className="shrink-0 rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-medium text-navy-700 hover:bg-navy-100">
              {s}
            </button>
          ))}
        </div>
      </div>

      <form
        className="flex gap-2 border-t border-slate-200 p-3"
        onSubmit={(e) => {
          e.preventDefault()
          void ask(input)
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          {t('chat.placeholder')}
        </label>
        <input id="chat-input" className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('chat.placeholder')} maxLength={300} autoComplete="off" />
        <button type="submit" className="btn-primary !px-3" aria-label={t('chat.send')}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
    </section>
  )
}
