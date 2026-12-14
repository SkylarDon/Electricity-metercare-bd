import { AlertTriangle, FileText, ListChecks } from 'lucide-react'
import DashboardCard from '../components/DashboardCard'
import ExtLink from '../components/ExtLink'
import type { Route } from '../data/nav'
import { FEE_NOTICE, LINKS, NOT_SUBMIT, PHASE_LABEL, formatFee, getService, type ServiceId } from '../data/services'
import { useLang } from '../i18n'

export default function ServicePage({ id, navigate }: { id: ServiceId; navigate: (r: Route) => void }) {
  const { t } = useLang()
  const s = getService(id)
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{t(s.name)}</h1>
        <p className="text-sm text-slate-600">{t(s.summary)}</p>
      </div>
      <div className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><p>{t(s.caution)} {t(NOT_SUBMIT)}</p></div>

      <div className="grid gap-5 lg:grid-cols-3">
        <DashboardCard title={t('Published fee and timeline', 'প্রকাশিত ফি ও সময়সীমা')} className="lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-slate-500"><th className="py-2 pr-3 font-medium">{t('Meter type', 'মিটারের ধরন')}</th><th className="py-2 pr-3 font-medium">{t('Fee', 'ফি')}</th><th className="py-2 font-medium">{t('Timeline', 'সময়সীমা')}</th></tr></thead>
              <tbody>{s.fees.map((r) => { const f = formatFee(r, t); return <tr key={r.phase} className="border-b last:border-0"><td className="py-2 pr-3 font-medium">{t(PHASE_LABEL[r.phase])}</td><td className="py-2 pr-3">{f.fee}</td><td className="py-2">{f.time}</td></tr> })}</tbody>
            </table>
          </div>
          <p className="mt-3 rounded-lg bg-blue-50 p-3 text-xs text-blue-900">{t(FEE_NOTICE)}</p>
        </DashboardCard>
        <DashboardCard title={t('You will need', 'যা লাগবে')} icon={FileText}>
          <p className="text-xs font-semibold text-slate-500">{t('Information', 'তথ্য')}</p>
          <ul className="mb-2 list-disc pl-5 text-sm">{s.required.map((r, i) => <li key={i}>{t(r)}</li>)}</ul>
          <p className="text-xs font-semibold text-slate-500">{t('Document (Single Phase)', 'কাগজ (সিঙ্গেল ফেজ)')}</p>
          <ul className="list-disc pl-5 text-sm">{s.documents.map((r, i) => <li key={i}>{t(r)}</li>)}</ul>
          <p className="mt-2 text-xs text-slate-500">{t('Upload documents only on the official DESCO portal.', 'কাগজ শুধু অফিসিয়াল ডেসকো পোর্টালে আপলোড করুন।')}</p>
        </DashboardCard>
      </div>

      <DashboardCard title={t('How to apply on the official portal', 'অফিসিয়াল পোর্টালে কীভাবে আবেদন করবেন')} icon={ListChecks}>
        <ol className="space-y-3">
          {s.steps.map((st, i) => (
            <li key={i} className="flex gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">{i + 1}</span><span className="pt-0.5">{t(st)}</span></li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-2">
          <a className="btn-primary" href={LINKS.ocsms} target="_blank" rel="noopener noreferrer">{t('Open official DESCO OCSMS', 'অফিসিয়াল ডেসকো OCSMS খুলুন')}<span className="sr-only">{t('(opens in a new tab)', '(নতুন ট্যাবে খুলবে)')}</span></a>
          <button className="btn-outline" onClick={() => navigate('assistant')}>{t('Prepare my application', 'আমার আবেদন প্রস্তুত করুন')}</button>
          <button className="btn-outline" onClick={() => navigate('documents')}>{t('Generate a letter', 'চিঠি তৈরি করুন')}</button>
        </div>
        <p className="mt-3 text-xs text-slate-500"><ExtLink href={LINKS.charter}>{t('Source: DESCO Citizen Charter', 'সূত্র: ডেসকো সিটিজেন চার্টার')}</ExtLink></p>
      </DashboardCard>
    </div>
  )
}
