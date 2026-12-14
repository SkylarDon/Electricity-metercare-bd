import { useState } from 'react'
import { Banknote, Bot, Calculator, ClipboardCheck, Gauge, Link2, Megaphone, RefreshCw, ShieldCheck } from 'lucide-react'
import DashboardCard from '../components/DashboardCard'
import EnergyAdvisor from '../components/EnergyAdvisor'
import ExtLink from '../components/ExtLink'
import FeeChart from '../components/FeeChart'
import ServiceCard from '../components/ServiceCard'
import type { Route } from '../data/nav'
import { FEE_NOTICE, HOTLINE, LINKS, NOTICES, SERVICES } from '../data/services'
import usePointerTilt from '../hooks/usePointerTilt'
import { useLang, type Bi } from '../i18n'
import type { EnergyAdvisorSnapshot } from '../utils/energyAdvisor'

const DOCS: Bi[] = [
  { en: 'Account number or meter number', bn: 'অ্যাকাউন্ট নম্বর বা মিটার নম্বর' },
  { en: 'NID copy (upload only on the official portal)', bn: 'NID কপি (শুধু অফিসিয়াল পোর্টালে আপলোড)' },
  { en: 'Registered mobile number and password for OCSMS', bn: 'OCSMS-এর নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড' },
  { en: 'Payment method ready', bn: 'পেমেন্টের মাধ্যম প্রস্তুত' },
]

