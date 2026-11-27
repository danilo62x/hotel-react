import { useTranslation } from 'react-i18next'
import { formatCurrency, formatWeekday } from '@/lib/format'
import type { RateEntry } from '@/data/types'

interface Props {
  /** rate entries for a single room type, sorted by date */
  entries: RateEntry[]
  lang: string
  selectedCheckIn?: string
  selectedCheckOut?: string
  onPick?: (date: string) => void
}

/**
 * A compact month-style availability strip for the public room detail page:
 * shows nightly rate per day, dims closed/sold-out nights, highlights the
 * selected stay window.
 */
export default function AvailabilityCalendar({ entries, lang, selectedCheckIn, selectedCheckOut, onPick }: Props) {
  const { t } = useTranslation()

  return (
    <div>
      <div className="grid grid-cols-7 gap-2">
        {entries.map((e) => {
          const inStay =
            selectedCheckIn && selectedCheckOut && e.date >= selectedCheckIn && e.date < selectedCheckOut
          const disabled = e.closed || e.available === 0
          const day = new Date(e.date + 'T00:00:00').getDate()
          return (
            <button
              key={e.date}
              type="button"
              disabled={disabled}
              onClick={() => onPick?.(e.date)}
              className={`flex flex-col items-center rounded-lg border px-1 py-2 text-center transition ${
                disabled
                  ? 'cursor-not-allowed border-themed opacity-40'
                  : inStay
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : 'border-themed hover:border-brand-300'
              }`}
            >
              <span className={`text-[10px] ${inStay ? 'text-white/80' : 'text-muted'}`}>{formatWeekday(e.date, lang)}</span>
              <span className={`text-sm font-semibold ${inStay ? 'text-white' : 'text-heading'}`}>{day}</span>
              <span className={`text-[10px] ${inStay ? 'text-white/90' : 'text-muted'}`}>
                {disabled ? '—' : formatCurrency(e.rate, lang)}
              </span>
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> {t('rates.selected')}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-gray-600" /> {t('rates.unavailable')}</span>
      </div>
    </div>
  )
}
