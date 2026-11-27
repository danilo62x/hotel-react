import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

interface SelectFilter {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}

interface Props {
  search?: { value: string; onChange: (v: string) => void; placeholder?: string }
  selects?: SelectFilter[]
  onClear?: () => void
  children?: ReactNode
}

/** A compact filter toolbar: search + select dropdowns + optional clear. */
export default function FilterBar({ search, selects = [], onClear, children }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card flex flex-wrap items-center gap-3 rounded-xl border p-3">
      {search && (
        <div className="relative min-w-[200px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? t('common.search')}
            className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
      )}
      {selects.map((s, i) => (
        <select
          key={i}
          value={s.value}
          onChange={(e) => s.onChange(e.target.value)}
          className="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
        >
          {s.options.map((o) => (
            <option key={o.value} value={o.value} className="bg-white dark:bg-gray-dark">
              {o.label}
            </option>
          ))}
        </select>
      ))}
      {children}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-brand-600"
        >
          <IconBase name="x" size={14} /> {t('common.clearFilters')}
        </button>
      )}
    </div>
  )
}
