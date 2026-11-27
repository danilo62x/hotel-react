import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { photoUrl } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))

  const values = [
    { key: 'value1', icon: 'concierge-bell' },
    { key: 'value2', icon: 'sparkles' },
    { key: 'value3', icon: 'shield-check' },
  ]
  const stats = [
    { value: '15', key: 'years' },
    { value: '120+', key: 'rooms' },
    { value: '60k', key: 'guests' },
    { value: '4.8', key: 'rating' },
  ]

  return (
    <div>
      <section className="relative overflow-hidden">
        <img src={photoUrl('deluxe-vista-mar', 5, 1600, 600)} alt="" className="h-72 w-full object-cover sm:h-96" />
        <div className="absolute inset-0 flex items-center bg-gray-950/55">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 className="max-w-2xl text-title-md font-bold text-white">{t('about.title')}</h1>
            <p className="mt-3 max-w-xl text-gray-200">{t('about.subtitle')}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-title-sm font-bold text-heading">{t('about.missionTitle')}</h2>
        <p className="mt-4 text-lg text-muted">{t('about.missionText')}</p>
      </section>

      <section className="border-y border-themed surface-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.key} className="text-center">
              <p className="text-title-sm font-bold text-brand-500">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{t(`about.stats.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-center text-title-sm font-bold text-heading">{t('about.valuesTitle')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.key} className="rounded-2xl border border-themed p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={v.icon} size={22} />
              </span>
              <h3 className="mt-4 font-semibold text-heading">{t(`about.${v.key}Title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`about.${v.key}Text`)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
