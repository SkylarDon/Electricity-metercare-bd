import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'
import { formatFee, type Service } from '../data/services'
import { useLang } from '../i18n'

export default function ServiceCard({ service, icon: Icon, onOpen }: { service: Service; icon: LucideIcon; onOpen: () => void }) {
  const { t } = useLang()
  const f = formatFee(service.fees[0], t)
  return (
    <article className={`card dashboard-service-card flex flex-col p-5 sm:p-6 ${service.id === 'testing' ? 'service-card-testing' : 'service-card-replacement'}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="service-card-icon"><Icon className="h-6 w-6" aria-hidden="true" /></span>
        <span className="service-card-tag">{t('Service guide', 'সেবা নির্দেশিকা')}</span>
      </div>
      <div className="mt-4">
        <h2 className="text-lg font-bold tracking-tight text-navy-900">{t(service.name)}</h2>
        <p className="mt-1 text-sm leading-5 text-slate-600">{t(service.summary)}</p>
      </div>
      <dl className="my-5 grid grid-cols-2 gap-3 text-sm">
        <div className="service-card-detail">
          <dt className="text-xs font-medium text-slate-500">{t('Single Phase fee', 'সিঙ্গেল ফেজ ফি')}</dt>
          <dd className="mt-1 text-base font-bold text-navy-900 sm:text-lg">{f.fee}</dd>
        </div>
        <div className="service-card-detail">
          <dt className="text-xs font-medium text-slate-500">{t('Published timeline', 'প্রকাশিত সময়')}</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-800">{f.time}</dd>
        </div>
      </dl>
      <button onClick={onOpen} className="btn-primary service-card-action group mt-auto">
        {t('View guide', 'গাইড দেখুন')}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </button>
    </article>
  )
}
