import { useEffect, useState } from 'react'
import { AlertTriangle, Plus, Trash2 } from 'lucide-react'
import type { Bi } from '../i18n'
import { useLang } from '../i18n'
import { cleanText, validateField } from '../utils/validate'

export const NOTES_KEY = 'mc_notes_v1'
type Status = 'preparing' | 'applied' | 'waiting' | 'done' | 'other'
interface Note { id: string; service: 'testing' | 'replacement' | 'other'; applied: string; status: Status; followUp: string; note: string; sample?: boolean }

const SERVICE: Record<Note['service'], Bi> = {
  testing: { en: 'Meter Testing', bn: 'মিটার টেস্টিং' }, replacement: { en: 'Meter Replacement', bn: 'মিটার প্রতিস্থাপন' }, other: { en: 'Other', bn: 'অন্যান্য' },
}
const STATUS: Record<Status, Bi> = {
  preparing: { en: 'Preparing', bn: 'প্রস্তুতি চলছে' }, applied: { en: 'Applied on official portal', bn: 'অফিসিয়াল পোর্টালে আবেদন করা হয়েছে' },
  waiting: { en: 'Waiting for DESCO', bn: 'ডেসকোর উত্তরের অপেক্ষায়' }, done: { en: 'Completed', bn: 'সম্পন্ন' }, other: { en: 'Other', bn: 'অন্যান্য' },
}

function load(): { notes: Note[]; failed: boolean } {
  try {
    const raw = localStorage.getItem(NOTES_KEY)
    if (!raw) return { notes: [], failed: false }
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return { notes: [], failed: true }
    const ok = data.filter((n): n is Note => typeof n === 'object' && n !== null && typeof (n as Note).id === 'string' && (n as Note).service in SERVICE && (n as Note).status in STATUS)
    return { notes: ok.map((n) => ({ ...n, note: cleanText(String(n.note ?? ''), 120) })), failed: false }
  } catch { return { notes: [], failed: true } }
}

