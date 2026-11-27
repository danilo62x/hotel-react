import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { ReservationStatus, RoomStatus } from '@/data/types'

type BadgeColor = 'brand' | 'success' | 'warning' | 'error' | 'gray'

export const RESERVATION_COLOR: Record<ReservationStatus, BadgeColor> = {
  confirmada: 'brand',
  checkin: 'success',
  checkout: 'gray',
  cancelada: 'error',
  noshow: 'warning',
}

export const ROOM_COLOR: Record<RoomStatus, BadgeColor> = {
  livre: 'success',
  ocupado: 'brand',
  limpeza: 'warning',
  manutencao: 'error',
  reservado: 'gray',
}

export function ReservationStatusPill({ status }: { status: ReservationStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={RESERVATION_COLOR[status]} dot>
      {t(`reservationStatuses.${status}`)}
    </Badge>
  )
}

export function RoomStatusPill({ status }: { status: RoomStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={ROOM_COLOR[status]} dot>
      {t(`roomStatuses.${status}`)}
    </Badge>
  )
}
