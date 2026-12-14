import { useEffect, useState } from 'react'
import { ChevronDown, PhoneCall, Trash2 } from 'lucide-react'
import DashboardCard from '../components/DashboardCard'
import ExtLink from '../components/ExtLink'
import FeeChart from '../components/FeeChart'
import { FAQ } from '../data/faq'
import { DISCLAIMER, FEE_NOTICE, HOTLINE, LINKS, PHASE_LABEL, SERVICES, formatFee } from '../data/services'
import { useLang } from '../i18n'
import { NOTES_KEY } from './Notes'

export function Fees() {
  const { t } = useLang()
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t('Service Fees', 'সেবা ফি')}</h1>
      <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-900">{t(FEE_NOTICE)}</p>
      <div className="grid gap-5 md:grid-cols-2">
        {SERVICES.map((s) => (
          <DashboardCard key={s.id} title={t(s.name)}>
            <table className="w-full text-sm"><tbody>{s.fees.map((r) => { const f = formatFee(r, t); return (
              <tr key={r.phase} className="border-b last:border-0"><th scope="row" className="py-2 text-left font-medium">{t(PHASE_LABEL[r.phase])}</th><td className="py-2">{f.fee}</td><td className="py-2 text-slate-600">{f.time}</td></tr>) })}</tbody></table>
          </DashboardCard>
        ))}
      </div>
      <DashboardCard title={t('Fee comparison', 'ফি তুলনা')}><FeeChart /></DashboardCard>
      <p className="text-sm"><ExtLink href={LINKS.charter}>{t('Verify on the DESCO Citizen Charter', 'ডেসকো সিটিজেন চার্টারে যাচাই করুন')}</ExtLink></p>
    </div>
  )
}

