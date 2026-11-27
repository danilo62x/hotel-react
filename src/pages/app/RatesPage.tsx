import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { rateDates, rateOn } from '@/data/query'
import { formatCurrency, formatDateShort, formatWeekday } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import RateCell from '@/components/hotel/RateCell'
import ModalBase from '@/components/ui/ModalBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import type { RateEntry } from '@/data/types'

export default function RatesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('rates.title'))
  const lang = i18n.language
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const rates = usePmsStore((s) => s.rates)
  const setRate = usePmsStore((s) => s.setRate)
  const toggleClosed = usePmsStore((s) => s.toggleClosed)
  const notify = useUiStore((s) => s.notifySuccess)

  const dates = useMemo(() => rateDates(rates).slice(0, 14), [rates])
  const [editing, setEditing] = useState<{ roomTypeId: number; date: string } | null>(null)
  const [rateValue, setRateValue] = useState(0)

  const current = editing ? rateOn(rates, editing.roomTypeId, editing.date) : undefined
  const editingType = editing ? roomTypes.find((r) => r.id === editing.roomTypeId) : undefined

  const openEdit = (entry: RateEntry) => {
    setEditing({ roomTypeId: entry.roomTypeId, date: entry.date })
    setRateValue(entry.rate)
  }

  const save = () => {
    if (!editing) return
    setRate(editing.roomTypeId, editing.date, rateValue)
    notify(t('rates.saved'))
    setEditing(null)
  }

  return (
    <>
      <PageHeader title={t('rates.title')} subtitle={t('rates.subtitle')} />

      <div className="space-y-3 overflow-x-auto">
        {/* Header row */}
        <div className="surface-card sticky top-0 z-10 grid items-end gap-2 rounded-xl border p-3" style={{ gridTemplateColumns: `160px repeat(${dates.length}, minmax(72px, 1fr))` }}>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">{t('rates.roomType')}</span>
          {dates.map((d) => (
            <div key={d} className="text-center">
              <p className="text-[10px] uppercase text-muted">{formatWeekday(d, lang)}</p>
              <p className="text-xs font-semibold text-heading">{formatDateShort(d, lang)}</p>
            </div>
          ))}
        </div>

        {roomTypes.map((rt) => (
          <div
            key={rt.id}
            className="surface-card grid items-center gap-2 rounded-xl border p-3"
            style={{ gridTemplateColumns: `160px repeat(${dates.length}, minmax(72px, 1fr))` }}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-heading">{rt.name}</p>
              <p className="text-xs text-muted">{t('common.from')} {formatCurrency(rt.baseRate, lang)}</p>
            </div>
            {dates.map((d) => {
              const entry = rateOn(rates, rt.id, d)
              if (!entry) return <div key={d} />
              return <RateCell key={d} entry={entry} lang={lang} onClick={openEdit} />
            })}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-warning-500" /> {t('rates.soldOut')}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-error-500" /> {t('rates.closed')}</span>
        <span>{t('rates.legendHint')}</span>
      </div>

      <ModalBase
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={t('rates.editTitle')}
        subtitle={editing ? `${editingType?.name} · ${formatDateShort(editing.date, lang)}` : ''}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{t('common.cancel')}</button>
            <button type="button" onClick={save} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{t('common.save')}</button>
          </>
        )}
      >
        {editing && current && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('rates.nightlyRate')}</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">R$</span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={rateValue}
                  onChange={(e) => setRateValue(Number(e.target.value))}
                  className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2.5 pl-10 pr-3 text-sm text-body"
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-themed px-3 py-2.5">
              <div>
                <p className="text-sm font-medium text-heading">{t('rates.openForSale')}</p>
                <p className="text-xs text-muted">{t('rates.openHint')}</p>
              </div>
              <SwitchToggle
                checked={!current.closed}
                onChange={() => { toggleClosed(editing.roomTypeId, editing.date); notify(t('rates.availabilityUpdated')) }}
              />
            </div>
            <p className="text-xs text-muted">{t('rates.available', { count: current.available })}</p>
          </div>
        )}
      </ModalBase>
    </>
  )
}
