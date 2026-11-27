import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { filterReservations, guestById, roomTypeById } from '@/data/query'
import { formatCurrency, formatDate, todayISO, addDays } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar from '@/components/hotel/FilterBar'
import ModalBase from '@/components/ui/ModalBase'
import ReservationDrawer from '@/components/hotel/ReservationDrawer'
import IconBase from '@/components/ui/IconBase'
import { ReservationStatusPill } from '@/components/hotel/StatusPill'
import type { Channel, Reservation, ReservationStatus } from '@/data/types'

const STATUSES: ReservationStatus[] = ['confirmada', 'checkin', 'checkout', 'cancelada', 'noshow']
const CHANNELS: Channel[] = ['direto', 'booking', 'expedia', 'airbnb']

export default function ReservationsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('reservations.title'))
  const lang = i18n.language
  const reservations = usePmsStore((s) => s.reservations)
  const guests = usePmsStore((s) => s.guests)
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const filters = usePmsStore((s) => s.filters)
  const setFilters = usePmsStore((s) => s.setFilters)
  const resetFilters = usePmsStore((s) => s.resetFilters)
  const createReservation = usePmsStore((s) => s.createReservation)
  const notify = useUiStore((s) => s.notifySuccess)

  const [selected, setSelected] = useState<Reservation | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState({
    guestId: guests[0]?.id ?? 0,
    roomTypeId: roomTypes[0]?.id ?? 0,
    checkIn: todayISO(),
    checkOut: addDays(todayISO(), 2),
    guests: 2,
    channel: 'direto' as Channel,
  })

  const filtered = useMemo(
    () => filterReservations(reservations, guests, filters),
    [reservations, guests, filters]
  )

  const columns = useMemo<ColumnDef<Reservation, any>[]>(
    () => [
      {
        header: t('reservations.columns.code'),
        accessorKey: 'code',
        cell: (c) => <span className="font-medium text-heading">{c.getValue()}</span>,
      },
      {
        header: t('reservations.columns.guest'),
        id: 'guest',
        accessorFn: (r) => guestById(guests, r.guestId)?.name ?? '',
        cell: (c) => <span className="text-body">{c.getValue()}</span>,
      },
      {
        header: t('reservations.columns.roomType'),
        id: 'roomType',
        accessorFn: (r) => roomTypeById(roomTypes, r.roomTypeId)?.name ?? '',
        cell: (c) => <span className="text-muted">{c.getValue()}</span>,
      },
      {
        header: t('reservations.columns.checkIn'),
        accessorKey: 'checkIn',
        cell: (c) => <span className="text-muted">{formatDate(c.getValue(), lang)}</span>,
      },
      {
        header: t('reservations.columns.channel'),
        accessorKey: 'channel',
        cell: (c) => <span className="text-muted">{t(`channels.${c.getValue() as Channel}`)}</span>,
      },
      {
        header: t('reservations.columns.total'),
        accessorKey: 'total',
        cell: (c) => <span className="font-medium text-heading">{formatCurrency(c.getValue(), lang)}</span>,
      },
      {
        header: t('reservations.columns.status'),
        accessorKey: 'status',
        cell: (c) => <ReservationStatusPill status={c.getValue() as ReservationStatus} />,
      },
      {
        header: '',
        id: 'actions',
        cell: (c) => (
          <button
            type="button"
            onClick={() => setSelected(c.row.original)}
            className="rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body hover:border-brand-300"
          >
            {t('common.viewDetails')}
          </button>
        ),
      },
    ],
    [guests, roomTypes, lang, t]
  )

  const handleCreate = () => {
    createReservation(draft)
    setCreateOpen(false)
    notify(t('reservations.created'))
  }

  const selectCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

  return (
    <>
      <PageHeader
        title={t('reservations.title')}
        subtitle={t('reservations.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('reservations.new')}
          </button>
        }
      />

      <div className="mb-4">
        <FilterBar
          search={{ value: filters.query ?? '', onChange: (v) => setFilters({ query: v }), placeholder: t('reservations.searchPlaceholder') }}
          selects={[
            {
              value: filters.status ?? '',
              onChange: (v) => setFilters({ status: v as ReservationStatus | '' }),
              options: [{ value: '', label: t('reservations.allStatuses') }, ...STATUSES.map((s) => ({ value: s, label: t(`reservationStatuses.${s}`) }))],
            },
            {
              value: filters.channel ?? '',
              onChange: (v) => setFilters({ channel: v as Channel | '' }),
              options: [{ value: '', label: t('reservations.allChannels') }, ...CHANNELS.map((c) => ({ value: c, label: t(`channels.${c}`) }))],
            },
          ]}
          onClear={resetFilters}
        />
      </div>

      <DataTable columns={columns} data={filtered} searchable={false} pageSize={8} />

      <ReservationDrawer reservation={selected} onClose={() => setSelected(null)} />

      <ModalBase
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('reservations.newTitle')}
        size="md"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={handleCreate} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('reservations.create')}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('reservations.guest')}</label>
            <select className={selectCls} value={draft.guestId} onChange={(e) => setDraft({ ...draft, guestId: Number(e.target.value) })}>
              {guests.map((g) => (
                <option key={g.id} value={g.id} className="bg-white dark:bg-gray-dark">{g.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('reservations.roomType')}</label>
            <select className={selectCls} value={draft.roomTypeId} onChange={(e) => setDraft({ ...draft, roomTypeId: Number(e.target.value) })}>
              {roomTypes.map((rt) => (
                <option key={rt.id} value={rt.id} className="bg-white dark:bg-gray-dark">{rt.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.checkIn')}</label>
              <input type="date" className={selectCls} value={draft.checkIn} onChange={(e) => setDraft({ ...draft, checkIn: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.checkOut')}</label>
              <input type="date" className={selectCls} value={draft.checkOut} onChange={(e) => setDraft({ ...draft, checkOut: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.guests')}</label>
              <input type="number" min={1} max={6} className={selectCls} value={draft.guests} onChange={(e) => setDraft({ ...draft, guests: Number(e.target.value) })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('reservations.channel')}</label>
              <select className={selectCls} value={draft.channel} onChange={(e) => setDraft({ ...draft, channel: e.target.value as Channel })}>
                {CHANNELS.map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-gray-dark">{t(`channels.${c}`)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </ModalBase>
    </>
  )
}