export default function Notes() {
  const { lang, t } = useLang()
  const [{ notes, failed }] = useState(load)
  const [list, setList] = useState<Note[]>(notes)
  const [saveError, setSaveError] = useState(false)
  const [form, setForm] = useState({ service: 'testing' as Note['service'], applied: '', status: 'preparing' as Status, followUp: '', note: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(list)); setSaveError(false) } catch { setSaveError(true) }
  }, [list])

  const add = () => {
    const e = validateField('note', form.note, lang === 'bn')
    if (e) { setError(e); return }
    if (form.note.length > 120) { setError(t('Maximum 120 characters.', 'সর্বোচ্চ ১২০ অক্ষর।')); return }
    if (/(password|otp|পাসওয়ার্ড|ওটিপি)/i.test(form.note)) { setError(t('Do not write passwords or OTPs.', 'পাসওয়ার্ড বা ওটিপি লিখবেন না।')); return }
    setError('')
    setList((l) => [{ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, ...form, note: cleanText(form.note, 120) }, ...l])
    setForm((f) => ({ ...f, note: '' }))
  }
  const addSample = () => setList((l) => [{ id: `sample-${Date.now()}`, service: 'testing', applied: '', status: 'preparing', followUp: '', note: 'Sample: check OCSMS for my application reference.', sample: true }, ...l])
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold">{t('Application Notes', 'আবেদন নোট')}</h1>
        <p className="text-sm text-slate-600">{t('A personal tracker. It is not a live DESCO tracker and cannot fetch official status.', 'এটি ব্যক্তিগত ট্র্যাকার। এটি ডেসকোর লাইভ ট্র্যাকার নয় এবং অফিসিয়াল স্ট্যাটাস আনতে পারে না।')}</p></div>
      <div className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>{t('Notes are saved only in this browser. Write non-sensitive reminders only: no NID, phone, account or meter numbers, passwords or OTPs.', 'নোট শুধু এই ব্রাউজারে সংরক্ষিত হয়। শুধু সংবেদনশীল নয় এমন স্মারক লিখুন: NID, ফোন, অ্যাকাউন্ট বা মিটার নম্বর, পাসওয়ার্ড বা ওটিপি নয়।')}</p></div>
      {failed && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{t('Saved notes could not be read, so the list was reset.', 'সংরক্ষিত নোট পড়া যায়নি, তাই তালিকা রিসেট করা হয়েছে।')}</p>}
      {saveError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{t('This browser blocked saving. Notes will be lost when you close the page.', 'এই ব্রাউজার সংরক্ষণ আটকে দিয়েছে। পাতা বন্ধ করলে নোট হারিয়ে যাবে।')}</p>}

      <form className="card grid gap-3 p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); add() }}>
        <div><label className="label" htmlFor="n-service">{t('Service type', 'সেবার ধরন')}</label>
          <select id="n-service" className="input" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value as Note['service'] })}>{(Object.keys(SERVICE) as Note['service'][]).map((k) => <option key={k} value={k}>{t(SERVICE[k])}</option>)}</select></div>
        <div><label className="label" htmlFor="n-status">{t('General status', 'সাধারণ অবস্থা')}</label>
          <select id="n-status" className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>{(Object.keys(STATUS) as Status[]).map((k) => <option key={k} value={k}>{t(STATUS[k])}</option>)}</select></div>
        <div><label className="label" htmlFor="n-applied">{t('Date of application', 'আবেদনের তারিখ')}</label><input id="n-applied" type="date" className="input" value={form.applied} onChange={(e) => setForm({ ...form, applied: e.target.value })} /></div>
        <div><label className="label" htmlFor="n-follow">{t('Follow-up reminder date', 'ফলো-আপ স্মারকের তারিখ')}</label><input id="n-follow" type="date" className="input" value={form.followUp} onChange={(e) => setForm({ ...form, followUp: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="n-note">{t('Short note (max 120 characters)', 'সংক্ষিপ্ত নোট (সর্বোচ্চ ১২০ অক্ষর)')}</label>
          <input id="n-note" className="input" maxLength={120} value={form.note} aria-invalid={!!error} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          {error && <p className="err" role="alert">{error}</p>}</div>
        <div className="sm:col-span-2"><button type="submit" className="btn-primary"><Plus className="h-4 w-4" />{t('Save note', 'নোট সংরক্ষণ করুন')}</button></div>
      </form>

      {list.length === 0 ? (
        <div className="card p-8 text-center"><p className="font-medium">{t('No notes yet', 'এখনো কোনো নোট নেই')}</p>
          <p className="mb-3 text-sm text-slate-600">{t('Add a reminder after you apply on the official portal.', 'অফিসিয়াল পোর্টালে আবেদনের পর একটি স্মারক যোগ করুন।')}</p>
          <button className="btn-outline" onClick={addSample}>{t('Add a labelled sample note', 'নমুনা নোট যোগ করুন')}</button></div>
      ) : (
        <ul className="space-y-3">{list.map((n) => (
          <li key={n.id} className="card flex items-start justify-between gap-3 p-4 text-sm">
            <div>
              <p className="font-semibold">{t(SERVICE[n.service])} · {t(STATUS[n.status])} {n.sample && <span className="ml-1 rounded bg-slate-200 px-1.5 py-0.5 text-xs">{t('Sample data', 'নমুনা তথ্য')}</span>}</p>
              <p className="text-xs text-slate-500">{n.applied && `${t('Applied', 'আবেদন')}: ${n.applied}`} {n.followUp && `· ${t('Follow up', 'ফলো-আপ')}: ${n.followUp}`}
                {n.followUp && n.followUp <= today && n.status !== 'done' && <span className="ml-1 font-semibold text-amber-700">{t('Due', 'সময় হয়েছে')}</span>}</p>
              <p className="mt-1">{n.note}</p>
            </div>
            <button className="btn-outline !px-2" onClick={() => setList((l) => l.filter((x) => x.id !== n.id))} aria-label={t('Delete note', 'নোট মুছুন')}><Trash2 className="h-4 w-4" /></button>
          </li>))}</ul>
      )}
    </div>
  )
}
