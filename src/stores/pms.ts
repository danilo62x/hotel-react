import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { GUESTS, RATES, RESERVATIONS, ROOMS, ROOM_TYPES, photoUrl } from '@/data/mock'
import { nights } from '@/lib/format'
import type {
  Channel,
  Guest,
  RateEntry,
  Reservation,
  ReservationStatus,
  Room,
  RoomStatus,
  RoomType,
} from '@/data/types'
import type { ReservationFilters } from '@/data/query'

interface NewReservationInput {
  guestId: number
  roomTypeId: number
  roomId?: number | null
  checkIn: string
  checkOut: string
  guests: number
  channel: Channel
  notes?: string
}

interface PmsState {
  roomTypes: RoomType[]
  rooms: Room[]
  reservations: Reservation[]
  guests: Guest[]
  rates: RateEntry[]
  /** persisted reservation list filters */
  filters: ReservationFilters

  // reservations
  createReservation: (input: NewReservationInput) => Reservation
  setReservationStatus: (id: number, status: ReservationStatus) => void
  checkIn: (reservationId: number, roomId: number) => void
  checkOut: (reservationId: number) => void

  // rooms
  setRoomStatus: (roomId: number, status: RoomStatus) => void

  // rates / availability
  setRate: (roomTypeId: number, date: string, rate: number) => void
  toggleClosed: (roomTypeId: number, date: string) => void

  // guests
  addGuest: (g: Omit<Guest, 'id' | 'stays'> & { stays?: number }) => Guest

  // filters
  setFilters: (patch: Partial<ReservationFilters>) => void
  resetFilters: () => void

  reset: () => void
}

let seq = 5000
const nextId = () => ++seq

const DEFAULT_FILTERS: ReservationFilters = { query: '', status: '', channel: '', from: '', to: '' }

export const usePmsStore = create<PmsState>()(
  persist(
    (set, get) => ({
      roomTypes: ROOM_TYPES,
      rooms: ROOMS,
      reservations: RESERVATIONS,
      guests: GUESTS,
      rates: RATES,
      filters: DEFAULT_FILTERS,

      createReservation(input) {
        const id = nextId()
        const rt = get().roomTypes.find((r) => r.id === input.roomTypeId)
        const total = (rt?.baseRate ?? 0) * Math.max(1, nights(input.checkIn, input.checkOut))
        const reservation: Reservation = {
          id,
          code: `HT-${3000 + id}`,
          guestId: input.guestId,
          roomTypeId: input.roomTypeId,
          roomId: input.roomId ?? null,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          guests: input.guests,
          status: 'confirmada',
          channel: input.channel,
          total,
          paid: 0,
          notes: input.notes ?? '',
          createdAt: new Date().toISOString(),
        }
        set({ reservations: [reservation, ...get().reservations] })
        return reservation
      },

      setReservationStatus(id, status) {
        set({ reservations: get().reservations.map((r) => (r.id === id ? { ...r, status } : r)) })
      },

      checkIn(reservationId, roomId) {
        set({
          reservations: get().reservations.map((r) =>
            r.id === reservationId ? { ...r, status: 'checkin', roomId } : r
          ),
          rooms: get().rooms.map((rm) => (rm.id === roomId ? { ...rm, status: 'ocupado' } : rm)),
        })
      },

      checkOut(reservationId) {
        const res = get().reservations.find((r) => r.id === reservationId)
        set({
          reservations: get().reservations.map((r) =>
            r.id === reservationId ? { ...r, status: 'checkout', paid: r.total } : r
          ),
          rooms: res?.roomId
            ? get().rooms.map((rm) => (rm.id === res.roomId ? { ...rm, status: 'limpeza' } : rm))
            : get().rooms,
        })
      },

      setRoomStatus(roomId, status) {
        set({ rooms: get().rooms.map((rm) => (rm.id === roomId ? { ...rm, status } : rm)) })
      },

      setRate(roomTypeId, date, rate) {
        set({
          rates: get().rates.map((e) =>
            e.roomTypeId === roomTypeId && e.date === date ? { ...e, rate } : e
          ),
        })
      },

      toggleClosed(roomTypeId, date) {
        set({
          rates: get().rates.map((e) =>
            e.roomTypeId === roomTypeId && e.date === date ? { ...e, closed: !e.closed } : e
          ),
        })
      },

      addGuest(g) {
        const id = nextId()
        const guest: Guest = { ...g, id, stays: g.stays ?? 0 }
        set({ guests: [guest, ...get().guests] })
        return guest
      },

      setFilters(patch) {
        set({ filters: { ...get().filters, ...patch } })
      },
      resetFilters() {
        set({ filters: DEFAULT_FILTERS })
      },

      reset() {
        set({
          roomTypes: ROOM_TYPES,
          rooms: ROOMS,
          reservations: RESERVATIONS,
          guests: GUESTS,
          rates: RATES,
          filters: DEFAULT_FILTERS,
        })
      },
    }),
    {
      name: 'ht-pms',
      // persist mutable data + filters; room types/rates regenerated from mock are large but fine for a template
      partialize: (s) => ({
        rooms: s.rooms,
        reservations: s.reservations,
        guests: s.guests,
        rates: s.rates,
        filters: s.filters,
      }),
    }
  )
)

export { photoUrl }
