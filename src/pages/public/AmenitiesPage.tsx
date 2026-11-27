import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { HOTEL_AMENITIES, photoUrl } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'

export default function AmenitiesPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.amenities'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('amenitiesPage.title')}</h1>
        <p className="mx-auto mt-2 max-w-2xl text-muted">{t('amenitiesPage.subtitle')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HOTEL_AMENITIES.map((a) => (
          <div key={a.key} className="flex items-start gap-4 rounded-2xl border border-themed surface-card p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={a.icon} size={22} />
            </span>
            <div>
              <h3 className="font-semibold text-heading">{t(`hotelAmenities.${a.key}`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`hotelAmenities.${a.key}Desc`)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 overflow-hidden rounded-2xl border border-themed">
        <img src={photoUrl('master-suite', 4, 1400, 500)} alt="" className="h-64 w-full object-cover sm:h-80" />
      </div>
    </div>
  )
}
