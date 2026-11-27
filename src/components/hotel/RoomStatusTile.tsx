import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import type { Room, RoomStatus } from '@/data/types'

// Tailwind classes per room status — color-coded tiles for the room map.
const TILE: Record<RoomStatus, string> = {
  livre: 'border-success-200 bg-success-50 text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-400',
  ocupado: 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300',
  limpeza: 'border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-400',
  manutencao: 'border-error-200 bg-error-50 text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400',
  reservado: 'border-gray-200 bg-gray-100 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

const DOT: Record<RoomStatus, string> = {
  livre: 'bg-success-500',
  ocupado: 'bg-brand-500',
  limpeza: 'bg-warning-500',
  manutencao: 'bg-error-500',
  reservado: 'bg-gray-400',
}

const ICON: Record<RoomStatus, string> = {
  livre: 'bed',
  ocupado: 'users',
  limpeza: 'sparkles',
  manutencao: 'wrench',
  reservado: 'calendar',
}

interface TileProps {
  room: Room
  typeName: string
  onClick: (room: Room) => void
}

export function RoomStatusTile({ room, typeName, onClick }: TileProps) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={() => onClick(room)}
      title={`${room.number} · ${typeName} · ${t(`roomStatuses.${room.status}`)}`}
      className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition hover:shadow-theme-md focus-ring ${TILE[room.status]}`}
    >
      <div className="flex w-full items-center justify-between">
        <span className="text-sm font-bold">{room.number}</span>
        <IconBase name={ICON[room.status]} size={15} />
      </div>
      <span className="truncate text-[11px] opacity-80">{typeName}</span>
    </button>
  )
}

export function StatusLegend() {
  const { t } = useTranslation()
  const statuses: RoomStatus[] = ['livre', 'ocupado', 'reservado', 'limpeza', 'manutencao']
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {statuses.map((s) => (
        <span key={s} className="inline-flex items-center gap-2 text-xs text-body">
          <span className={`h-3 w-3 rounded-full ${DOT[s]}`} />
          {t(`roomStatuses.${s}`)}
        </span>
      ))}
    </div>
  )
}
