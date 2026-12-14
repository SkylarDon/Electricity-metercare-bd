import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react'
import { HOTLINE, LINKS, NOT_SUBMIT, getService, type ServiceId } from '../data/services'
import { useLang, type Bi } from '../i18n'
import ExtLink from './ExtLink'
import LetterEditor from './LetterEditor'

type Meter = 'single' | 'three' | 'other'
const METERS: { id: Meter; label: Bi }[] = [
  { id: 'single', label: { en: 'Single Phase', bn: 'সিঙ্গেল ফেজ' } },
  { id: 'three', label: { en: 'Three Phase', bn: 'থ্রি ফেজ' } },
  { id: 'other', label: { en: 'Other / Unsure', bn: 'অন্য / নিশ্চিত নই' } },
]
const PROBLEMS: { id: string; label: Bi }[] = [
  { id: 'display', label: { en: 'Display issue', bn: 'ডিসপ্লে সমস্যা' } },
  { id: 'noresp', label: { en: 'Meter not responding', bn: 'মিটার সাড়া দিচ্ছে না' } },
  { id: 'fault', label: { en: 'Suspected meter fault', bn: 'মিটারে সন্দেহজনক ত্রুটি' } },
  { id: 'reading', label: { en: 'Incorrect meter reading', bn: 'ভুল মিটার রিডিং' } },
  { id: 'other', label: { en: 'Other', bn: 'অন্যান্য' } },
]
const STEP_NAMES: Bi[] = [
  { en: 'Service', bn: 'সেবা' }, { en: 'Meter type', bn: 'মিটারের ধরন' }, { en: 'Problem', bn: 'সমস্যা' },
  { en: 'Checklist', bn: 'চেকলিস্ট' }, { en: 'Letter', bn: 'চিঠি' }, { en: 'Print', bn: 'প্রিন্ট' },
]

function Choice<T extends string>({ name, value, options, onChange, t }: { name: string; value: T | ''; options: { id: T; label: Bi }[]; onChange: (v: T) => void; t: (b: Bi) => string }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => (
        <button key={o.id} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${value === o.id ? 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600' : 'border-slate-300 bg-white hover:bg-slate-50'}`}>
          {t(o.label)}
        </button>
      ))}
    </div>
  )
}

