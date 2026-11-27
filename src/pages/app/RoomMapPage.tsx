import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { roomsByFloor, countRoomsByStatus, roomTypeById } from '@/data/query'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { RoomStatusTile, StatusLegend } from '@/components/hotel/RoomStatusTile'
import { RoomStatusPill } from '@/components/hotel/StatusPill'
import type { Room, RoomStatus } from '@/data/types'

const ACTIONS: { status: RoomStatus; icon: string; color: string }[] = [
  { status: 'livre', icon: 'check', color: 'text-success-500' },
  { status: 'ocupado', icon: 'log-in', color: 'text-brand-500' },
  { status: 'limpeza', icon: 'sparkles', color: 'text-warning-500' },
  { status: 'manutencao', icon: 'wrench', color: 'text-error-500' },
  { status: 'reservado', icon: 'calendar', color: 'text-gray-400' },
]

export default function RoomMapPage() {
  const { t } = useTranslation()
  usePageTitle(t('roomMap.title'))
  const rooms = usePmsStore((s) => s.rooms)
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const setRoomStatus = usePmsStore((s) => s.setRoomStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [active, setActive] = useState<Room | null>(null)
  const floors = roomsByFloor(rooms)
  const counts = countRoomsByStatus(rooms)

  const apply = (status: RoomStatus) => {
    if (!active) return
    setRoomStatus(active.id, status)
    notify(t('roomMap.statusUpdated', { number: active.number }))
    setActive(null)
  }

  const activeType = active ? roomTypeById(roomTypes, active.roomTypeId) : undefined

  return (
    <>
      <PageHeader title={t('roomMap.title')} subtitle={t('roomMap.subtitle')} />

      <div className="surface-card mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4">
        <StatusLegend />
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span>{t('roomStatuses.livre')}: <b className="text-heading">{counts.livre}</b></span>
          <span>{t('roomStatuses.ocupado')}: <b className="text-heading">{counts.ocupado}</b></span>
          <span>{t('roomStatuses.limpeza')}: <b className="text-heading">{counts.limpeza}</b></span>
          <span>{t('roomStatuses.manutencao')}: <b className="text-heading">{counts.manutencao}</b></span>
        </div>
      </div>

      <div className="space-y-6">
        {floors.map((fg) => (
          <div key={fg.floor} className="surface-card rounded-2xl border p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="layers" size={16} className="text-brand-500" />
              {t('roomMap.floor', { floor: fg.floor })}
            </h3>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {fg.rooms.map((room) => (
                <RoomStatusTile
                  key={room.id}
                  room={room}
                  typeName={roomTypeById(roomTypes, room.roomTypeId)?.name ?? ''}
                  onClick={setActive}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <ModalBase
        open={active !== null}
        onClose={() => setActive(null)}
        title={active ? t('roomMap.roomTitle', { number: active.number }) : ''}
        subtitle={activeType?.name}
        size="sm"
      >
        {active && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2.5 dark:bg-gray-900">
              <span className="text-sm text-muted">{t('roomMap.currentStatus')}</span>
              <RoomStatusPill status={active.status} />
            </div>
            <p className="text-sm font-medium text-heading">{t('roomMap.changeStatus')}</p>
            <div className="grid grid-cols-1 gap-2">
              {ACTIONS.map((a) => (
                <button
                  key={a.status}
                  type="button"
                  onClick={() => apply(a.status)}
                  disabled={a.status === active.status}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-40 ${
                    a.status === active.status ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed text-body hover:border-brand-300'
                  }`}
                >
                  <IconBase name={a.icon} size={16} className={a.color} />
                  {t('roomMap.setTo', { status: t(`roomStatuses.${a.status}`) })}
                </button>
              ))}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}
