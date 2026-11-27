import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useBookingStore } from '@/stores/booking'
import { roomTypeBySlug, ratesForType, quoteStay, isAvailable } from '@/data/query'
import { formatCurrency, nights, addDays } from '@/lib/format'
import { HOTEL_AMENITIES } from '@/data/mock'
import RoomGallery from '@/components/hotel/RoomGallery'
import BookingWidget from '@/components/hotel/BookingWidget'
import AvailabilityCalendar from '@/components/hotel/AvailabilityCalendar'
import RoomTypeCard from '@/components/hotel/RoomTypeCard'
import Breadcrumb from '@/components/ui/Breadcrumb'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'

const AMENITY_ICON: Record<string, string> = {
  wifi: 'wifi', ac: 'snowflake', tv: 'tv', minibar: 'coffee', safe: 'lock', balcony: 'maximize',
  bathtub: 'wave', seaView: 'wave', cityView: 'building', workspace: 'briefcase', coffee: 'coffee',
  jacuzzi: 'wave', livingRoom: 'home', kitchenette: 'coffee', sofaBed: 'bed',
}

type Step = 'dates' | 'details' | 'done'

export default function RoomDetailPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { slug } = useParams<{ slug: string }>()
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const rates = usePmsStore((s) => s.rates)
  const addGuest = usePmsStore((s) => s.addGuest)
  const createReservation = usePmsStore((s) => s.createReservation)

  const checkIn = useBookingStore((s) => s.checkIn)
  const checkOut = useBookingStore((s) => s.checkOut)
  const guests = useBookingStore((s) => s.guests)
  const setDates = useBookingStore((s) => s.setDates)

  const rt = slug ? roomTypeBySlug(roomTypes, slug) : undefined
  usePageTitle(rt?.name)

  const [step, setStep] = useState<Step>('dates')
  const [form, setForm] = useState({ name: '', email: '', phone: '', document: '' })
  const [confirmation, setConfirmation] = useState<{ code: string } | null>(null)

  const span = useMemo(() => (rt ? ratesForType(rates, rt.id, undefined, undefined).slice(0, 14) : []), [rates, rt])

  if (!rt) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="bed"
          title={t('detail.notFound')}
          description={t('detail.notFoundDesc')}
          action={
            <Link to="/quartos" className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
              <IconBase name="arrow-left" size={16} /> {t('detail.backToRooms')}
            </Link>
          }
        />
      </div>
    )
  }

  const n = nights(checkIn, checkOut)
  const total = quoteStay(rates, rt.id, checkIn, checkOut, rt.baseRate)
  const available = isAvailable(rates, rt.id, checkIn, checkOut)
  const similar = roomTypes.filter((r) => r.id !== rt.id).slice(0, 3)

  const handleConfirm = () => {
    const guest = addGuest({
      name: form.name,
      email: form.email,
      phone: form.phone,
      document: form.document,
      country: 'BR',
      tier: 'bronze',
      notes: '',
    })
    const res = createReservation({
      guestId: guest.id,
      roomTypeId: rt.id,
      checkIn,
      checkOut,
      guests,
      channel: 'direto',
      notes: t('detail.bookedOnline'),
    })
    setConfirmation({ code: res.code })
    setStep('done')
  }

  const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Breadcrumb
          items={[
            { label: t('nav.home'), href: '/', icon: 'home' },
            { label: t('nav.rooms'), href: '/quartos' },
            { label: rt.name },
          ]}
        />
      </div>

      <RoomGallery slug={rt.slug} count={rt.photos} alt={rt.name} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Main */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-heading">{rt.name}</h1>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><IconBase name="users" size={16} /> {t('booking.guestCount', { count: rt.capacity })}</span>
            <span className="inline-flex items-center gap-1.5"><IconBase name="bed" size={16} /> {t(`beds.${rt.bed}`)}</span>
            <span className="inline-flex items-center gap-1.5"><IconBase name="maximize" size={16} /> {rt.size} m²</span>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-heading">{t('detail.description')}</h2>
            <p className="mt-2 text-body">{rt.description}</p>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-heading">{t('detail.amenities')}</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {rt.amenities.map((a) => (
                <div key={a} className="flex items-center gap-2.5 rounded-lg border border-themed p-3 text-sm text-body">
                  <IconBase name={AMENITY_ICON[a] ?? 'check'} size={18} className="text-brand-500" />
                  {t(`amenities.${a}`)}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-heading">{t('detail.availability')}</h2>
            <p className="mt-1 text-sm text-muted">{t('detail.availabilityHint')}</p>
            <div className="mt-4 rounded-2xl border border-themed surface-card p-5">
              <AvailabilityCalendar
                entries={span}
                lang={lang}
                selectedCheckIn={checkIn}
                selectedCheckOut={checkOut}
                onPick={(date) => setDates(date, addDays(date, Math.max(1, n)))}
              />
            </div>
          </div>
        </div>

        {/* Booking sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm">
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-bold text-heading">
                {formatCurrency(rt.baseRate, lang)}
                <span className="text-sm font-normal text-muted"> {t('common.perNight')}</span>
              </p>
            </div>

            {step === 'dates' && (
              <div className="mt-4 space-y-4">
                <BookingWidget variant="stacked" />
                <div className="rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900">
                  <div className="flex justify-between text-muted">
                    <span>{formatCurrency(rt.baseRate, lang)} × {t('booking.nights', { count: n })}</span>
                    <span className="text-heading">{formatCurrency(total, lang)}</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-themed pt-2 font-semibold">
                    <span className="text-heading">{t('detail.total')}</span>
                    <span className="text-heading">{formatCurrency(total, lang)}</span>
                  </div>
                </div>
                {!available && (
                  <p className="rounded-lg bg-warning-50 px-3 py-2 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500">
                    {t('detail.notAvailable')}
                  </p>
                )}
                <button
                  type="button"
                  disabled={!available || n < 1}
                  onClick={() => setStep('details')}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
                >
                  {t('detail.book')}
                </button>
              </div>
            )}

            {step === 'details' && (
              <div className="mt-4 space-y-3">
                <p className="text-sm font-medium text-heading">{t('detail.guestDetails')}</p>
                <input className={inputCls} placeholder={t('detail.fullName')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className={inputCls} type="email" placeholder={t('detail.email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input className={inputCls} placeholder={t('detail.phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input className={inputCls} placeholder={t('detail.document')} value={form.document} onChange={(e) => setForm({ ...form, document: e.target.value })} />
                <div className="rounded-xl bg-gray-50 p-3 text-sm dark:bg-gray-900">
                  <div className="flex justify-between font-semibold"><span className="text-heading">{t('detail.total')}</span><span className="text-heading">{formatCurrency(total, lang)}</span></div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep('dates')} className="flex h-11 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">
                    {t('common.back')}
                  </button>
                  <button
                    type="button"
                    disabled={!form.name || !form.email}
                    onClick={handleConfirm}
                    className="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {t('detail.confirm')}
                  </button>
                </div>
              </div>
            )}

            {step === 'done' && confirmation && (
              <div className="mt-4 flex flex-col items-center py-4 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
                  <IconBase name="check-circle" size={28} />
                </span>
                <p className="mt-4 font-semibold text-heading">{t('detail.confirmed')}</p>
                <p className="mt-1 text-sm text-muted">{t('detail.confirmedDesc')}</p>
                <p className="mt-3 rounded-lg bg-gray-50 px-4 py-2 text-sm font-bold text-brand-600 dark:bg-gray-900">{confirmation.code}</p>
                <div className="mt-4 w-full space-y-1.5 rounded-xl border border-themed p-3 text-left text-sm">
                  <div className="flex justify-between"><span className="text-muted">{rt.name}</span></div>
                  <div className="flex justify-between"><span className="text-muted">{t('booking.checkIn')}</span><span className="text-heading">{checkIn}</span></div>
                  <div className="flex justify-between"><span className="text-muted">{t('booking.checkOut')}</span><span className="text-heading">{checkOut}</span></div>
                  <div className="flex justify-between border-t border-themed pt-1.5 font-semibold"><span className="text-heading">{t('detail.total')}</span><span className="text-heading">{formatCurrency(total, lang)}</span></div>
                </div>
                <Link to="/quartos" className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700">
                  {t('detail.backToRooms')}
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Similar */}
      <div className="mt-14">
        <h2 className="mb-6 text-lg font-semibold text-heading">{t('detail.similar')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {similar.map((r) => (
            <RoomTypeCard key={r.id} roomType={r} />
          ))}
        </div>
      </div>
    </div>
  )
}
