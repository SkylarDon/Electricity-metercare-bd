import { ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLang } from '../i18n'

export default function ExtLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const { t } = useLang()
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-medium text-blue-700 underline-offset-2 hover:underline ${className}`}>
      {children}
      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">{t('(opens in a new tab)', '(নতুন ট্যাবে খুলবে)')}</span>
    </a>
  )
}
