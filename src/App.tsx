import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import AIAssistant from './components/AIAssistant'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import { NAV, PRIVACY_LABEL, VALID_ROUTES, type Route } from './data/nav'
import { DISCLAIMER } from './data/services'
import { useRoute } from './hooks/useRoute'
import { useLang } from './i18n'
import Dashboard from './pages/Dashboard'
import { Fees, FaqPage, Privacy, SettingsPage, Support } from './pages/Info'
import Notes from './pages/Notes'
import ServicePage from './pages/ServicePage'
import { createSampleEnergyAdvisorSnapshot, type EnergyAdvisorSnapshot } from './utils/energyAdvisor'

const Documents = lazy(() => import('./pages/Documents'))
const ApplicationAssistant = lazy(() => import('./pages/ApplicationAssistant'))
const LoadCalculator = lazy(() => import('./pages/LoadCalculator'))

export default function App() {
  const { route, param, navigate } = useRoute()
  const { t } = useLang()
  const [menu, setMenu] = useState(false)
  const [chat, setChat] = useState(false)
  const [step, setStep] = useState(1)
  const [energyAdvisorSnapshot, setEnergyAdvisorSnapshot] = useState<EnergyAdvisorSnapshot>(createSampleEnergyAdvisorSnapshot)
  const main = useRef<HTMLElement>(null)
  const chatOpener = useRef<HTMLElement | null>(null)
  const onProgress = useCallback((n: number) => setStep((p) => Math.max(p, n)), [])
  const closeMenu = useCallback(() => setMenu(false), [])
  const openChat = useCallback(() => {
    chatOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setChat(true)
  }, [])
  const closeChat = useCallback(() => setChat(false), [])
  const updateEnergyAdvisor = useCallback((snapshot: EnergyAdvisorSnapshot) => setEnergyAdvisorSnapshot(snapshot), [])
  useEffect(() => {
    if (chat || !chatOpener.current) return
    const opener = chatOpener.current
    chatOpener.current = null
    if (opener.isConnected) opener.focus()
    else document.getElementById('assistant-launcher')?.focus()
  }, [chat])

  const label = route === 'privacy' ? PRIVACY_LABEL : NAV.find((n) => n.route === route)?.label
  useEffect(() => {
    document.title = `${label ? t(label) : 'MeterCare BD'} | MeterCare BD`
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [route, label, t])

  const known = VALID_ROUTES.includes(route)
  const page = (() => {
    switch (route as Route) {
      case 'dashboard': return <Dashboard navigate={navigate} onAsk={openChat} wizardStep={step} energyAdvisorSnapshot={energyAdvisorSnapshot} />
      case 'testing': return <ServicePage id="testing" navigate={navigate} />
      case 'replacement': return <ServicePage id="replacement" navigate={navigate} />
      case 'calculator': return <LoadCalculator onAdvisorDataChange={updateEnergyAdvisor} />
      case 'assistant': return <ApplicationAssistant onProgress={onProgress} />
      case 'documents': return <Documents />
      case 'notes': return <Notes />
      case 'fees': return <Fees />
      case 'faq': return <FaqPage param={param} />
      case 'support': return <Support onAsk={openChat} />
      case 'settings': return <SettingsPage />
      case 'privacy': return <Privacy />
      default: return null
    }
  })()

  return (
    <div className="min-h-screen">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">{t('Skip to content', 'মূল অংশে যান')}</a>
      <div className="print:hidden"><Header navigate={navigate} onMenu={() => setMenu((m) => !m)} menuOpen={menu} /></div>
      <div className="app-layout flex">
        <div className="app-sidebar-shell shrink-0 print:hidden"><Sidebar route={route} navigate={navigate} open={menu} onClose={closeMenu} /></div>
        <main id="main" ref={main} tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-6">
          <div className="mx-auto max-w-5xl">
            <p className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900 print:hidden">{t(DISCLAIMER)}</p>
            {known ? (
              <Suspense fallback={<div role="status" className="flex items-center gap-2 p-8 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />{t('Loading…', 'লোড হচ্ছে…')}</div>}>{page}</Suspense>
            ) : (
              <div role="alert" className="card p-8 text-center">
                <h1 className="text-xl font-bold">{t('Page not found', 'পাতা পাওয়া যায়নি')}</h1>
                <p className="my-2 text-sm text-slate-600">{t('This address does not exist.', 'এই ঠিকানাটি নেই।')}</p>
                <a className="btn-primary" href="#/dashboard">{t('Go to dashboard', 'ড্যাশবোর্ডে যান')}</a>
              </div>
            )}
            <footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500 print:hidden">© MeterCare BD · {t(DISCLAIMER)}</footer>
          </div>
        </main>
      </div>
      <AIAssistant open={chat} onOpen={openChat} onClose={closeChat} navigate={navigate} />
    </div>
  )
}
