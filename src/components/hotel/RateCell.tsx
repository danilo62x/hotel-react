import { formatCurrency } from '@/lib/format'
import type { RateEntry } from '@/data/types'

interface Props {
  entry: RateEntry
  lang: string
  onClick?: (entry: RateEntry) => void
}

/** A single editable rate/availability cell in the rate calendar grid. */
export default function RateCell({ entry, lang, onClick }: Props) {
  const base =
    'flex w-full flex-col items-center gap-0.5 rounded-lg border px-2 py-2 text-center text-xs transition'
  const tone = entry.closed
    ? 'border-error-200 bg-error-50 text-error-600 dark:border-error-500/30 dark:bg-error-500/10'
    : entry.available === 0
      ? 'border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10'
      : 'border-themed hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5'

  return (
    <button type="button" onClick={() => onClick?.(entry)} className={`${base} ${tone}`}>
      <span className="font-semibold text-heading">{formatCurrency(entry.rate, lang)}</span>
      {entry.closed ? (
        <span className="font-medium">—</span>
      ) : (
        <span className="text-muted">{entry.available}</span>
      )}
    </button>
  )
}
