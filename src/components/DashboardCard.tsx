import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export default function DashboardCard({ title, icon: Icon, children, className = '' }: { title: string; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
        {Icon && <Icon className="h-5 w-5 text-blue-600" aria-hidden="true" />}
        {title}
      </h2>
      {children}
    </section>
  )
}
