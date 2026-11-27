import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import type { Guest } from '@/data/types'

const TIER_COLOR = { ouro: 'warning', prata: 'gray', bronze: 'brand' } as const

interface Props {
  guest: Guest
  onClick?: (g: Guest) => void
}

export default function GuestCard({ guest, onClick }: Props) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={() => onClick?.(guest)}
      className="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:shadow-theme-md"
    >
      <Avatar name={guest.name} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold text-heading">{guest.name}</p>
          <Badge color={TIER_COLOR[guest.tier]}>{t(`tiers.${guest.tier}`)}</Badge>
        </div>
        <p className="truncate text-sm text-muted">{guest.email}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <IconBase name="phone" size={13} /> {guest.phone}
          </span>
          <span className="inline-flex items-center gap-1">
            <IconBase name="bed" size={13} /> {t('guests.staysCount', { count: guest.stays })}
          </span>
        </div>
      </div>
      <IconBase name="chevron-right" size={18} className="text-gray-400" />
    </button>
  )
}
