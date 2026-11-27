import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { photoUrl } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import type { RoomType } from '@/data/types'

interface Props {
  roomType: RoomType
}

export default function RoomTypeCard({ roomType: rt }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <Link
      to={`/quartos/${rt.slug}`}
      className="group surface-card flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={photoUrl(rt.slug, 1, 600, 450)}
          alt={rt.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {rt.featured && (
          <span className="absolute left-3 top-3">
            <Badge color="brand" variant="solid" icon="star">
              {t('rooms.featured')}
            </Badge>
          </span>
        )}
        <span className="absolute bottom-3 right-3 rounded-lg bg-gray-900/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {rt.size} m²
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold text-heading group-hover:text-brand-600">{rt.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{rt.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <IconBase name="users" size={14} /> {t('booking.guestCount', { count: rt.capacity })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IconBase name="bed" size={14} /> {t(`beds.${rt.bed}`)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {rt.amenities.slice(0, 3).map((a) => (
            <span key={a} className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {t(`amenities.${a}`)}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <span className="text-xs text-muted">{t('common.from')}</span>
            <p className="text-lg font-bold text-heading">
              {formatCurrency(rt.baseRate, lang)}
              <span className="text-xs font-normal text-muted"> {t('common.perNight')}</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
            {t('rooms.view')} <IconBase name="arrow-right" size={14} />
          </span>
        </div>
      </div>
    </Link>
  )
}
