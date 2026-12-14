import { useEffect } from 'react'
import { ShieldCheck, Zap } from 'lucide-react'
import { NAV, PRIVACY_LABEL, type Route } from '../data/nav'
import { DISCLAIMER } from '../data/services'
import usePointerTilt from '../hooks/usePointerTilt'
import { useLang } from '../i18n'

interface Props { route: string; navigate: (r: Route) => void; open: boolean; onClose: () => void }

export default function Sidebar({ route, navigate, open, onClose }: Props) {
  const { t } = useLang()
  const asideRef = usePointerTilt<HTMLElement>(6)
  useEffect(() => {
    if (!open) return
    asideRef.current?.querySelector<HTMLAnchorElement>('nav a')?.focus()
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => {
      window.removeEventListener('keydown', h)
      document.getElementById('menu-toggle')?.focus()
    }
  }, [open, onClose])

  return (
    <>
      {open && <div className="fixed inset-0 top-16 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        ref={asideRef}
        id="sidebar"
        className={`dashboard-sidebar ${open ? 'fixed bottom-0 left-0 top-16 z-40 flex w-72' : 'hidden lg:sticky lg:top-20 lg:flex lg:w-64'} h-[calc(100vh-4rem)] lg:h-[calc(100vh-6rem)] shrink-0 flex-col justify-between overflow-y-auto bg-navy-900 text-slate-200`}
      >
        <div className="sidebar-brand">
          <span className="sidebar-brand-orb" aria-hidden="true"><Zap className="h-6 w-6" /></span>
          <span>
            <strong>MeterCare BD</strong>
            <small>{t('Independent customer guide', 'স্বাধীন গ্রাহক সহায়িকা')}</small>
          </span>
        </div>
        <nav aria-label={t('Main navigation', 'প্রধান নেভিগেশন')} className="p-3">
          <ul className="space-y-1">
            {NAV.map(({ route: r, icon: Icon, label }) => {
              const active = route === r
              return (
                <li key={r}>
                  <a
                    href={`#/${r}`}
                    onClick={() => { navigate(r); onClose() }}
                    aria-current={active ? 'page' : undefined}
                    className={`sidebar-nav-link flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${active ? 'bg-blue-600 text-white' : 'hover:bg-navy-700 hover:text-white'}`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    {t(label)}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="sidebar-disclaimer m-3 rounded-xl bg-navy-800 p-3 text-xs leading-relaxed text-slate-300">
          <ShieldCheck className="mb-1 h-4 w-4 text-emerald-400" aria-hidden="true" />
          <p>{t(DISCLAIMER)}</p>
          <p className="mt-2 text-cyan-100/80">{t('No live meter readings or DESCO account access.', 'সরাসরি মিটার রিডিং বা ডেসকো অ্যাকাউন্টে প্রবেশাধিকার নেই।')}</p>
          <a href="#/privacy" onClick={onClose} className="mt-2 inline-block font-medium text-blue-300 underline">{t(PRIVACY_LABEL)}</a>
        </div>
      </aside>
    </>
  )
}
