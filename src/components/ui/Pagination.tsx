import { useTranslation } from 'react-i18next'
import IconBase from './IconBase'

interface Props {
  page: number
  pageCount: number
  onPage: (page: number) => void
}

export default function Pagination({ page, pageCount, onPage }: Props) {
  const { t } = useTranslation()
  if (pageCount <= 1) return null

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1
  )

  const items: (number | '…')[] = []
  let prev = 0
  for (const p of pages) {
    if (prev && p - prev > 1) items.push('…')
    items.push(p)
    prev = p
  }

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body disabled:opacity-40"
        aria-label={t('common.previous')}
      >
        <IconBase name="chevron-left" size={16} />
      </button>
      {items.map((it, i) =>
        it === '…' ? (
          <span key={`e${i}`} className="px-2 text-sm text-muted">
            …
          </span>
        ) : (
          <button
            key={it}
            type="button"
            onClick={() => onPage(it)}
            className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${
              it === page ? 'bg-brand-500 text-white' : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {it}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pageCount}
        className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body disabled:opacity-40"
        aria-label={t('common.next')}
      >
        <IconBase name="chevron-right" size={16} />
      </button>
    </nav>
  )
}
