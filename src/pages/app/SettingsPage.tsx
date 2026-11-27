import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('settings.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const roomTypes = usePmsStore((s) => s.roomTypes)
  const rooms = usePmsStore((s) => s.rooms)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)
  const [notif, setNotif] = useState({ newReservation: true, checkinReminder: true, lowAvailability: false, dailyReport: true })

  const profile = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '', phone: user?.phone ?? '' }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile(values)
        notify(t('settings.profile.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} size="lg" />
          <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('settings.profile.changePhoto')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.profile.name')} />
          <TextField name="email" label={t('settings.profile.email')} type="email" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="role" label={t('settings.profile.role')} />
          <TextField name="phone" label={t('settings.profile.phone')} />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.profile.save')}
        </button>
      </Form>
    </Formik>
  )

  const hotel = (
    <div className="space-y-6">
      <Formik
        initialValues={{ hotelName: 'Hotel Vista Mar', checkInTime: '14:00', checkOutTime: '12:00', address: t('contact.addressValue') }}
        onSubmit={(_v, { setSubmitting }) => {
          notify(t('settings.hotel.saved'))
          setSubmitting(false)
        }}
      >
        <Form className="max-w-xl space-y-4">
          <TextField name="hotelName" label={t('settings.hotel.hotelName')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="checkInTime" label={t('settings.hotel.checkInTime')} type="time" />
            <TextField name="checkOutTime" label={t('settings.hotel.checkOutTime')} type="time" />
          </div>
          <TextField name="address" label={t('settings.hotel.address')} />
          <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
            {t('common.save')}
          </button>
        </Form>
      </Formik>

      <div>
        <p className="mb-3 text-sm font-semibold text-heading">{t('settings.hotel.roomTypes')}</p>
        <ul className="divide-y divide-themed rounded-xl border border-themed">
          {roomTypes.map((rt) => {
            const count = rooms.filter((r) => r.roomTypeId === rt.id).length
            return (
              <li key={rt.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1">
                  <p className="text-sm font-medium text-heading">{rt.name}</p>
                  <p className="text-xs text-muted">{t('settings.hotel.roomCount', { count })} · {rt.size} m²</p>
                </div>
                <span className="text-sm font-semibold text-heading">{formatCurrency(rt.baseRate, lang)}</span>
                <Badge color={rt.featured ? 'brand' : 'gray'}>{rt.featured ? t('rooms.featured') : t(`beds.${rt.bed}`)}</Badge>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )

  const Row = ({ k, val, onChange }: { k: string; val: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between border-b border-themed py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
        <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
      </div>
      <SwitchToggle checked={val} onChange={onChange} />
    </div>
  )

  const notifications = (
    <div className="max-w-xl">
      <Row k="newReservation" val={notif.newReservation} onChange={(v) => setNotif({ ...notif, newReservation: v })} />
      <Row k="checkinReminder" val={notif.checkinReminder} onChange={(v) => setNotif({ ...notif, checkinReminder: v })} />
      <Row k="lowAvailability" val={notif.lowAvailability} onChange={(v) => setNotif({ ...notif, lowAvailability: v })} />
      <Row k="dailyReport" val={notif.dailyReport} onChange={(v) => setNotif({ ...notif, dailyReport: v })} />
      <button type="button" onClick={() => notify(t('settings.notifications.saved'))} className="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profile },
            { label: t('settings.tabs.hotel'), icon: 'building', content: hotel },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifications },
          ]}
        />
      </div>
    </>
  )
}