export default function ApplicationWizard({ onProgress }: { onProgress: (n: number) => void }) {
  const { t } = useLang()
  const [step, setStep] = useState(1)
  const [service, setService] = useState<ServiceId | ''>('')
  const [meter, setMeter] = useState<Meter | ''>('')
  const [problem, setProblem] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { onProgress(step) }, [step, onProgress])

  const next = () => {
    const missing: Bi | null = step === 1 && !service ? { en: 'Choose a service to continue.', bn: 'চালিয়ে যেতে একটি সেবা বেছে নিন।' }
      : step === 2 && !meter ? { en: 'Choose a meter type to continue.', bn: 'চালিয়ে যেতে মিটারের ধরন বেছে নিন।' }
      : step === 3 && !problem ? { en: 'Choose a problem category to continue.', bn: 'চালিয়ে যেতে সমস্যার ধরন বেছে নিন।' } : null
    if (missing) { setError(t(missing)); return }
    setError(''); setStep((s) => Math.min(6, s + 1))
  }
  const back = () => { setError(''); setStep((s) => Math.max(1, s - 1)) }
  const reset = () => { setStep(1); setService(''); setMeter(''); setProblem(''); setError('') }

  const svc = service ? getService(service) : null
  const meterLabel = METERS.find((m) => m.id === meter)?.label
  const problemLabel = PROBLEMS.find((p) => p.id === problem)?.label
  const confirmed = meter === 'single'
  const checklist: Bi[] = svc ? [
    ...svc.required, ...svc.documents.map((d) => ({ en: `${d.en} (upload only on the official DESCO portal)`, bn: `${d.bn} (শুধু অফিসিয়াল ডেসকো পোর্টালে আপলোড করুন)` })),
    { en: 'Registered mobile number and password for OCSMS (keep private)', bn: 'OCSMS-এর নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড (গোপন রাখুন)' },
    { en: 'Short description of the problem', bn: 'সমস্যার সংক্ষিপ্ত বিবরণ' },
    { en: 'Payment method ready; follow the official payment instructions', bn: 'পেমেন্টের মাধ্যম প্রস্তুত; অফিসিয়াল পেমেন্ট নির্দেশনা অনুসরণ করুন' },
    { en: 'Save the application reference after applying', bn: 'আবেদনের পর রেফারেন্স সংরক্ষণ করুন' },
  ] : []

  return (
    <div className="space-y-4">
      <div role="note" className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><p>{t(NOT_SUBMIT)}</p>
      </div>
      <ol className="flex flex-wrap gap-2" aria-label={t('Progress', 'অগ্রগতি')}>
        {STEP_NAMES.map((n, i) => (
          <li key={i} aria-current={step === i + 1 ? 'step' : undefined} className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${step === i + 1 ? 'bg-blue-600 text-white' : step > i + 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
            {step > i + 1 ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <span>{i + 1}</span>}{t(n)}
          </li>
        ))}
      </ol>

      <div className="card p-5">
        {step === 1 && <><h2 className="mb-3 font-semibold">{t('Which service do you need?', 'কোন সেবা প্রয়োজন?')}</h2>
          <Choice name="service" value={service} t={t} onChange={(v) => { setService(v); setError('') }} options={[{ id: 'testing', label: getService('testing').name }, { id: 'replacement', label: getService('replacement').name }]} /></>}
        {step === 2 && <><h2 className="mb-3 font-semibold">{t('What is your meter type?', 'আপনার মিটারের ধরন কী?')}</h2>
          <Choice name="meter" value={meter} t={t} onChange={(v) => { setMeter(v); setError('') }} options={METERS} /></>}
        {step === 3 && <><h2 className="mb-3 font-semibold">{t('What is the problem?', 'সমস্যাটি কী?')}</h2>
          <Choice name="problem" value={problem} t={t} onChange={(v) => { setProblem(v); setError('') }} options={PROBLEMS} /></>}
        {step === 4 && svc && (
          <>
            <h2 className="mb-1 font-semibold">{t('Your checklist', 'আপনার চেকলিস্ট')}: {t(svc.name)}</h2>
            <p className="mb-3 text-sm text-slate-600">{meterLabel && t(meterLabel)} · {problemLabel && t(problemLabel)}</p>
            {!confirmed && <p className="mb-3 rounded-lg bg-slate-100 p-3 text-sm">{t(`I have no verified fee, timeline or document list for this meter type. Contact DESCO on ${HOTLINE} to confirm before applying.`, `এই মিটারের ধরনের জন্য আমার কাছে যাচাইকৃত ফি, সময়সীমা বা কাগজপত্রের তালিকা নেই। আবেদনের আগে ${HOTLINE}-এ ডেসকোর সাথে নিশ্চিত হোন।`)}</p>}
            <ul className="space-y-2">{checklist.map((c, i) => <li key={i} className="flex items-start gap-2 text-sm"><input id={`chk-${i}`} type="checkbox" className="mt-1 h-4 w-4" /><label htmlFor={`chk-${i}`}>{t(c)}</label></li>)}</ul>
            <p className="mt-3 text-sm text-slate-600">{svc.fees.filter((f) => f.phase === 'single').map((f) => t(`Published Single Phase fee: BDT ${f.fee} · timeline: ${f.days} working days. Verify on the official portal.`, `প্রকাশিত সিঙ্গেল ফেজ ফি: BDT ${f.fee} · সময়সীমা: ${f.days} কার্যদিবস। অফিসিয়াল পোর্টালে যাচাই করুন।`))}</p>
          </>
        )}
        {step >= 5 && svc && (
          <>
            <h2 className="mb-3 font-semibold">{step === 5 ? t('Prepare your letter', 'আপনার চিঠি প্রস্তুত করুন') : t('Print or save your letter', 'চিঠি প্রিন্ট বা সংরক্ষণ করুন')}</h2>
            <LetterEditor kind={svc.id} showPrint={step === 6}
              preset={{ meterType: meterLabel ? t(meterLabel) : '', problem: problemLabel ? t(problemLabel) : '' }} />
            {step === 6 && (
              <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm">
                <p className="font-semibold">{t('Next: apply on the official DESCO portal', 'পরের ধাপ: অফিসিয়াল ডেসকো পোর্টালে আবেদন করুন')}</p>
                <p className="mt-1">{t(NOT_SUBMIT)}</p>
                <p className="mt-2"><ExtLink href={LINKS.ocsms}>{t('Open DESCO OCSMS', 'ডেসকো OCSMS খুলুন')}</ExtLink></p>
              </div>
            )}
          </>
        )}
        {error && <p className="err mt-3" role="alert">{error}</p>}
      </div>

      <div className="flex justify-between gap-2 print:hidden">
        <button className="btn-outline" onClick={back} disabled={step === 1}><ArrowLeft className="h-4 w-4" />{t('Back', 'পেছনে')}</button>
        {step < 6 ? <button className="btn-primary" onClick={next}>{t('Next', 'পরবর্তী')}<ArrowRight className="h-4 w-4" /></button>
          : <button className="btn-outline" onClick={reset}><RotateCcw className="h-4 w-4" />{t('Start over', 'নতুন করে শুরু')}</button>}
      </div>
    </div>
  )
}
