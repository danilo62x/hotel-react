import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { guestById, roomById, roomTypeById } from '@/data/query'
import { formatCurrency, formatDate, nights } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { ReservationStatusPill } from './StatusPill'
import type { Reservation, ReservationStatus } from '@/data/types'

interface Props {
  reservation: Reservation | null
  onClose: () => void
}

const STATUSES: ReservationStatus[] = ['confirmada', 'checkin', 'checkout', 'cancelada', 'noshow']

export default function ReservationDrawer({ reservation, onClose }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const guests = usePmsStore((s) => s.guests)
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const rooms = usePmsStore((s) => s.rooms)
  const setStatus = usePmsStore((s) => s.setReservationStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  useEffect(() => {
    if (!reservation) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [reservation, onClose])

  if (!reservation) return null
  const guest = guestById(guests, reservation.guestId)
  const rt = roomTypeById(roomTypes, reservation.roomTypeId)
  const room = roomById(rooms, reservation.roomId)
  const n = nights(reservation.checkIn, reservation.checkOut)
  const balance = reservation.total - reservation.paid

  const Field = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800">
        <IconBase name={icon} size={16} />
      </span>
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-medium text-heading">{value}</p>
      </div>
    </div>
  )

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end bg-gray-900/50" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="surface-card flex h-full w-full max-w-md flex-col border-l shadow-theme-xl">
        <header className="flex items-center justify-between border-b border-themed px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-heading">{reservation.code}</h3>
            <div className="mt-1"><ReservationStatusPill status={reservation.status} /></div>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label={t('common.close')}>
            <IconBase name="x" size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <div className="flex items-center gap-3">
            <Avatar name={guest?.name} size="lg" />
            <div>
              <p className="text-lg font-semibold text-heading">{guest?.name}</p>
              <p className="text-sm text-muted">{guest?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field icon="calendar" label={t('booking.checkIn')} value={formatDate(reservation.checkIn, lang)} />
            <Field icon="calendar" label={t('booking.checkOut')} value={formatDate(reservation.checkOut, lang)} />
            <Field icon="bed" label={t('reservations.roomType')} value={rt?.name ?? '—'} />
            <Field icon="door" label={t('reservations.room')} value={room ? room.number : t('reservations.unassigned')} />
            <Field icon="users" label={t('booking.guests')} value={t('booking.guestCount', { count: reservation.guests })} />
            <Field icon="globe" label={t('reservations.channel')} value={t(`channels.${reservation.channel}`)} />
          </div>

          <div className="rounded-xl border border-themed p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('reservations.billing')}</p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted">{t('reservations.nights', { count: n })}</span><span className="text-heading">{formatCurrency(reservation.total, lang)}</span></div>
              <div className="flex justify-between"><span className="text-muted">{t('reservations.paid')}</span><span className="text-success-600">{formatCurrency(reservation.paid, lang)}</span></div>
              <div className="flex justify-between border-t border-themed pt-1.5 font-semibold"><span className="text-heading">{t('reservations.balance')}</span><span className={balance > 0 ? 'text-error-600' : 'text-success-600'}>{formatCurrency(balance, lang)}</span></div>
            </div>
          </div>

          {reservation.notes && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('reservations.notes')}</p>
              <p className="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{reservation.notes}</p>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('reservations.changeStatus')}</p>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setStatus(reservation.id, s); notify(t('reservations.statusUpdated')) }}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    reservation.status === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
                  }`}
                >
                  {t(`reservationStatuses.${s}`)}
                </button>
              ))}
            </div>
          </div>

          {guest && guest.tier === 'ouro' && (
            <Badge color="warning" icon="star">{t('reservations.vipGuest')}</Badge>
          )}
        </div>
      </aside>
    </div>,
    document.body
  )
}
