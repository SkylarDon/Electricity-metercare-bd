import { useEffect, useRef, useState } from 'react'
import { Bot, Loader2, PhoneCall, Send, X } from 'lucide-react'
import type { Link } from '../data/faq'
import type { Route } from '../data/nav'
import { HOTLINE, LINKS } from '../data/services'
import { useLang, type Bi } from '../i18n'
import { answer } from '../utils/assistant'
import { askBackend, backendEnabled } from '../utils/aiBackend'
import { cleanText, looksSensitive } from '../utils/validate'
import ExtLink from './ExtLink'

interface Msg { id: number; role: 'user' | 'bot'; text: Bi; links?: Link[]; warn?: boolean; unverified?: boolean }
interface Props { open: boolean; onOpen: () => void; onClose: () => void; navigate: (r: Route) => void }

const GREETING: Bi = {
  en: 'Hello! I am the MeterCare AI Assistant. I answer from a verified local knowledge base about DESCO meter testing and replacement. I cannot see your account or apply for you. Please never share passwords, OTPs or NID numbers.',
  bn: 'হ্যালো! আমি মিটারকেয়ার এআই অ্যাসিস্ট্যান্ট। ডেসকো মিটার টেস্টিং ও প্রতিস্থাপন বিষয়ে যাচাইকৃত স্থানীয় তথ্যভান্ডার থেকে উত্তর দিই। আমি আপনার অ্যাকাউন্ট দেখতে বা আপনার হয়ে আবেদন করতে পারি না। পাসওয়ার্ড, ওটিপি বা NID নম্বর কখনো দেবেন না।',
}
const CHIPS: { label: Bi; q: string }[] = [
  { label: { en: 'Meter testing steps', bn: 'মিটার টেস্টিংয়ের ধাপ' }, q: 'How do I request meter testing?' },
  { label: { en: 'Replacement', bn: 'মিটার প্রতিস্থাপন' }, q: 'How do I request meter replacement?' },
  { label: { en: 'Documents needed', bn: 'কী কাগজ লাগবে' }, q: 'Which documents do I need?' },
  { label: { en: 'Service fees', bn: 'সেবা ফি' }, q: 'What are the published service fees?' },
  { label: { en: 'Meter problem', bn: 'মিটারে সমস্যা' }, q: 'My prepaid meter has a display problem' },
]