export function FaqPage({ param }: { param?: string }) {
  const { t } = useLang()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(param ?? null)
  useEffect(() => { if (param) setOpen(param) }, [param])
  const s = q.trim().toLowerCase()
  const list = FAQ.filter((f) => !s || f.q.en.toLowerCase().includes(s) || f.q.bn.includes(s) || f.a.en.toLowerCase().includes(s) || f.a.bn.includes(s))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('Frequently asked questions', 'সাধারণ প্রশ্ন')}</h1>
      <div><label className="label" htmlFor="faq-q">{t('Filter questions', 'প্রশ্ন ফিল্টার করুন')}</label><input id="faq-q" className="input max-w-md" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} /></div>
      {list.length === 0 && <div className="card p-6 text-center text-sm text-slate-600">{t('No questions match. Try a shorter word or ask the AI Assistant.', 'কোনো প্রশ্ন মেলেনি। ছোট শব্দ লিখুন বা এআই অ্যাসিস্ট্যান্টকে জিজ্ঞাসা করুন।')}</div>}
      <ul className="space-y-2">
        {list.map((f) => {
          const isOpen = open === f.id
          return (
            <li key={f.id} className="card">
              <h2><button className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 text-left text-sm font-semibold" aria-expanded={isOpen} aria-controls={`faq-${f.id}`} onClick={() => setOpen(isOpen ? null : f.id)}>{t(f.q)}<ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" /></button></h2>
              {isOpen && (
                <div id={`faq-${f.id}`} className="whitespace-pre-line border-t border-slate-100 px-4 py-3 text-sm text-slate-700">{t(f.a)}
                  {f.links && <ul className="mt-2 space-y-1">{f.links.map((l) => <li key={l.url}><ExtLink href={l.url}>{t(l.label)}</ExtLink></li>)}</ul>}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Support({ onAsk }: { onAsk: () => void }) {
  const { t } = useLang()
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t('Support', 'সহায়তা')}</h1>
      <div className="grid gap-5 md:grid-cols-2">
        <DashboardCard title={t('Official DESCO support', 'অফিসিয়াল ডেসকো সহায়তা')} icon={PhoneCall}>
          <p className="text-sm">{t('For account-specific help, contact DESCO directly.', 'অ্যাকাউন্ট-সংক্রান্ত সহায়তার জন্য সরাসরি ডেসকোর সাথে যোগাযোগ করুন।')}</p>
          <p className="my-3"><a className="btn-primary" href={`tel:${HOTLINE}`}>{t('Call hotline', 'হটলাইনে কল করুন')} {HOTLINE}</a></p>
          <ExtLink href={LINKS.contact}>{t('Official contact page', 'অফিসিয়াল যোগাযোগ পাতা')}</ExtLink>
        </DashboardCard>
        <DashboardCard title={t('Questions about the process', 'প্রক্রিয়া সম্পর্কে প্রশ্ন')}>
          <p className="mb-3 text-sm">{t('The MeterCare AI Assistant answers from verified local information.', 'মিটারকেয়ার এআই অ্যাসিস্ট্যান্ট যাচাইকৃত স্থানীয় তথ্য থেকে উত্তর দেয়।')}</p>
          <button className="btn-outline" onClick={onAsk}>{t('Open AI Assistant', 'এআই অ্যাসিস্ট্যান্ট খুলুন')}</button>
        </DashboardCard>
      </div>
      <DashboardCard title={t('If your meter seems faulty', 'মিটার ত্রুটিপূর্ণ মনে হলে')}>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>{t('Do not open, move or tamper with the meter.', 'মিটার খুলবেন না, সরাবেন না বা নাড়াচাড়া করবেন না।')}</li>
          <li>{t('Write down what the display shows and when the problem started.', 'ডিসপ্লেতে কী দেখাচ্ছে এবং কখন সমস্যা শুরু হয়েছে লিখে রাখুন।')}</li>
          <li>{t('Request meter testing on the official portal or call the hotline.', 'অফিসিয়াল পোর্টালে মিটার টেস্টিংয়ের আবেদন করুন বা হটলাইনে কল করুন।')}</li>
        </ul>
      </DashboardCard>
      <p className="text-xs text-slate-500">{t(DISCLAIMER)}</p>
    </div>
  )
}

export function SettingsPage() {
  const { lang, setLang, t } = useLang()
  const [msg, setMsg] = useState('')
  const clear = () => {
    try { localStorage.removeItem(NOTES_KEY); setMsg(t('Saved notes were deleted from this browser.', 'এই ব্রাউজার থেকে সংরক্ষিত নোট মুছে ফেলা হয়েছে।')) } catch { setMsg(t('Could not clear: browser storage is unavailable.', 'মুছতে পারেনি: ব্রাউজার স্টোরেজ পাওয়া যাচ্ছে না।')) }
  }
  return (
    <div className="max-w-xl space-y-5">
      <h1 className="text-2xl font-bold">{t('Settings', 'সেটিংস')}</h1>
      <DashboardCard title={t('Language', 'ভাষা')}>
        <div role="radiogroup" aria-label={t('Language', 'ভাষা')} className="flex gap-2">
          {(['bn', 'en'] as const).map((l) => <button key={l} role="radio" aria-checked={lang === l} onClick={() => setLang(l)} className={`btn ${lang === l ? 'bg-blue-600 text-white' : 'border border-slate-300 bg-white'}`}>{l === 'bn' ? 'বাংলা' : 'English'}</button>)}
        </div>
      </DashboardCard>
      <DashboardCard title={t('Local data', 'স্থানীয় তথ্য')}>
        <p className="mb-3 text-sm text-slate-600">{t('This site stores only your language choice and any notes you saved. Letter drafts are never stored.', 'এই সাইট শুধু আপনার ভাষার পছন্দ ও সংরক্ষিত নোট রাখে। চিঠির খসড়া কখনো সংরক্ষিত হয় না।')}</p>
        <button className="btn-outline" onClick={clear}><Trash2 className="h-4 w-4" />{t('Delete saved notes', 'সংরক্ষিত নোট মুছুন')}</button>
        {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
      </DashboardCard>
    </div>
  )
}

export function Privacy() {
  const { t } = useLang()
  const items: [string, string][] = [
    ['MeterCare BD is an independent customer assistance platform and is not affiliated with DESCO.', 'মিটারকেয়ার বিডি একটি স্বাধীন গ্রাহক সহায়তা প্ল্যাটফর্ম এবং ডেসকোর সাথে এর কোনো সম্পর্ক নেই।'],
    ['We do not ask for or store DESCO passwords, OTPs, bank details, NID numbers or NID documents.', 'আমরা ডেসকো পাসওয়ার্ড, ওটিপি, ব্যাংক তথ্য, NID নম্বর বা NID নথি চাই না এবং সংরক্ষণ করি না।'],
    ['Letter drafts and wizard answers stay in your browser memory and disappear when you refresh.', 'চিঠির খসড়া ও ওয়িজার্ডের উত্তর আপনার ব্রাউজারের মেমরিতে থাকে এবং রিফ্রেশ করলে মুছে যায়।'],
    ['Your browser saves only your language choice and the non-sensitive notes you add. You can delete notes in Settings.', 'আপনার ব্রাউজার শুধু ভাষার পছন্দ ও আপনার যোগ করা অসংবেদনশীল নোট সংরক্ষণ করে। সেটিংসে নোট মুছতে পারবেন।'],
    ['This site never logs in to DESCO, scrapes DESCO, submits applications or takes payments.', 'এই সাইট কখনো ডেসকোতে লগইন, ডেসকো থেকে তথ্য সংগ্রহ, আবেদন জমা বা পেমেন্ট গ্রহণ করে না।'],
    ['The AI Assistant answers from a local knowledge base. If a backend is ever connected, only your question text is sent, never personal data or API keys in the browser.', 'এআই অ্যাসিস্ট্যান্ট স্থানীয় তথ্যভান্ডার থেকে উত্তর দেয়। ভবিষ্যতে ব্যাকএন্ড যুক্ত হলে শুধু আপনার প্রশ্নের লেখা যাবে, ব্যক্তিগত তথ্য নয়, এবং ব্রাউজারে কোনো API কী থাকবে না।'],
    ['Fees and timelines are published DESCO Citizen Charter information and may change. Always verify on the official portal.', 'ফি ও সময়সীমা ডেসকো সিটিজেন চার্টারে প্রকাশিত তথ্য এবং পরিবর্তন হতে পারে। সবসময় অফিসিয়াল পোর্টালে যাচাই করুন।'],
  ]
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{t('Privacy policy and disclaimer', 'গোপনীয়তা নীতি ও দাবিত্যাগ')}</h1>
      <ul className="card list-disc space-y-3 p-5 pl-9 text-sm">{items.map(([en, bn], i) => <li key={i}>{t(en, bn)}</li>)}</ul>
    </div>
  )
}
