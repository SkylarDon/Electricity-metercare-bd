import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Menu, Search, UserCircle, X, Zap } from 'lucide-react'
import { FAQ } from '../data/faq'
import { NAV, PRIVACY_LABEL, type Route } from '../data/nav'
import { NOTICES } from '../data/services'
import { useLang } from '../i18n'

interface Props { navigate: (r: Route, p?: string) => void; onMenu: () => void; menuOpen: boolean }
type Panel = 'none' | 'notif' | 'profile' | 'search'

export default function Header({ navigate, onMenu, menuOpen }: Props) {
  const { lang, setLang, t } = useLang()
  const [panel, setPanel] = useState<Panel>('none')
  const [q, setQ] = useState('')
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setPanel('none') }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPanel('none')
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const pages = NAV.filter((n) => n.label.en.toLowerCase().includes(s) || n.label.bn.includes(s)).map((n) => ({ key: n.route, label: t(n.label), go: () => navigate(n.route) }))
    const faqs = FAQ.filter((f) => f.q.en.toLowerCase().includes(s) || f.q.bn.includes(s) || f.keywords.some((k) => k.toLowerCase().includes(s))).map((f) => ({ key: `faq-${f.id}`, label: t(f.q), go: () => navigate('faq', f.id) }))
    return [...pages, ...faqs].slice(0, 7)
  }, [q, t, navigate])

  const pick = (go: () => void) => { go(); setQ(''); setPanel('none') }
  const toggle = (p: Panel) => setPanel((c) => (c === p ? 'none' : p))

  return (
    <header ref={ref} className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-3 sm:px-5">
      <button id="menu-toggle" className="btn-outline !px-2 lg:hidden" onClick={onMenu} aria-label={t('Toggle menu', 'মেনু খুলুন/বন্ধ করুন')} aria-expanded={menuOpen} aria-controls="sidebar">
        {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      <a href="#/dashboard" className="flex items-center gap-2" aria-label="MeterCare BD">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-white"><Zap className="h-5 w-5" aria-hidden="true" /></span>
        <span className="hidden text-base font-bold text-navy-900 sm:block">MeterCare <span className="text-blue-600">BD</span></span>
      </a>

      <div className="relative ml-auto max-w-md flex-1 md:ml-6">
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (results[0]) pick(results[0].go) }}>
          <label htmlFor="site-search" className="sr-only">{t('Search', 'অনুসন্ধান')}</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input id="site-search" type="search" value={q} maxLength={60} autoComplete="off"
            onChange={(e) => { setQ(e.target.value); setPanel('search') }} onFocus={() => setPanel('search')}
            placeholder={t('Search pages and questions', 'পাতা ও প্রশ্ন খুঁজুন')} className="input !pl-9" />
        </form>
        {panel === 'search' && q.trim().length >= 2 && (
          <ul className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            {results.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">{t('No results. Try “fees”, “documents” or “replacement”.', 'কোনো ফলাফল নেই। “ফি”, “কাগজ” বা “প্রতিস্থাপন” লিখে দেখুন।')}</li>}
            {results.map((r) => (
              <li key={r.key}><button className="block min-h-[44px] w-full px-4 py-2 text-left text-sm hover:bg-slate-50" onClick={() => pick(r.go)}>{r.label}</button></li>
            ))}
          </ul>
        )}
      </div>

      <div role="group" aria-label={t('Language', 'ভাষা')} className="flex overflow-hidden rounded-lg border border-slate-300 text-sm font-semibold">
        {(['bn', 'en'] as const).map((l) => (
          <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`min-h-[40px] px-3 ${lang === l ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}>
            {l === 'bn' ? 'বাংলা' : 'English'}
          </button>
        ))}
      </div>

      <div className="relative">
        <button className="btn-outline relative !px-2" onClick={() => toggle('notif')} aria-expanded={panel === 'notif'} aria-label={t('Notices', 'নোটিশ')}>
          <Bell className="h-5 w-5" /><span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-emerald-600 text-[10px] text-white">{NOTICES.length}</span>
        </button>
        {panel === 'notif' && (
          <div className="absolute right-0 top-12 z-50 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-lg sm:w-80">
            <p className="mb-2 text-sm font-semibold">{t('Important notices', 'গুরুত্বপূর্ণ নোটিশ')}</p>
            <ul className="space-y-2">{NOTICES.map((n) => (<li key={n.id} className="rounded-lg bg-slate-50 p-2 text-xs"><p className="font-semibold">{t(n.title)}</p><p className="mt-0.5 text-slate-600">{t(n.body)}</p></li>))}</ul>
          </div>
        )}
      </div>

      <div className="relative">
        <button className="btn-outline !px-2" onClick={() => toggle('profile')} aria-expanded={panel === 'profile'} aria-label={t('Profile menu', 'প্রোফাইল মেনু')}>
          <UserCircle className="h-5 w-5" />
        </button>
        {panel === 'profile' && (
          <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
            <p className="text-sm font-semibold">{t('Guest visitor', 'অতিথি ব্যবহারকারী')}</p>
            <p className="mb-2 text-xs text-slate-500">{t('No login. No account data is stored.', 'কোনো লগইন নেই। কোনো অ্যাকাউন্ট তথ্য সংরক্ষিত হয় না।')}</p>
            <button className="block min-h-[40px] w-full rounded-lg px-2 text-left text-sm hover:bg-slate-50" onClick={() => { navigate('settings'); setPanel('none') }}>{t('Settings', 'সেটিংস')}</button>
            <button className="block min-h-[40px] w-full rounded-lg px-2 text-left text-sm hover:bg-slate-50" onClick={() => { navigate('privacy'); setPanel('none') }}>{t(PRIVACY_LABEL)}</button>
          </div>
        )}
      </div>
    </header>
  )
}