export default function AIAssistant({ open, onOpen, onClose, navigate }: Props) {
  const { lang, t } = useLang()
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, role: 'bot', text: GREETING }])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const idRef = useRef(1)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [msgs, busy])
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  const push = (m: Omit<Msg, 'id'>) => setMsgs((c) => [...c, { ...m, id: idRef.current++ }])

  const send = async (raw: string) => {
    const q = cleanText(raw, 300).trim()
    if (!q || busy) return
    setInput('')
    if (looksSensitive(q)) {
      push({ role: 'user', text: { en: '(message hidden: may contain personal data)', bn: '(বার্তা লুকানো: ব্যক্তিগত তথ্য থাকতে পারে)' } })
    } else {
      push({ role: 'user', text: { en: q, bn: q } })
    }
    const a = answer(q)
    if (a.matched || a.warning || !backendEnabled) {
      push({ role: 'bot', text: a.text, links: a.links, warn: a.warning })
      return
    }
    setBusy(true)
    const remote = await askBackend(q, lang)
    setBusy(false)
    if (remote) push({ role: 'bot', text: { en: remote, bn: remote }, unverified: true, links: [{ label: { en: 'DESCO Citizen Charter', bn: 'ডেসকো সিটিজেন চার্টার' }, url: LINKS.charter }] })
    else push({ role: 'bot', text: a.text, links: a.links })
  }

  const escalate = () => {
    push({
      role: 'bot',
      text: {
        en: `For a person, call the DESCO hotline ${HOTLINE} or use the official contact page. MeterCare BD cannot access your DESCO account.`,
        bn: `মানুষের সাথে কথা বলতে ডেসকো হটলাইন ${HOTLINE}-এ কল করুন বা অফিসিয়াল যোগাযোগ পাতা ব্যবহার করুন। মিটারকেয়ার বিডি আপনার ডেসকো অ্যাকাউন্টে প্রবেশ করতে পারে না।`,
      },
      links: [{ label: { en: 'DESCO contact page', bn: 'ডেসকো যোগাযোগ পাতা' }, url: LINKS.contact }],
    })
  }

  if (!open) {
    return (
      <button id="assistant-launcher" onClick={onOpen} className="fixed bottom-4 right-4 z-40 flex min-h-[48px] items-center gap-2 rounded-full bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg hover:bg-blue-700 print:hidden">
        <Bot className="h-5 w-5" aria-hidden="true" />{t('Ask MeterCare AI', 'মিটারকেয়ার এআই-কে জিজ্ঞাসা')}
      </button>
    )
  }
  return (
    <div role="dialog" aria-label={t('MeterCare AI Assistant', 'মিটারকেয়ার এআই অ্যাসিস্ট্যান্ট')}
      className="fixed bottom-4 right-4 z-50 flex h-[min(36rem,calc(100vh-6rem))] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl print:hidden">
      <div className="flex items-center gap-2 bg-navy-900 px-4 py-3 text-white">
        <Bot className="h-5 w-5" aria-hidden="true" />
        <div className="flex-1"><p className="text-sm font-semibold">{t('MeterCare AI Assistant', 'মিটারকেয়ার এআই অ্যাসিস্ট্যান্ট')}</p><p className="text-[11px] text-slate-300">{t('Verified local answers · not DESCO', 'যাচাইকৃত স্থানীয় উত্তর · ডেসকো নয়')}</p></div>
        <button onClick={escalate} className="rounded-lg p-2 hover:bg-navy-700" aria-label={t('Talk to a person', 'মানুষের সাথে কথা বলুন')}><PhoneCall className="h-4 w-4" /></button>
        <button onClick={onClose} className="rounded-lg p-2 hover:bg-navy-700" aria-label={t('Close assistant', 'অ্যাসিস্ট্যান্ট বন্ধ করুন')}><X className="h-4 w-4" /></button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3" role="log" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-blue-600 text-white' : m.warn ? 'border border-amber-300 bg-amber-50' : 'border border-slate-200 bg-white'}`}>
              {m.unverified && <p className="mb-1 text-xs font-semibold text-amber-700">{t('Not verified: confirm on the official DESCO portal.', 'যাচাই করা নয়: অফিসিয়াল ডেসকো পোর্টালে নিশ্চিত করুন।')}</p>}
              {t(m.text)}
              {m.links && m.links.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-xs">
                  {m.links.map((l) => <li key={l.url}><ExtLink href={l.url}>{t(l.label)}</ExtLink></li>)}
                </ul>
              )}
            </div>
          </div>
        ))}
        {busy && <div className="flex items-center gap-2 text-xs text-slate-500" role="status"><Loader2 className="h-4 w-4 animate-spin" />{t('Thinking…', 'ভাবছি…')}</div>}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-slate-200 p-2">
        {CHIPS.map((c) => <button key={c.q} onClick={() => send(c.q)} className="rounded-full border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-50">{t(c.label)}</button>)}
        <button onClick={() => { navigate('support'); onClose() }} className="rounded-full border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-50">{t('Support page', 'সহায়তা পাতা')}</button>
      </div>
      <form className="flex gap-2 border-t border-slate-200 p-2" onSubmit={(e) => { e.preventDefault(); void send(input) }}>
        <label htmlFor="ai-input" className="sr-only">{t('Your question', 'আপনার প্রশ্ন')}</label>
        <input id="ai-input" ref={inputRef} className="input" value={input} maxLength={300} onChange={(e) => setInput(e.target.value)} placeholder={t('Ask in Bangla or English', 'বাংলা বা ইংরেজিতে লিখুন')} />
        <button type="submit" className="btn-primary !px-3" disabled={busy || !input.trim()} aria-label={t('Send', 'পাঠান')}><Send className="h-4 w-4" /></button>
      </form>
    </div>
  )
}
