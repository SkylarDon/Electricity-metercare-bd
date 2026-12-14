import { formatFee, SERVICES } from '../data/services'
import { useLang } from '../i18n'

export default function FeeChart() {
  const { t } = useLang()
  const rows = SERVICES.map((service) => ({
    id: service.id,
    name: t(service.name),
    fee: service.fees[0].fee,
    formatted: formatFee(service.fees[0], t),
  }))
  const max = Math.max(...rows.map((row) => row.fee ?? 0), 1)
  return (
    <figure className="space-y-4">
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.id} className="dashboard-fee-row">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-navy-900">{row.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{t('Single Phase', 'সিঙ্গেল ফেজ')}</p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold tabular-nums text-navy-900">{row.formatted.fee}</p>
                <p className="mt-0.5 text-xs text-slate-500">{row.formatted.time}</p>
              </div>
            </div>
            <div className="dashboard-fee-track mt-3" aria-hidden="true">
              <span
                className={`dashboard-fee-fill ${row.id === 'testing' ? 'is-testing' : 'is-replacement'}`}
                style={{ width: row.fee === null ? '0%' : `${(row.fee / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <figcaption className="text-xs leading-5 text-slate-500">
        {t('Single Phase fees published in the DESCO Citizen Charter. Bars compare the published amounts; confirm current details on the official portal.', 'ডেসকো সিটিজেন চার্টারে প্রকাশিত সিঙ্গেল ফেজ ফি। বারগুলো প্রকাশিত অঙ্কের তুলনা দেখায়; অফিসিয়াল পোর্টালে বর্তমান তথ্য নিশ্চিত করুন।')}
      </figcaption>
    </figure>
  )
}
