import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { roomTypeById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import GuestCard from '@/components/hotel/GuestCard'
import FilterBar from '@/components/hotel/FilterBar'
import Pagination from '@/components/ui/Pagination'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { ReservationStatusPill } from '@/components/hotel/StatusPill'
import type { Guest } from '@/data/types'

const TIER_COLOR = { ouro: 'warning', prata: 'gray', bronze: 'brand' } as const
const PAGE_SIZE = 9

export default function GuestsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('guests.title'))
  const lang = i18n.language
  const guests = usePmsStore((s) => s.guests)
  const reservations = usePmsStore((s) => s.reservations)
  const roomTypes = usePmsStore((s) => s.roomTypes)

  const [query, setQuery] = useState('')
  const [tier, setTier] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Guest | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return guests.filter((g) => {
      if (tier && g.tier !== tier) return false
      if (!q) return true
      return g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q) || g.document.toLowerCase().includes(q)
    })
  }, [guests, query, tier])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const history = selected ? reservations.filter((r) => r.guestId === selected.id) : []

  return (
    <>
      <PageHeader title={t('guests.title')} subtitle={t('guests.subtitle')} />

      <div className="mb-4">
        <FilterBar
          search={{ value: query, onChange: (v) => { setQuery(v); setPage(1) }, placeholder: t('guests.searchPlaceholder') }}
          selects={[
            {
              value: tier,
              onChange: (v) => { setTier(v); setPage(1) },
              options: [
                { value: '', label: t('guests.allTiers') },
                { value: 'ouro', label: t('tiers.ouro') },
                { value: 'prata', label: t('tiers.prata') },
                { value: 'bronze', label: t('tiers.bronze') },
              ],
            },
          ]}
          onClear={() => { setQuery(''); setTier(''); setPage(1) }}
        />
      </div>

      <p className="mb-4 text-sm text-muted">{t('guests.resultsCount', { count: filtered.length })}</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {pageItems.map((g) => (
          <GuestCard key={g.id} guest={g} onClick={setSelected} />
        ))}
      </div>

      <div className="mt-6">
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>

      <ModalBase open={selected !== null} onClose={() => setSelected(null)} title={t('guests.profile')} size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={selected.name} size="xl" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-semibold text-heading">{selected.name}</p>
                  <Badge color={TIER_COLOR[selected.tier]}>{t(`tiers.${selected.tier}`)}</Badge>
                </div>
                <p className="text-sm text-muted">{selected.country} · {t('guests.staysCount', { count: selected.stays })}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3"><IconBase name="mail" size={16} className="text-muted" /> <span className="text-sm text-body">{selected.email}</span></div>
              <div className="flex items-center gap-3"><IconBase name="phone" size={16} className="text-muted" /> <span className="text-sm text-body">{selected.phone}</span></div>
              <div className="flex items-center gap-3"><IconBase name="file-text" size={16} className="text-muted" /> <span className="text-sm text-body">{selected.document}</span></div>
            </div>

            {selected.notes && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{selected.notes}</div>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('guests.history')}</p>
              {history.length === 0 ? (
                <p className="text-sm text-muted">{t('guests.noHistory')}</p>
              ) : (
                <ul className="divide-y divide-themed">
                  {history.map((r) => {
                    const rt = roomTypeById(roomTypes, r.roomTypeId)
                    return (
                      <li key={r.id} className="flex items-center gap-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-heading">{r.code} · {rt?.name}</p>
                          <p className="text-xs text-muted">{formatDate(r.checkIn, lang)} → {formatDate(r.checkOut, lang)}</p>
                        </div>
                        <span className="text-sm font-medium text-heading">{formatCurrency(r.total, lang)}</span>
                        <ReservationStatusPill status={r.status} />
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}
