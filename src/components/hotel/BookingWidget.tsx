import { useTranslation } from 'react-i18next'
import { useBookingStore } from '@/stores/booking'
import { nights, todayISO } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  /** layout: inline row (home hero) or stacked (sidebar on detail page) */
  variant?: 'row' | 'stacked'
  onSubmit?: () => void
  submitLabel?: string
}

export default function BookingWidget({ variant = 'row', onSubmit, submitLabel }: Props) {
  const { t } = useTranslation()
  const checkIn = useBookingStore((s) => s.checkIn)
  const checkOut = useBookingStore((s) => s.checkOut)
  const guests = useBookingStore((s) => s.guests)
  const setDates = useBookingStore((s) => s.setDates)
  const setGuests = useBookingStore((s) => s.setGuests)

  const n = nights(checkIn, checkOut)
  const today = todayISO()

  const handleCheckIn = (v: string) => {
    const co = v >= checkOut ? new Date(new Date(v).getTime() + 86400000).toISOString().slice(0, 10) : checkOut
    setDates(v, co)
  }
  const handleCheckOut = (v: string) => {
    if (v > checkIn) setDates(checkIn, v)
  }

  const fieldCls =
    'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

  const wrap = variant === 'row' ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end' : 'space-y-3'

  return (
    <div className={wrap}>
      <label className="block">
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <IconBase name="calendar" size={14} /> {t('booking.checkIn')}
        </span>
        <input type="date" min={today} value={checkIn} onChange={(e) => handleCheckIn(e.target.value)} className={fieldCls} />
      </label>
      <label className="block">
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <IconBase name="calendar" size={14} /> {t('booking.checkOut')}
        </span>
        <input type="date" min={checkIn} value={checkOut} onChange={(e) => handleCheckOut(e.target.value)} className={fieldCls} />
      </label>
      <label className="block">
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <IconBase name="users" size={14} /> {t('booking.guests')}
        </span>
        <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={fieldCls}>
          {[1, 2, 3, 4, 5, 6].map((g) => (
            <option key={g} value={g} className="bg-white dark:bg-gray-dark">
              {t('booking.guestCount', { count: g })}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={onSubmit}
        className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="search" size={16} />
        {submitLabel ?? t('booking.search')}
      </button>
      {variant === 'stacked' && (
        <p className="text-center text-xs text-muted">{t('booking.nights', { count: n })}</p>
      )}
    </div>
  )
}