export default function Dashboard({ navigate, onAsk, wizardStep, energyAdvisorSnapshot }: { navigate: (r: Route) => void; onAsk: () => void; wizardStep: number; energyAdvisorSnapshot: EnergyAdvisorSnapshot }) {
  const { t } = useLang()
  const [checked, setChecked] = useState<boolean[]>(DOCS.map(() => false))
  const orbitRef = usePointerTilt<HTMLDivElement>(10)
  const done = checked.filter(Boolean).length
  const pct = Math.round((Math.max(0, wizardStep - 1) / 5 * 50) + (done / DOCS.length) * 50)

  return (
    <div className="dashboard-page space-y-6">
      <section className="dashboard-hero relative overflow-hidden rounded-[1.75rem] p-5 text-white sm:p-8 lg:p-9">
        <div className="dashboard-hero-glow" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-7">
          <div className="max-w-2xl lg:max-w-lg">
            <p className="dashboard-eyebrow">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {t('Independent customer guide', 'স্বাধীন গ্রাহক সহায়িকা')}
            </p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              {t('Welcome to MeterCare BD', 'মিটারকেয়ার বিডিতে স্বাগতম')}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50 sm:text-base">
              {t('Understand and prepare your DESCO prepaid meter service request with clear, helpful guidance.', 'সহজ ও সহায়ক নির্দেশনায় আপনার ডেসকো প্রিপেইড মিটার সেবার আবেদন বুঝুন ও প্রস্তুত করুন।')}
            </p>
            <button className="dashboard-hero-cta mt-5" onClick={onAsk}>
              <Bot className="h-4 w-4" aria-hidden="true" />
              {t('Ask MeterCare AI', 'মিটারকেয়ার এআই-কে জিজ্ঞাসা')}
            </button>
            <p className="mt-3 text-xs text-blue-100/80">
              {t('No DESCO account access · Nothing is submitted on your behalf', 'ডেসকো অ্যাকাউন্টে প্রবেশাধিকার নেই · আপনার হয়ে কিছু জমা দেওয়া হয় না')}
            </p>
          </div>
          <div ref={orbitRef} className="dashboard-orbit hidden shrink-0 lg:grid" aria-hidden="true">
            <span className="dashboard-orbit-ring dashboard-orbit-ring-outer" />
            <span className="dashboard-orbit-ring dashboard-orbit-ring-inner" />
            <span className="dashboard-orbit-core">
              <span className="dashboard-meter-top"><span>MeterCare BD</span><i /></span>
              <span className="dashboard-meter-screen"><Gauge className="h-8 w-8" /><strong>{t('GUIDE MODE', 'সহায়িকা')}</strong></span>
              <span className="dashboard-meter-foot">{t('No live meter connection', 'সরাসরি মিটার সংযোগ নেই')}</span>
            </span>
            <span className="dashboard-orbit-spark dashboard-orbit-spark-one" />
            <span className="dashboard-orbit-spark dashboard-orbit-spark-two" />
            <span className="dashboard-orbit-caption">{t('Independent energy guide', 'স্বাধীন বিদ্যুৎ সহায়িকা')}</span>
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <ServiceCard service={SERVICES[0]} icon={Gauge} onOpen={() => navigate('testing')} />
        <ServiceCard service={SERVICES[1]} icon={RefreshCw} onOpen={() => navigate('replacement')} />
      </div>

      <DashboardCard title={t('Electricity Cost Calculator', 'বিদ্যুৎ খরচ ক্যালকুলেটর')} icon={Calculator} className="dashboard-panel dashboard-calculator-launch">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            {t('Calculate appliance-wise electricity usage and estimated monthly costs.', 'যন্ত্রপাতি অনুযায়ী বিদ্যুৎ ব্যবহার ও আনুমানিক মাসিক খরচ হিসাব করুন।')}
          </p>
          <button className="btn-primary dashboard-calculator-button" onClick={() => navigate('calculator')}>
            {t('Calculate Now', 'এখনই হিসাব করুন')}
          </button>
        </div>
      </DashboardCard>

      <EnergyAdvisor snapshot={energyAdvisorSnapshot} onOpenCalculator={() => navigate('calculator')} />

      <div className="grid gap-5 lg:grid-cols-3">
        <DashboardCard title={t('Current published service fees', 'বর্তমান প্রকাশিত সেবা ফি')} icon={Banknote} className="dashboard-panel lg:col-span-2">
          <FeeChart />
          <p className="dashboard-info-note mt-4">{t(FEE_NOTICE)}</p>
        </DashboardCard>
        <DashboardCard title={t('Preparation progress', 'প্রস্তুতির অগ্রগতি')} icon={ClipboardCheck} className="dashboard-panel">
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="text-slate-600">{t(`Wizard step ${wizardStep} of 6`, `ওয়িজার্ড ধাপ ${wizardStep}/৬`)}</span>
            <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-bold text-cyan-800">{pct}%</span>
          </div>
          <div className="dashboard-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('Preparation progress', 'প্রস্তুতির অগ্রগতি')}>
            <div className="dashboard-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">{t('Personal progress only. Nothing is sent to DESCO.', 'শুধু আপনার ব্যক্তিগত অগ্রগতি। ডেসকোতে কিছু পাঠানো হয় না।')}</p>
          <button className="btn-outline mt-4 w-full" onClick={() => navigate('assistant')}>{t('Continue preparing', 'প্রস্তুতি চালিয়ে যান')}</button>
        </DashboardCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <DashboardCard title={t('Required documents checklist', 'প্রয়োজনীয় কাগজপত্র চেকলিস্ট')} icon={ClipboardCheck} className="dashboard-panel">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {DOCS.map((d, i) => (
              <li key={i} className={`dashboard-check-item ${checked[i] ? 'is-checked' : ''}`}>
                <input id={`dash-doc-${i}`} type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-cyan-600" checked={checked[i]} onChange={() => setChecked((c) => c.map((x, j) => (j === i ? !x : x)))} />
                <label htmlFor={`dash-doc-${i}`} className="cursor-pointer text-sm leading-5">{t(d)}</label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs font-medium text-slate-500">{t(`${done} of ${DOCS.length} items ready`, `${DOCS.length}টির মধ্যে ${done}টি প্রস্তুত`)}</p>
        </DashboardCard>
        <DashboardCard title={t('Official DESCO links', 'অফিসিয়াল ডেসকো লিংক')} icon={Link2} className="dashboard-panel">
          <ul className="dashboard-link-list">
            <li className="dashboard-link-row"><ExtLink href={LINKS.prepaid} className="w-full">{t('DESCO Prepaid Portal', 'ডেসকো প্রিপেইড পোর্টাল')}</ExtLink></li>
            <li className="dashboard-link-row"><ExtLink href={LINKS.ocsms} className="w-full">DESCO OCSMS</ExtLink></li>
            <li className="dashboard-link-row"><ExtLink href={LINKS.charter} className="w-full">{t('DESCO Citizen Charter', 'ডেসকো সিটিজেন চার্টার')}</ExtLink></li>
            <li className="dashboard-link-row"><ExtLink href={LINKS.contact} className="w-full">{t('DESCO Contact', 'ডেসকো যোগাযোগ')}</ExtLink></li>
            <li className="dashboard-link-row">
              <a className="inline-flex min-h-10 items-center font-semibold text-navy-900 hover:text-cyan-800" href={`tel:${HOTLINE}`}>
                {t('Hotline', 'হটলাইন')}: {HOTLINE}
              </a>
            </li>
          </ul>
        </DashboardCard>
        <DashboardCard title={t('Important notices', 'গুরুত্বপূর্ণ নোটিশ')} icon={Megaphone} className="dashboard-panel">
          <ul className="space-y-3">
            {NOTICES.map((n) => (
              <li key={n.id} className="dashboard-notice">
                <span className="dashboard-notice-dot" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">{t(n.title)}</p>
                  <p className="mt-0.5 text-xs leading-5 text-slate-600">{t(n.body)}</p>
                </div>
              </li>
            ))}
          </ul>
        </DashboardCard>
      </div>
    </div>
  )
}
