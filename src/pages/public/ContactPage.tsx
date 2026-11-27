import { type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.contact'))
  const notify = useUiStore((s) => s.notifySuccess)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    notify(t('contactForm.success'))
    ;(e.target as HTMLFormElement).reset()
  }

  const info = [
    { icon: 'map-pin', label: t('contact.address'), value: t('contact.addressValue') },
    { icon: 'phone', label: t('contact.phone'), value: t('contact.phoneValue') },
    { icon: 'mail', label: t('contact.email'), value: t('contact.emailValue') },
    { icon: 'clock', label: t('contact.hours'), value: t('contact.hoursValue') },
  ]
  const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-2 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-themed surface-card p-6">
          <h2 className="text-lg font-semibold text-heading">{t('contact.formTitle')}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <input required className={inputCls} placeholder={t('contactForm.name')} />
            <input required type="email" className={inputCls} placeholder={t('contactForm.email')} />
          </div>
          <input className={`${inputCls} mt-4`} placeholder={t('contactForm.phone')} />
          <textarea rows={5} className={`${inputCls} mt-4`} placeholder={t('contactForm.message')} />
          <button type="submit" className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="mail" size={16} /> {t('contactForm.send')}
          </button>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-themed surface-card p-6">
            <h2 className="mb-4 text-lg font-semibold text-heading">{t('contact.infoTitle')}</h2>
            <ul className="space-y-4">
              {info.map((i) => (
                <li key={i.label} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={i.icon} size={18} />
                  </span>
                  <div>
                    <p className="text-xs text-muted">{i.label}</p>
                    <p className="text-sm font-medium text-heading">{i.value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
