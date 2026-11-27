import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { TODAY } from '@/data/mock'
import { arrivalsToday, departuresToday, guestById, roomTypeById, roomById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import type { Reservation } from '@/data/types'

export default function CheckinPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('checkin.title'))
  const lang = i18n.language
  const reservations = usePmsStore((s) => s.reservations)
  const guests = usePmsStore((s) => s.guests)
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const rooms = usePmsStore((s) => s.rooms)
  const checkIn = usePmsStore((s) => s.checkIn)
  const checkOut = usePmsStore((s) => s.checkOut)
  const notify = useUiStore((s) => s.notifySuccess)

  const [tab, setTab] = useState(0)
  const [assigning, setAssigning] = useState<Reservation | null>(null)
  const [closing, setClosing] = useState<Reservation | null>(null)
  const [roomChoice, setRoomChoice] = useState<number>(0)

  const arrivals = arrivalsToday(reservations, TODAY)
  const departures = departuresToday(reservations, TODAY)

  const openAssign = (r: Reservation) => {
    const free = rooms.find((rm) => rm.roomTypeId === r.roomTypeId && rm.status === 'livre')
    setRoomChoice(r.roomId ?? free?.id ?? rooms.find((rm) => rm.status === 'livre')?.id ?? rooms[0].id)
    setAssigning(r)
  }

  const confirmCheckIn = () => {
    if (!assigning) return
    checkIn(assigning.id, roomChoice)
    notify(t('checkin.checkedIn', { code: assigning.code }))
    setAssigning(null)
  }

  const confirmCheckOut = () => {
    if (!closing) return
    checkOut(closing.id)
    notify(t('checkin.checkedOut', { code: closing.code }))
    setClosing(null)
  }

  const Row = ({ r, kind }: { r: Reservation; kind: 'arrival' | 'departure' }) => {
    const g = guestById(guests, r.guestId)
    const rt = roomTypeById(roomTypes, r.roomTypeId)
    const room = roomById(rooms, r.roomId)
    const balance = r.total - r.paid
    return (
      <div className="surface-card flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <Avatar name={g?.name} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold text-heading">{g?.name}</p>
              {g?.tier === 'ouro' && <Badge color="warning" icon="star">VIP</Badge>}
            </div>
            <p className="truncate text-sm text-muted">{r.code} · {rt?.name}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div>
            <p className="text-xs text-muted">{kind === 'arrival' ? t('booking.checkOut') : t('booking.checkIn')}</p>
            <p className="font-medium text-heading">{formatDate(kind === 'arrival' ? r.checkOut : r.checkIn, lang)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">{t('reservations.room')}</p>
            <p className="font-medium text-heading">{room ? room.number : t('reservations.unassigned')}</p>
          </div>
          {kind === 'departure' && (
            <div>
              <p className="text-xs text-muted">{t('reservations.balance')}</p>
              <p className={`font-medium ${balance > 0 ? 'text-error-600' : 'text-success-600'}`}>{formatCurrency(balance, lang)}</p>
            </div>
          )}
          {kind === 'arrival' ? (
            <button
              type="button"
              onClick={() => openAssign(r)}
              disabled={r.status === 'checkin'}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <IconBase name="log-in" size={16} /> {r.status === 'checkin' ? t('checkin.done') : t('checkin.doCheckIn')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setClosing(r)}
              disabled={r.status === 'checkout'}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:border-brand-300 disabled:opacity-50"
            >
              <IconBase name="logout" size={16} /> {r.status === 'checkout' ? t('checkin.done') : t('checkin.doCheckOut')}
            </button>
          )}
        </div>
      </div>
    )
  }

  const arrivalsPanel =
    arrivals.length === 0 ? (
      <EmptyState icon="log-in" title={t('checkin.noArrivals')} />
    ) : (
      <div className="space-y-3">{arrivals.map((r) => <Row key={r.id} r={r} kind="arrival" />)}</div>
    )

  const departuresPanel =
    departures.length === 0 ? (
      <EmptyState icon="logout" title={t('checkin.noDepartures')} />
    ) : (
      <div className="space-y-3">{departures.map((r) => <Row key={r.id} r={r} kind="departure" />)}</div>
    )

  const freeRooms = assigning ? rooms.filter((rm) => rm.roomTypeId === assigning.roomTypeId && (rm.status === 'livre' || rm.id === assigning.roomId)) : []
  const assignType = assigning ? roomTypeById(roomTypes, assigning.roomTypeId) : undefined
  const closingGuest = closing ? guestById(guests, closing.guestId) : undefined

  return (
    <>
      <PageHeader title={t('checkin.title')} subtitle={t('checkin.subtitle')} />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { label: `${t('checkin.arrivals')} (${arrivals.length})`, icon: 'log-in', content: arrivalsPanel },
          { label: `${t('checkin.departures')} (${departures.length})`, icon: 'logout', content: departuresPanel },
        ]}
      />

      {/* Check-in: assign room */}
      <ModalBase
        open={assigning !== null}
        onClose={() => setAssigning(null)}
        title={t('checkin.assignRoom')}
        subtitle={assigning ? `${assigning.code} · ${assignType?.name}` : ''}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{t('common.cancel')}</button>
            <button type="button" onClick={confirmCheckIn} disabled={!roomChoice} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50">{t('checkin.confirm')}</button>
          </>
        )}
      >
        {freeRooms.length === 0 ? (
          <p className="text-sm text-muted">{t('checkin.noFreeRooms')}</p>
        ) : (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('checkin.selectRoom')}</label>
            <select
              value={roomChoice}
              onChange={(e) => setRoomChoice(Number(e.target.value))}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
            >
              {freeRooms.map((rm) => (
                <option key={rm.id} value={rm.id} className="bg-white dark:bg-gray-dark">
                  {t('roomMap.floor', { floor: rm.floor })} · {rm.number}
                </option>
              ))}
            </select>
          </div>
        )}
      </ModalBase>

      {/* Check-out: close account */}
      <ModalBase
        open={closing !== null}
        onClose={() => setClosing(null)}
        title={t('checkin.closeAccount')}
        subtitle={closing ? `${closing.code} · ${closingGuest?.name}` : ''}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{t('common.cancel')}</button>
            <button type="button" onClick={confirmCheckOut} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{t('checkin.confirmCheckOut')}</button>
          </>
        )}
      >
        {closing && (
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-muted">{t('reservations.columns.total')}</span><span className="text-heading">{formatCurrency(closing.total, lang)}</span></div>
            <div className="flex justify-between"><span className="text-muted">{t('reservations.paid')}</span><span className="text-success-600">{formatCurrency(closing.paid, lang)}</span></div>
            <div className="flex justify-between border-t border-themed pt-1.5 font-semibold"><span className="text-heading">{t('reservations.balance')}</span><span className="text-heading">{formatCurrency(closing.total - closing.paid, lang)}</span></div>
            <p className="pt-2 text-xs text-muted">{t('checkin.closeHint')}</p>
          </div>
        )}
      </ModalBase>
    </>
  )
}
