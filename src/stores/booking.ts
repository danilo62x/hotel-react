import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, todayISO } from '@/lib/format'

/** Public-site booking draft: persisted so the search survives navigation. */
interface BookingState {
  checkIn: string
  checkOut: string
  guests: number
  /** room type slug selected for the current booking flow */
  roomTypeSlug: string | null

  setDates: (checkIn: string, checkOut: string) => void
  setGuests: (guests: number) => void
  selectRoomType: (slug: string | null) => void
  reset: () => void
}

const initialCheckIn = todayISO()
const initialCheckOut = addDays(initialCheckIn, 2)

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      checkIn: initialCheckIn,
      checkOut: initialCheckOut,
      guests: 2,
      roomTypeSlug: null,

      setDates(checkIn, checkOut) {
        set({ checkIn, checkOut })
      },
      setGuests(guests) {
        set({ guests: Math.max(1, guests) })
      },
      selectRoomType(slug) {
        set({ roomTypeSlug: slug })
      },
      reset() {
        set({ checkIn: todayISO(), checkOut: addDays(todayISO(), 2), guests: 2, roomTypeSlug: null })
      },
    }),
    { name: 'ht-booking' }
  )
)
