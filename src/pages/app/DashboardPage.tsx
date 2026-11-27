import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePmsStore } from '@/stores/pms'
import { OCCUPANCY_SERIES } from '@/data/mock'
import { TODAY } from '@/data/mock'
import {
  computeMetrics,
  countRoomsByStatus,
  arrivalsToday,
  departuresToday,
  revenueByChannel,
  channelOrder,
  guestById,
  roomTypeById,
} from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/hotel/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import { ReservationStatusPill } from '@/components/hotel/StatusPill'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const rooms = usePmsStore((s) => s.rooms)
  const reservations = usePmsStore((s) => s.reservations)
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const guests = usePmsStore((s) => s.guests)

  const m = computeMetrics(rooms, reservations, roomTypes, TODAY)
  const statusCounts = countRoomsByStatus(rooms)
  const arrivals = arrivalsToday(reservations, TODAY)
  const departures = departuresToday(reservations, TODAY)
  const channels = channelOrder()
  const channelRev = revenueByChannel(reservations)

  const occupancyArea: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: OCCUPANCY_SERIES.categories },
    yaxis: { max: 100, labels: { formatter: (v) => `${Math.round(v)}%` } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
    legend: { show: false },
  }

  const channelDonut: ApexOptions = {
    labels: channels.map((c) => t(`channels.${c}`)),
    legend: { position: 'bottom' },
    colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec'],
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }

  const hotelStatus: { key: keyof typeof statusCounts; color: string }[] = [
    { key: 'livre', color: 'bg-success-500' },
    { key: 'ocupado', color: 'bg-brand-500' },
    { key: 'reservado', color: 'bg-gray-400' },
    { key: 'limpeza', color: 'bg-warning-500' },
    { key: 'manutencao', color: 'bg-error-500' },
  ]

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <KpiCard title={t('dashboard.kpis.occupancy')} value={`${m.occupancy}%`} icon="bed" accent="brand" trend="up" trendValue="4%" />
        <KpiCard title={t('dashboard.kpis.adr')} value={formatCurrency(m.adr, lang)} icon="tag" accent="success" trend="up" trendValue="6%" />
        <KpiCard title={t('dashboard.kpis.revpar')} value={formatCurrency(m.revpar, lang)} icon="trending-up" accent="info" />
        <KpiCard title={t('dashboard.kpis.checkinsToday')} value={`${m.arrivals} / ${m.departures}`} icon="key" accent="warning" hint={t('dashboard.kpis.checkinsHint')} />
        <KpiCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenueToday, lang)} icon="dollar" accent="brand" hint={t('dashboard.kpis.revenueHint')} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.occupancyTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="area" height={300} series={[{ name: t('dashboard.kpis.occupancy'), data: OCCUPANCY_SERIES.occupancy }]} options={occupancyArea} />
          </div>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.channelTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={channels.map((c) => channelRev[c])} options={channelDonut} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Arrivals */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.arrivalsToday')}</h3>
            <Link to="/app/checkin" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {arrivals.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noArrivals')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {arrivals.slice(0, 5).map((r) => {
                const g = guestById(guests, r.guestId)
                const rt = roomTypeById(roomTypes, r.roomTypeId)
                return (
                  <li key={r.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
                      <IconBase name="log-in" size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{g?.name}</p>
                      <p className="truncate text-xs text-muted">{rt?.name} · {r.code}</p>
                    </div>
                    <ReservationStatusPill status={r.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Departures */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.departuresToday')}</h3>
            <Link to="/app/checkin" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {departures.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noDepartures')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {departures.slice(0, 5).map((r) => {
                const g = guestById(guests, r.guestId)
                const rt = roomTypeById(roomTypes, r.roomTypeId)
                return (
                  <li key={r.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                      <IconBase name="logout" size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{g?.name}</p>
                      <p className="truncate text-xs text-muted">{rt?.name} · {r.code}</p>
                    </div>
                    <ReservationStatusPill status={r.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Hotel status */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.hotelStatus')}</h3>
            <Link to="/app/mapa" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('dashboard.viewMap')}</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {hotelStatus.map((s) => (
              <li key={s.key} className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${s.color}`} />
                <span className="flex-1 text-sm text-body">{t(`roomStatuses.${s.key}`)}</span>
                <span className="text-sm font-semibold text-heading">{statusCounts[s.key]}</span>
              </li>
            ))}
            <li className="flex items-center gap-3 border-t border-themed pt-3">
              <span className="h-3 w-3 rounded-full bg-gray-300" />
              <span className="flex-1 text-sm font-medium text-body">{t('dashboard.totalRooms')}</span>
              <span className="text-sm font-bold text-heading">{m.totalRooms}</span>
            </li>
          </ul>
        </div>
      </div>
    </>
  )
}
