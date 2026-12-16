import { X } from 'lucide-react'
import { CATEGORY_IDS, QUALIFICATION_IDS } from '../types'
import type { ApplicationStatus, Filters as F, SortKey } from '../types'
import { useLang } from '../hooks/useLang'
import type { TKey } from '../i18n'

const STATUS_OPTIONS: ApplicationStatus[] = ['open', 'closing-soon', 'upcoming', 'closed', 'unconfirmed', 'cancelled', 'postponed']

interface Props {
  value: F
  onChange: (next: F) => void
  sort: SortKey
  onSort: (s: SortKey) => void
  states: string[]
  lockLevel: boolean
  onClear: () => void
  canClear: boolean
}

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-slate-600">{hint}</p>}
    </div>
  )
}

export function Filters({ value, onChange, sort, onSort, states, lockLevel, onClear, canClear }: Props) {
  const { t } = useLang()
  const set = <K extends keyof F>(k: K, v: F[K]) => onChange({ ...value, [k]: v })

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label={t('f.title')}>
      <Field id="f-q" label={t('f.search')}>
        <input id="f-q" className="input" type="search" placeholder={t('f.searchPlaceholder')} value={value.query} onChange={(e) => set('query', e.target.value)} />
      </Field>

      {!lockLevel && (
        <Field id="f-level" label={t('f.level')}>
          <select id="f-level" className="input" value={value.level} onChange={(e) => set('level', e.target.value as F['level'])}>
            <option value="">{t('f.any')}</option>
            <option value="central">{t('f.central')}</option>
            <option value="state">{t('f.state')}</option>
          </select>
        </Field>
      )}

      <Field id="f-state" label={t('f.stateLabel')}>
        <select id="f-state" className="input" value={value.state} onChange={(e) => set('state', e.target.value)}>
          <option value="">{t('f.any')}</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>

      <Field id="f-qual" label={t('f.qualification')}>
        <select id="f-qual" className="input" value={value.qualification} onChange={(e) => set('qualification', e.target.value as F['qualification'])}>
          <option value="">{t('f.any')}</option>
          {QUALIFICATION_IDS.map((q) => (
            <option key={q} value={q}>
              {t(`qual.${q}` as TKey)}
            </option>
          ))}
        </select>
      </Field>

      <Field id="f-cat" label={t('f.category')}>
        <select id="f-cat" className="input" value={value.category} onChange={(e) => set('category', e.target.value as F['category'])}>
          <option value="">{t('f.any')}</option>
          {CATEGORY_IDS.map((c) => (
            <option key={c} value={c}>
              {t(`cat.${c}` as TKey)}
            </option>
          ))}
        </select>
      </Field>

      <Field id="f-status" label={t('f.status')}>
        <select id="f-status" className="input" value={value.status} onChange={(e) => set('status', e.target.value as F['status'])}>
          <option value="">{t('f.any')}</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {t(`status.${s}` as TKey)}
            </option>
          ))}
        </select>
      </Field>

      <Field id="f-fee" label={t('f.maxFee')} hint={t('f.maxFeeHint')}>
        <input id="f-fee" className="input" inputMode="numeric" pattern="[0-9]*" value={value.maxFee} onChange={(e) => set('maxFee', e.target.value.replace(/\D/g, '').slice(0, 7))} />
      </Field>

      <Field id="f-age" label={t('f.age')} hint={t('f.ageHint')}>
        <input id="f-age" className="input" inputMode="numeric" pattern="[0-9]*" value={value.age} onChange={(e) => set('age', e.target.value.replace(/\D/g, '').slice(0, 3))} />
      </Field>

      <Field id="f-sort" label={t('f.sort')}>
        <select id="f-sort" className="input" value={sort} onChange={(e) => onSort(e.target.value as SortKey)}>
          <option value="deadline">{t('sort.deadline')}</option>
          <option value="examDate">{t('sort.examDate')}</option>
          <option value="updated">{t('sort.updated')}</option>
        </select>
      </Field>

      <button type="button" className="btn-ghost w-full" onClick={onClear} disabled={!canClear}>
        <X size={16} aria-hidden="true" /> {t('f.clear')}
      </button>
    </form>
  )
}
