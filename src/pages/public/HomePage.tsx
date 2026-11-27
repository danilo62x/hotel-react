import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { HOTEL_AMENITIES, TESTIMONIALS, photoUrl } from '@/data/mock'
import BookingWidget from '@/components/hotel/BookingWidget'
import RoomTypeCard from '@/components/hotel/RoomTypeCard'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const navigate = useNavigate()
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const featured = roomTypes.filter((r) => r.featured).slice(0, 3)

  const stats = [
    { value: '120+', key: 'rooms' },
    { value: '4.8', key: 'rating' },
    { value: '60k', key: 'guests' },
    { value: '15', key: 'years' },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={photoUrl('master-suite', 2, 1600, 900)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/85 via-gray-950/60 to-gray-950/30" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              <IconBase name="star" size={13} /> {t('home.heroBadge')}
            </span>
            <h1 className="mt-5 text-title-md font-bold text-white sm:text-title-lg">{t('home.heroTitle')}</h1>
            <p className="mt-4 max-w-xl text-lg text-gray-200">{t('home.heroSubtitle')}</p>
          </div>

          <div className="mt-10 max-w-4xl rounded-2xl bg-white/95 p-5 shadow-theme-xl backdrop-blur dark:bg-gray-dark/95">
            <BookingWidget variant="row" submitLabel={t('home.checkAvailability')} onSubmit={() => navigate('/quartos')} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-themed surface-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.key} className="text-center">
              <p className="text-title-sm font-bold text-brand-500">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{t(`home.stats.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured rooms */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('home.featuredTitle')}</h2>
          <p className="mt-2 text-muted">{t('home.featuredSubtitle')}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((rt) => (
            <RoomTypeCard key={rt.id} roomType={rt} />
          ))}
        </div>
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => navigate('/quartos')}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {t('home.viewAllRooms')} <IconBase name="arrow-right" size={16} />
          </button>
        </div>
      </section>

      {/* Amenities */}
      <section className="border-y border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-title-sm font-bold text-heading">{t('home.amenitiesTitle')}</h2>
            <p className="mt-2 text-muted">{t('home.amenitiesSubtitle')}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {HOTEL_AMENITIES.slice(0, 12).map((a) => (
              <div key={a.key} className="flex flex-col items-center gap-2 rounded-xl border border-themed p-4 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={a.icon} size={20} />
                </span>
                <span className="text-xs font-medium text-body">{t(`hotelAmenities.${a.key}`)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('home.galleryTitle')}</h2>
          <p className="mt-2 text-muted">{t('home.gallerySubtitle')}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {['deluxe-vista-mar', 'family-suite', 'master-suite', 'superior-twin', 'standard-casal', 'studio-executivo', 'deluxe-vista-mar', 'master-suite'].map((slug, i) => (
            <div key={i} className={`overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 ${i % 5 === 0 ? 'col-span-2 row-span-2' : ''}`}>
              <img src={photoUrl(slug, (i % 5) + 1, 500, 500)} alt="" loading="lazy" className="aspect-square h-full w-full object-cover transition hover:scale-105" />
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-y border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-title-sm font-bold text-heading">{t('home.testimonialsTitle')}</h2>
            <p className="mt-2 text-muted">{t('home.testimonialsSubtitle')}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((tm) => (
              <figure key={tm.key} className="rounded-2xl border border-themed p-6">
                <div className="flex gap-1 text-warning-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <IconBase key={i} name="star" size={16} className="fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm text-body">“{t(`testimonials.${tm.key}`)}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <Avatar name={t(`testimonials.${tm.key}Name`)} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-heading">{t(`testimonials.${tm.key}Name`)}</p>
                    <p className="text-xs text-muted">{t(`testimonials.${tm.key}Role`)}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-title-sm font-bold text-heading">{t('home.locationTitle')}</h2>
            <p className="mt-3 text-muted">{t('home.locationText')}</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-3 text-body"><IconBase name="map-pin" size={18} className="text-brand-500" /> {t('contact.addressValue')}</li>
              <li className="flex items-center gap-3 text-body"><IconBase name="phone" size={18} className="text-brand-500" /> {t('contact.phoneValue')}</li>
              <li className="flex items-center gap-3 text-body"><IconBase name="mail" size={18} className="text-brand-500" /> {t('contact.emailValue')}</li>
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-themed">
            <img src={photoUrl('deluxe-vista-mar', 3, 800, 500)} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-500">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <h2 className="text-title-sm font-bold text-white">{t('home.ctaTitle')}</h2>
          <p className="mt-2 text-brand-100">{t('home.ctaSubtitle')}</p>
          <button
            type="button"
            onClick={() => navigate('/quartos')}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="concierge-bell" size={18} /> {t('home.ctaButton')}
          </button>
        </div>
      </section>
    </>
  )
}
