import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { filterRoomTypes } from '@/data/query'
import RoomTypeCard from '@/components/hotel/RoomTypeCard'
import BookingWidget from '@/components/hotel/BookingWidget'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const AMENITY_FILTERS = ['wifi', 'balcony', 'seaView', 'bathtub', 'workspace', 'jacuzzi']

export default function RoomsPage() {
  const { t } = useTranslation()
  usePageTitle(t('rooms.title'))
  const roomTypes = usePmsStore((s) => s.roomTypes)

  const [capacity, setCapacity] = useState(0)
  const [maxRate, setMaxRate] = useState(1000)
  const [amenities, setAmenities] = useState<string[]>([])

  const filtered = useMemo(
    () => filterRoomTypes(roomTypes, { capacity: capacity || undefined, maxRate, amenities }),
    [roomTypes, capacity, maxRate, amenities]
  )

  const toggleAmenity = (a: string) =>
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))

  const clear = () => {
    setCapacity(0)
    setMaxRate(1000)
    setAmenities([])
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-title-sm font-bold text-heading">{t('rooms.title')}</h1>
        <p className="mt-1 text-muted">{t('rooms.subtitle')}</p>
      </div>

      <div className="mb-8 rounded-2xl border border-themed surface-card p-5">
        <BookingWidget variant="row" submitLabel={t('booking.search')} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-heading">
              <IconBase name="sliders" size={18} /> {t('rooms.filters')}
            </h2>
            <button type="button" onClick={clear} className="text-xs font-medium text-brand-600 hover:text-brand-700">
              {t('common.clearFilters')}
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('rooms.capacity')}</label>
            <select
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
            >
              <option value={0} className="bg-white dark:bg-gray-dark">{t('common.all')}</option>
              {[1, 2, 3, 4].map((c) => (
                <option key={c} value={c} className="bg-white dark:bg-gray-dark">
                  {t('booking.guestCount', { count: c })}+
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              {t('rooms.maxRate')}: R$ {maxRate}
            </label>
            <input
              type="range"
              min={300}
              max={1000}
              step={20}
              value={maxRate}
              onChange={(e) => setMaxRate(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('rooms.amenities')}</label>
            <div className="space-y-2">
              {AMENITY_FILTERS.map((a) => (
                <label key={a} className="flex cursor-pointer items-center gap-2 text-sm text-body">
                  <input
                    type="checkbox"
                    checked={amenities.includes(a)}
                    onChange={() => toggleAmenity(a)}
                    className="h-4 w-4 rounded border-themed accent-brand-500"
                  />
                  {t(`amenities.${a}`)}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div>
          <p className="mb-4 text-sm text-muted">{t('rooms.resultsCount', { count: filtered.length })}</p>
          {filtered.length === 0 ? (
            <EmptyState icon="bed" title={t('rooms.emptyTitle')} description={t('rooms.emptyDesc')} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {filtered.map((rt) => (
                <RoomTypeCard key={rt.id} roomType={rt} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
