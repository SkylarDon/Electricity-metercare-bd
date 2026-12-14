import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { ArrowRight, Banknote, BookOpen, Clock3, Gauge, Plus, Printer, RotateCcw, Search, ShieldCheck, Snowflake, Trash2, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Energy3DChart, { type ChartAppliance } from '../components/Energy3DChart'
import Savings3DChart from '../components/Savings3DChart'
import { APPLIANCE_PRESETS } from '../data/appliances'
import { useLang, type Bi } from '../i18n'
import {
  calculateApplianceUsage,
  calculateSavings,
  createAppliance,
  createSampleAppliances,
  sumUsage,
  validateAppliance,
  type ApplianceError,
  type EnergyAppliance,
} from '../utils/energyCalculator'
import { createEnergyAdvisorSnapshot, type EnergyAdvisorSnapshot } from '../utils/energyAdvisor'

const ERROR_TEXT: Record<ApplianceError, Bi> = {
  name: { en: 'Enter an appliance name (up to 60 characters).', bn: 'যন্ত্রপাতির নাম লিখুন (সর্বোচ্চ ৬০ অক্ষর)।' },
  watts: { en: 'Rated power must be greater than 0 W.', bn: 'নির্ধারিত ক্ষমতা ০ W-এর বেশি হতে হবে।' },
  quantity: { en: 'Quantity must be a positive whole number.', bn: 'পরিমাণ একটি ধনাত্মক পূর্ণসংখ্যা হতে হবে।' },
  hours: { en: 'Hours per day must be between 0 and 24.', bn: 'প্রতিদিনের ঘণ্টা ০ থেকে ২৪-এর মধ্যে হতে হবে।' },
  days: { en: 'Days per month must be a whole number from 1 to 31.', bn: 'মাসে দিনের সংখ্যা ১ থেকে ৩১-এর পূর্ণসংখ্যা হতে হবে।' },
  monthlyKwh: { en: 'Monthly energy label must be greater than 0 kWh.', bn: 'মাসিক এনার্জি লেবেল ০ kWh-এর বেশি হতে হবে।' },
}

function formatNumber(value: number, lang: 'en' | 'bn'): string {
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

function applianceName(appliance: EnergyAppliance, t: (value: string | Bi, bn?: string) => string): string {
  if (appliance.customName.trim()) return appliance.customName.trim()
  const preset = APPLIANCE_PRESETS.find((item) => item.id === appliance.presetId)
  return preset ? t(preset.label) : t('Custom Appliance', 'নিজস্ব যন্ত্রপাতি')
}

interface NumericFieldProps {
  id: string
  label: string
  value: number
  min: number
  max?: number
  step: number
  onChange: (value: number) => void
  error?: string
  hint?: string
}

function NumericField({ id, label, value, min, max, step, onChange, error, hint }: NumericFieldProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    onChange(raw === '' ? 0 : Number(raw))
  }
  return (
    <div className="energy-field">
      <label htmlFor={id} className="energy-field-label">{label}</label>
      <input
        id={id}
        type="number"
        className="energy-input"
        value={Number.isFinite(value) ? value : ''}
        min={min}
        max={max}
        step={step}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        onChange={handleChange}
      />
      {error && <p id={`${id}-error`} className="energy-error" role="alert">{error}</p>}
      {!error && hint && <p id={`${id}-hint`} className="energy-hint">{hint}</p>}
    </div>
  )
}

function TextField({ id, label, value, placeholder, onChange, error }: { id: string; label: string; value: string; placeholder: string; onChange: (value: string) => void; error?: string }) {
  return (
    <div className="energy-field">
      <label htmlFor={id} className="energy-field-label">{label}</label>
      <input
        id={id}
        type="text"
        className="energy-input"
        value={value}
        maxLength={60}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && <p id={`${id}-error`} className="energy-error" role="alert">{error}</p>}
    </div>
  )
}

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`energy-panel ${className}`}>{children}</section>
}

function SectionTitle({ kicker, title, icon: Icon }: { kicker?: string; title: string; icon?: LucideIcon }) {
  return (
    <div className="energy-section-title">
      {Icon && <span className="energy-title-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span>}
      <div>
        {kicker && <p className="energy-kicker">{kicker}</p>}
        <h2 className="text-lg font-bold text-navy-900">{title}</h2>
      </div>
    </div>
  )
}

export default function LoadCalculator({ onAdvisorDataChange }: { onAdvisorDataChange: (snapshot: EnergyAdvisorSnapshot) => void }) {
  const { lang, t } = useLang()
  const [appliances, setAppliances] = useState<EnergyAppliance[]>(createSampleAppliances)
  const [rate, setRate] = useState(8)
  const [defaultDays, setDefaultDays] = useState(30)
  const [search, setSearch] = useState('')
  const [savingsApplianceId, setSavingsApplianceId] = useState('')
  const [originalHours, setOriginalHours] = useState(8)
  const [newHours, setNewHours] = useState(6)
  const [chartKey, setChartKey] = useState(0)

  const rateValid = Number.isFinite(rate) && rate > 0
  const defaultDaysValid = Number.isInteger(defaultDays) && defaultDays >= 1 && defaultDays <= 31
  const entries = useMemo(() => appliances.map((appliance) => {
    const name = applianceName(appliance, t)
    const errors = validateAppliance(appliance, defaultDays)
    const days = appliance.daysPerMonth ?? defaultDays
    return {
      appliance,
      name,
      days,
      errors,
      usage: errors.length === 0 ? calculateApplianceUsage(appliance, days) : null,
    }
  }), [appliances, defaultDays, t])
  const validEntries = entries.filter((entry) => entry.usage !== null)
  const usages = validEntries.flatMap((entry) => entry.usage ? [entry.usage] : [])
  const totals = sumUsage(usages)
  const chartItems: ChartAppliance[] = validEntries.flatMap((entry) => entry.usage ? [{
    appliance: entry.appliance,
    name: entry.name,
    days: entry.days,
    usage: entry.usage,
  }] : [])
  const savingsCandidates = validEntries.filter((entry) => entry.appliance.mode === 'wattage')
  const savingsTarget = savingsCandidates.find((entry) => entry.appliance.id === savingsApplianceId)
    ?? savingsCandidates.find((entry) => entry.appliance.presetId === 'ceiling-fan')
    ?? savingsCandidates[0]
  const originalHoursValid = Number.isFinite(originalHours) && originalHours >= 0 && originalHours <= 24
  const newHoursInRange = Number.isFinite(newHours) && newHours >= 0 && newHours <= 24
  const savingsValid = originalHoursValid && newHoursInRange && newHours <= originalHours
  const savings = savingsTarget && savingsValid && rateValid
    ? calculateSavings(savingsTarget.appliance.watts, savingsTarget.appliance.quantity, originalHours, newHours, savingsTarget.days, rate)
    : null
  useEffect(() => {
    onAdvisorDataChange(
      createEnergyAdvisorSnapshot(
        entries.map(({ appliance, days, usage }) => ({ appliance, days, usage })),
        rateValid ? rate : null,
      ),
    )
  }, [entries, onAdvisorDataChange, rate, rateValid])
  const searchTerm = search.trim().toLocaleLowerCase()
  const filteredPresets = APPLIANCE_PRESETS.filter((preset) => !searchTerm
    || preset.label.en.toLocaleLowerCase().includes(searchTerm)
    || preset.label.bn.includes(searchTerm))

  const setAppliance = (id: string, patch: Partial<EnergyAppliance>) => {
    setAppliances((current) => current.map((appliance) => appliance.id === id ? { ...appliance, ...patch } : appliance))
  }

  const addPreset = (presetId: string) => {
    setAppliances((current) => [...current, createAppliance(presetId)])
  }

  const removeAppliance = (id: string) => {
    setAppliances((current) => current.filter((appliance) => appliance.id !== id))
    if (savingsApplianceId === id) setSavingsApplianceId('')
  }

  const reset = () => {
    setAppliances(createSampleAppliances())
    setRate(8)
    setDefaultDays(30)
    setSearch('')
    setSavingsApplianceId('')
    setOriginalHours(8)
    setNewHours(6)
    setChartKey((current) => current + 1)
  }

  const rateError = rateValid ? undefined : t('Enter a rate greater than 0 BDT per kWh.', 'প্রতি kWh-এর হার ০ BDT-এর বেশি দিন।')
  const defaultDaysError = defaultDaysValid ? undefined : t('Enter a whole number of days from 1 to 31.', '১ থেকে ৩১-এর মধ্যে পূর্ণসংখ্যক দিন দিন।')
  const costText = (kwh: number) => rateValid ? `BDT ${formatNumber(kwh * rate, lang)}` : '—'
  const unitText = (kwh: number) => `${formatNumber(kwh, lang)} kWh`
  const invalidCount = entries.length - validEntries.length

  return (
    <div className="energy-calculator space-y-6">
      <header className="energy-page-header">
        <div>
          <p className="energy-kicker">{t('Household energy planning', 'পরিবারের বিদ্যুৎ ব্যবহারের পরিকল্পনা')}</p>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{t('Electricity Cost Calculator', 'বিদ্যুৎ খরচ ক্যালকুলেটর')}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{t('Estimate appliance-wise electricity consumption and cost using your own inputs. No meter connection or account data is used.', 'আপনার দেওয়া তথ্য ব্যবহার করে যন্ত্রপাতি অনুযায়ী বিদ্যুৎ ব্যবহার ও খরচের আনুমানিক হিসাব করুন। কোনো মিটার সংযোগ বা অ্যাকাউন্টের তথ্য ব্যবহার করা হয় না।')}</p>
        </div>
        <button type="button" className="energy-reset-button print:hidden" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('Reset calculator', 'ক্যালকুলেটর রিসেট করুন')}
        </button>
      </header>

      <div className="energy-estimate-notice" role="note">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>{t('These are estimates, not an official DESCO bill. Actual bills may include tariff slabs, demand charges, VAT and other applicable charges. Verify current tariffs through official sources.', 'এগুলো আনুমানিক হিসাব, অফিসিয়াল ডেসকো বিল নয়। প্রকৃত বিলে ট্যারিফ স্ল্যাব, ডিমান্ড চার্জ, ভ্যাট ও অন্যান্য প্রযোজ্য চার্জ থাকতে পারে। বর্তমান ট্যারিফ অফিসিয়াল সূত্রে যাচাই করুন।')}</p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-1">
          <Panel>
            <SectionTitle kicker={t('Calculation settings', 'হিসাবের সেটিংস')} title={t('Your estimate inputs', 'আপনার হিসাবের তথ্য')} icon={Gauge} />
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <NumericField
                id="energy-rate"
                label={t('Electricity rate (BDT/kWh)', 'বিদ্যুৎ হার (BDT/kWh)')}
                value={rate}
                min={0.001}
                step={0.1}
                onChange={setRate}
                error={rateError}
                hint={t('Illustrative sample rate only; set your own rate.', 'শুধু নমুনা হার; আপনার নিজের হার দিন।')}
              />
              <NumericField
                id="energy-default-days"
                label={t('Default days per month', 'মাসে ডিফল্ট দিনের সংখ্যা')}
                value={defaultDays}
                min={1}
                max={31}
                step={1}
                onChange={setDefaultDays}
                error={defaultDaysError}
                hint={t('Used by appliances without a custom day count.', 'নিজস্ব দিনের সংখ্যা না থাকলে এই মান ব্যবহার হবে।')}
              />
            </div>
            <div className="energy-rate-badge mt-4">
              <Banknote className="h-4 w-4" aria-hidden="true" />
              <span>{t('Sample rate is illustrative, not an official DESCO tariff.', 'নমুনা হারটি উদাহরণমাত্র, অফিসিয়াল ডেসকো ট্যারিফ নয়।')}</span>
            </div>
          </Panel>

          <Panel>
            <SectionTitle kicker={t('Appliance library', 'যন্ত্রপাতির তালিকা')} title={t('Add an appliance', 'যন্ত্রপাতি যোগ করুন')} icon={Plus} />
            <div className="energy-search mt-4">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <label htmlFor="appliance-search" className="sr-only">{t('Search appliances', 'যন্ত্রপাতি খুঁজুন')}</label>
              <input id="appliance-search" type="search" value={search} maxLength={60} placeholder={t('Search 16 appliance presets', '১৬টি যন্ত্রপাতির প্রিসেট খুঁজুন')} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <p className="energy-library-note mt-3">{t('All preset wattages are illustrative. Check the appliance nameplate and edit values before using the estimate.', 'প্রিসেটের সব ওয়াটের মান উদাহরণমাত্র। হিসাবের আগে যন্ত্রের নেমপ্লেট দেখে মান সম্পাদনা করুন।')}</p>
            <ul className="energy-appliance-library mt-3" aria-label={t('Appliance presets', 'যন্ত্রপাতির প্রিসেট')}>
              {filteredPresets.map((preset) => (
                <li key={preset.id}>
                  <button type="button" className="energy-preset-button w-full" onClick={() => addPreset(preset.id)} aria-label={`${t('Add', 'যোগ করুন')} ${t(preset.label)}, ${preset.watts} W ${t('illustrative', 'উদাহরণ')}`}>
                    <span><strong>{t(preset.label)}</strong><small>{preset.watts} W · {t('illustrative', 'উদাহরণ')}</small></span>
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
              {filteredPresets.length === 0 && <li className="energy-empty-state">{t('No matching presets. Add a custom appliance instead.', 'মিল থাকা প্রিসেট নেই। নিজস্ব যন্ত্রপাতি যোগ করুন।')}</li>}
            </ul>
          </Panel>
        </div>

        <Panel className="xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionTitle kicker={t('Editable appliance details', 'সম্পাদনাযোগ্য যন্ত্রপাতির তথ্য')} title={t('Your appliances', 'আপনার যন্ত্রপাতি')} icon={Zap} />
            <span className="energy-count-pill">{t(`${appliances.length} appliances`, `${appliances.length}টি যন্ত্রপাতি`)}</span>
          </div>
          <p className="energy-library-note mt-3">{t('The month default applies until you enter a different days-per-month value for an appliance. Inputs stay in this page only and are not saved.', 'কোনো যন্ত্রের জন্য আলাদা মাসিক দিনের মান না দিলে ডিফল্ট দিনের মান ব্যবহার হবে। তথ্য এই পাতাতেই থাকে, সংরক্ষণ করা হয় না।')}</p>

          {appliances.length === 0 ? (
            <div className="energy-empty-state mt-4">{t('No appliances yet. Choose a preset or add a custom appliance from the library.', 'এখনো কোনো যন্ত্রপাতি নেই। তালিকা থেকে প্রিসেট বা নিজস্ব যন্ত্রপাতি যোগ করুন।')}</div>
          ) : (
            <div className="mt-4 space-y-4">
              {entries.map(({ appliance, name, days, errors, usage }) => {
                const errorText = (key: ApplianceError) => errors.includes(key) ? t(ERROR_TEXT[key]) : undefined
                const nameError = errorText('name')
                return (
                  <article className="energy-appliance-card" key={appliance.id}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <TextField
                          id={`appliance-name-${appliance.id}`}
                          label={t('Appliance name', 'যন্ত্রপাতির নাম')}
                          value={appliance.customName || (appliance.presetId === 'custom' ? '' : name)}
                          placeholder={t('Enter an appliance name', 'যন্ত্রপাতির নাম লিখুন')}
                          onChange={(customName) => setAppliance(appliance.id, { customName })}
                          error={nameError}
                        />
                      </div>
                      <button type="button" className="energy-remove-button print:hidden" aria-label={`${t('Remove', 'সরান')} ${name}`} onClick={() => removeAppliance(appliance.id)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {t('Remove', 'সরান')}
                      </button>
                    </div>

                    <div className="energy-mode-control mt-3" role="group" aria-label={`${name} ${t('input mode', 'ইনপুট মোড')}`}>
                      <button type="button" aria-pressed={appliance.mode === 'wattage'} className={`energy-mode-button ${appliance.mode === 'wattage' ? 'is-active' : ''}`} onClick={() => setAppliance(appliance.id, { mode: 'wattage' })}>
                        {t('Rated power (W)', 'নির্ধারিত ক্ষমতা (W)')}
                      </button>
                      <button type="button" aria-pressed={appliance.mode === 'monthly-label'} className={`energy-mode-button ${appliance.mode === 'monthly-label' ? 'is-active' : ''}`} onClick={() => setAppliance(appliance.id, { mode: 'monthly-label' })}>
                        {t('Energy label (kWh/month)', 'এনার্জি লেবেল (kWh/মাস)')}
                      </button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <NumericField
                        id={`appliance-watts-${appliance.id}`}
                        label={t('Rated power (W)', 'নির্ধারিত ক্ষমতা (W)')}
                        value={appliance.watts}
                        min={0.001}
                        step={1}
                        onChange={(watts) => setAppliance(appliance.id, { watts })}
                        error={errorText('watts')}
                        hint={appliance.mode === 'monthly-label' ? t('Reference only in energy-label mode.', 'এনার্জি লেবেল মোডে শুধু রেফারেন্স।') : undefined}
                      />
                      <NumericField
                        id={`appliance-quantity-${appliance.id}`}
                        label={t('Quantity', 'পরিমাণ')}
                        value={appliance.quantity}
                        min={1}
                        step={1}
                        onChange={(quantity) => setAppliance(appliance.id, { quantity })}
                        error={errorText('quantity')}
                      />
                      <NumericField
                        id={`appliance-hours-${appliance.id}`}
                        label={t('Operating hours per day', 'প্রতিদিন ব্যবহারের ঘণ্টা')}
                        value={appliance.hoursPerDay}
                        min={0}
                        max={24}
                        step={0.25}
                        onChange={(hoursPerDay) => setAppliance(appliance.id, { hoursPerDay })}
                        error={errorText('hours')}
                        hint={appliance.mode === 'monthly-label' ? t('Reference only; not used in monthly energy label mode.', 'শুধু রেফারেন্স; মাসিক এনার্জি লেবেল মোডে ব্যবহৃত হয় না।') : undefined}
                      />
                      <NumericField
                        id={`appliance-days-${appliance.id}`}
                        label={t('Days per month', 'মাসে দিনের সংখ্যা')}
                        value={days}
                        min={1}
                        max={31}
                        step={1}
                        onChange={(value) => setAppliance(appliance.id, { daysPerMonth: value === defaultDays ? null : value })}
                        error={errorText('days')}
                      />
                      {appliance.mode === 'monthly-label' && (
                        <NumericField
                          id={`appliance-monthly-kwh-${appliance.id}`}
                          label={t('Monthly energy per appliance (kWh)', 'প্রতি যন্ত্রের মাসিক বিদ্যুৎ (kWh)')}
                          value={appliance.monthlyKwh}
                          min={0.001}
                          step={0.1}
                          onChange={(monthlyKwh) => setAppliance(appliance.id, { monthlyKwh })}
                          error={errorText('monthlyKwh')}
                          hint={t('Quantity is multiplied by this label value.', 'লেবেলের মানকে যন্ত্রের সংখ্যা দিয়ে গুণ করা হবে।')}
                        />
                      )}
                    </div>

                    <div className={`energy-row-result ${usage ? '' : 'has-error'}`} aria-live="polite">
                      {usage ? (
                        <>
                          <span><strong>{t('Monthly energy', 'মাসিক বিদ্যুৎ')}:</strong> {unitText(usage.monthlyKwh)}</span>
                          <span><strong>{t('Estimated cost', 'আনুমানিক খরচ')}:</strong> {costText(usage.monthlyKwh)}</span>
                        </>
                      ) : (
                        <span>{t('Correct highlighted fields to include this appliance in totals.', 'মোট হিসাবে এই যন্ত্র যোগ করতে চিহ্নিত তথ্য ঠিক করুন।')}</span>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </Panel>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label={t('Consumption summary', 'বিদ্যুৎ ব্যবহারের সারাংশ')}>
        {[
          { label: t('Daily consumption', 'দৈনিক ব্যবহার'), value: unitText(totals.dailyKwh), icon: Zap },
          { label: t('Daily estimated cost', 'আনুমানিক দৈনিক খরচ'), value: costText(totals.dailyKwh), icon: Banknote },
          { label: t('Monthly consumption', 'মাসিক ব্যবহার'), value: unitText(totals.monthlyKwh), icon: Gauge },
          { label: t('Annual consumption', 'বার্ষিক ব্যবহার'), value: unitText(totals.annualKwh), icon: Clock3 },
          { label: t('Estimated monthly cost', 'আনুমানিক মাসিক খরচ'), value: costText(totals.monthlyKwh), icon: Banknote },
        ].map(({ label, value, icon: Icon }) => (
          <article className="energy-stat-card" key={label}>
            <span className="energy-stat-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-navy-900">{value}</p>
          </article>
        ))}
      </section>
      {invalidCount > 0 && <p className="energy-warning-note" role="status">{t(`${invalidCount} invalid appliance(s) are excluded from totals until corrected.`, `${invalidCount}টি ভুল তথ্যের যন্ত্র ঠিক না করা পর্যন্ত মোট হিসাবের বাইরে থাকবে।`)}</p>}
      {!rateValid && <p className="energy-warning-note" role="alert">{rateError}</p>}
      {!defaultDaysValid && <p className="energy-warning-note" role="alert">{defaultDaysError}</p>}

      <Energy3DChart key={chartKey} items={chartItems} rate={rate} rateValid={rateValid} />

      <Panel className="energy-savings-panel">
        <SectionTitle kicker={t('What-if comparison', 'বিকল্প ব্যবহারের তুলনা')} title={t('Savings simulator', 'সাশ্রয় সিমুলেটর')} icon={Snowflake} />
        <p className="mt-2 text-sm leading-6 text-slate-600">{t('Compare two daily-use schedules for one appliance. Savings use that appliance’s wattage, quantity, days and your entered rate; annual savings assume 12 similar months. These are estimates, not guaranteed results.', 'একটি যন্ত্রের প্রতিদিনের দুইটি ব্যবহারের সময় তুলনা করুন। সাশ্রয়ের হিসাব ওই যন্ত্রের ক্ষমতা, সংখ্যা, দিন ও আপনার দেওয়া হারের ভিত্তিতে হবে; বার্ষিক সাশ্রয় ১২টি একই মাস ধরে হিসাব করা হয়। এগুলো অনুমান, নিশ্চিত ফল নয়।')}</p>
        {savingsCandidates.length === 0 ? (
          <div className="energy-empty-state mt-4">{t('Add a valid appliance using rated power to use the savings simulator.', 'সাশ্রয় সিমুলেটর ব্যবহার করতে নির্ধারিত ক্ষমতা মোডে সঠিক তথ্যসহ যন্ত্র যোগ করুন।')}</div>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="energy-field">
                <label htmlFor="savings-appliance" className="energy-field-label">{t('Appliance', 'যন্ত্রপাতি')}</label>
                <select id="savings-appliance" className="energy-input" value={savingsTarget?.appliance.id ?? ''} onChange={(event) => setSavingsApplianceId(event.target.value)}>
                  {savingsCandidates.map((entry) => <option key={entry.appliance.id} value={entry.appliance.id}>{entry.name}</option>)}
                </select>
              </div>
              <NumericField
                id="savings-original-hours"
                label={t('Original hours/day', 'আগের ঘণ্টা/দিন')}
                value={originalHours}
                min={0}
                max={24}
                step={0.25}
                onChange={setOriginalHours}
                error={!originalHoursValid ? t('Original hours must be between 0 and 24.', 'আগের ব্যবহারের সময় ০ থেকে ২৪ ঘণ্টার মধ্যে হতে হবে।') : undefined}
              />
              <NumericField
                id="savings-new-hours"
                label={t('New hours/day', 'নতুন ঘণ্টা/দিন')}
                value={newHours}
                min={0}
                max={24}
                step={0.25}
                onChange={setNewHours}
                error={!newHoursInRange
                  ? t('New hours must be between 0 and 24.', 'নতুন ব্যবহারের সময় ০ থেকে ২৪ ঘণ্টার মধ্যে হতে হবে。')
                  : newHours > originalHours
                    ? t('New hours must not exceed original hours to estimate savings.', 'সাশ্রয় হিসাবের জন্য নতুন সময় আগের সময়ের বেশি হতে পারবে না।')
                    : undefined}
              />
            </div>
            {savings && (
              <div className="energy-savings-results mt-4">
                <div><span>{t('Original monthly units', 'আগের মাসিক ইউনিট')}</span><strong>{unitText(savings.originalMonthlyKwh)}</strong></div>
                <div><span>{t('New monthly units', 'নতুন মাসিক ইউনিট')}</span><strong>{unitText(savings.newMonthlyKwh)}</strong></div>
                <div><span>{t('Units saved per month', 'মাসে সাশ্রয় ইউনিট')}</span><strong>{unitText(savings.savedMonthlyKwh)}</strong></div>
                <div><span>{t('Estimated monthly savings', 'আনুমানিক মাসিক সাশ্রয়')}</span><strong>BDT {formatNumber(savings.monthlyBdt, lang)}</strong></div>
                <div><span>{t('Estimated annual savings', 'আনুমানিক বার্ষিক সাশ্রয়')}</span><strong>BDT {formatNumber(savings.annualBdt, lang)}</strong></div>
              </div>
            )}
            {savings && savingsTarget && (
              <Savings3DChart
                key={chartKey}
                applianceName={savingsTarget.name}
                originalHours={originalHours}
                newHours={newHours}
                originalMonthlyKwh={savings.originalMonthlyKwh}
                newMonthlyKwh={savings.newMonthlyKwh}
                rate={rate}
              />
            )}
            {!rateValid && <p className="energy-error mt-3" role="alert">{t('Set a valid electricity rate to calculate money savings.', 'আর্থিক সাশ্রয় হিসাবের জন্য সঠিক বিদ্যুৎ হার দিন।')}</p>}
          </>
        )}
      </Panel>

      <Panel className="energy-explainer-panel">
        <SectionTitle kicker={t('Simple energy guide', 'সহজ বিদ্যুৎ নির্দেশিকা')} title={t('How Your Electricity Is Calculated', 'আপনার বিদ্যুৎ কীভাবে হিসাব হয়')} icon={BookOpen} />
        <div className="energy-flow-grid mt-5">
          {[
            { icon: Zap, title: t('Wattage', 'ওয়াট'), body: t('The appliance’s rated power from its nameplate.', 'যন্ত্রের নেমপ্লেটে থাকা নির্ধারিত ক্ষমতা।') },
            { icon: Clock3, title: t('Operating hours', 'ব্যবহারের সময়'), body: t('How many hours you use it each day.', 'প্রতিদিন কত ঘণ্টা ব্যবহার করেন।') },
            { icon: Gauge, title: t('Energy units', 'বিদ্যুৎ ইউনিট'), body: t('Power and time become energy in kWh.', 'ক্ষমতা ও সময় থেকে kWh বিদ্যুৎ হিসাব হয়।') },
            { icon: Banknote, title: t('Estimated BDT cost', 'আনুমানিক BDT খরচ'), body: t('Units multiplied by the rate you entered.', 'ইউনিটকে আপনার দেওয়া হার দিয়ে গুণ করা হয়।') },
          ].map(({ icon: Icon, title, body }, index) => (
            <div className="energy-flow-step" key={title}>
              <span className="energy-flow-icon"><Icon className="h-6 w-6" aria-hidden="true" /></span>
              <span className="energy-flow-number">{index + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
              {index < 3 && <ArrowRight className="energy-flow-arrow h-4 w-4" aria-hidden="true" />}
            </div>
          ))}
        </div>
        <div className="energy-formula-box mt-5">
          <p className="text-sm font-semibold text-navy-900">{t('Monthly formula', 'মাসিক হিসাবের সূত্র')}</p>
          <p className="energy-formula mt-2">W × quantity × hours/day × days/month ÷ 1,000 = kWh/month</p>
          <p className="mt-2 text-sm text-slate-600">{t('Estimated monthly cost = monthly kWh × your BDT per kWh rate.', 'আনুমানিক মাসিক খরচ = মাসিক kWh × আপনার BDT/kWh হার।')}</p>
        </div>

        <div className="mt-5">
          <h3 className="text-base font-bold text-navy-900">{t('Worked example · illustrative values', 'হিসাবের উদাহরণ · নমুনা মান')}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{t('These nameplate wattages and usage hours are examples only. Refrigerator hours are equivalent operating hours; an energy label in kWh/month is preferred when available.', 'নেমপ্লেটের ওয়াট ও ব্যবহারের সময় উদাহরণমাত্র। রেফ্রিজারেটরের ঘণ্টা সমতুল্য ব্যবহারের সময়; kWh/মাস এনার্জি লেবেল থাকলে সেটি ব্যবহার করুন।')}</p>
          <div className="energy-example-grid mt-3">
            {[
              { name: t('LED light', 'এলইডি বাতি'), formula: '10 W × 4 × 6 h × 30 ÷ 1,000', units: 7.2, cost: 57.6 },
              { name: t('Fans', 'ফ্যান'), formula: '75 W × 2 × 8 h × 30 ÷ 1,000', units: 36, cost: 288 },
              { name: t('Television', 'টেলিভিশন'), formula: '100 W × 1 × 4 h × 30 ÷ 1,000', units: 12, cost: 96 },
              { name: t('Refrigerator', 'রেফ্রিজারেটর'), formula: '150 W × 1 × 8 equivalent h × 30 ÷ 1,000', units: 36, cost: 288 },
            ].map((example) => (
              <div className="energy-example-row" key={example.name}>
                <div><strong>{example.name}</strong><small>{example.formula}</small></div>
                <span>{unitText(example.units)}</span>
                <span>BDT {formatNumber(example.cost, lang)}</span>
              </div>
            ))}
          </div>
          <div className="energy-example-total mt-3">
            <span>{t('Total at illustrative BDT 8/kWh', 'মোট · নমুনা BDT ৮/kWh হারে')}</span>
            <strong>91.2 kWh · BDT {formatNumber(729.6, lang)}</strong>
          </div>
        </div>
      </Panel>

      <div className="energy-report-header">
        <SectionTitle kicker={t('Print or save a copy', 'প্রিন্ট বা কপি সংরক্ষণ')} title={t('Usage report', 'ব্যবহার প্রতিবেদন')} icon={Printer} />
        <button type="button" className="btn-primary print:hidden" disabled={validEntries.length === 0} onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          {t('Print / Save as PDF', 'প্রিন্ট / PDF হিসেবে সংরক্ষণ')}
        </button>
      </div>
      <section id="print-area" className="energy-panel energy-print-report">
        <div className="energy-report-title">
          <h2>{t('MeterCare BD · Household Electricity Usage Estimate', 'মিটারকেয়ার বিডি · পরিবারের বিদ্যুৎ ব্যবহারের আনুমানিক হিসাব')}</h2>
          <p>{t('Personal estimate only · Not an official DESCO bill', 'ব্যক্তিগত আনুমানিক হিসাব · অফিসিয়াল ডেসকো বিল নয়')}</p>
        </div>
        <div className="energy-table-scroll">
          <table className="energy-data-table">
            <caption className="sr-only">{t('Printable appliance usage report', 'প্রিন্টযোগ্য যন্ত্রপাতি ব্যবহারের প্রতিবেদন')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('Appliance', 'যন্ত্রপাতি')}</th>
                <th scope="col">{t('Power / input mode', 'ক্ষমতা / ইনপুট মোড')}</th>
                <th scope="col">{t('Quantity', 'পরিমাণ')}</th>
                <th scope="col">{t('Hours/day', 'ঘণ্টা/দিন')}</th>
                <th scope="col">{t('Days/month', 'দিন/মাস')}</th>
                <th scope="col">{t('Monthly units', 'মাসিক ইউনিট')}</th>
                <th scope="col">{t('Estimated monthly cost', 'আনুমানিক মাসিক খরচ')}</th>
              </tr>
            </thead>
            <tbody>
              {validEntries.map(({ appliance, name, days, usage }) => usage && (
                <tr key={appliance.id}>
                  <th scope="row">{name}</th>
                  <td>{appliance.mode === 'monthly-label' ? `${formatNumber(appliance.watts, lang)} W (${t('reference; energy label', 'রেফারেন্স; এনার্জি লেবেল')}: ${formatNumber(appliance.monthlyKwh, lang)} kWh/month)` : `${formatNumber(appliance.watts, lang)} W`}</td>
                  <td>{appliance.quantity}</td>
                  <td>{appliance.mode === 'monthly-label' ? t('Not used', 'ব্যবহৃত নয়') : formatNumber(appliance.hoursPerDay, lang)}</td>
                  <td>{days}</td>
                  <td>{unitText(usage.monthlyKwh)}</td>
                  <td>{costText(usage.monthlyKwh)}</td>
                </tr>
              ))}
              <tr className="energy-report-total">
                <th scope="row" colSpan={5}>{t('Total', 'সর্বমোট')}</th>
                <td>{unitText(totals.monthlyKwh)}</td>
                <td>{costText(totals.monthlyKwh)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="energy-report-assumptions">
          <h3>{t('Calculation assumptions', 'হিসাবের অনুমান')}</h3>
          <ul>
            <li>{t(`Electricity rate used: ${rateValid ? `BDT ${formatNumber(rate, lang)}/kWh` : 'invalid; costs unavailable'}. This is user-entered and illustrative, not an official DESCO tariff.`, `ব্যবহৃত বিদ্যুৎ হার: ${rateValid ? `BDT ${formatNumber(rate, lang)}/kWh` : 'ভুল; খরচ অনুপলব্ধ'}। এটি ব্যবহারকারীর দেওয়া নমুনা হার, অফিসিয়াল ডেসকো ট্যারিফ নয়।`)}</li>
            <li>{t('Wattage mode: W × quantity × hours/day × days/month ÷ 1,000. Energy-label mode: kWh/month per appliance × quantity; wattage and hours are reference only.', 'ওয়াটেজ মোড: W × সংখ্যা × ঘণ্টা/দিন × দিন/মাস ÷ ১,০০০। এনার্জি-লেবেল মোড: প্রতি যন্ত্রের kWh/মাস × সংখ্যা; ওয়াটেজ ও ঘণ্টা শুধু রেফারেন্স।')}</li>
            <li>{t('Daily units divide monthly energy by that appliance’s days per month; annual estimate assumes 12 similar months.', 'দৈনিক ইউনিট মাসিক বিদ্যুৎকে ওই যন্ত্রের মাসিক দিনের সংখ্যা দিয়ে ভাগ করে; বার্ষিক হিসাব ১২টি একই মাস ধরে।')}</li>
            <li>{t('Real bills can include tariff slabs, demand charges, VAT and other charges. This tool has no live meter or DESCO connection and does not submit data.', 'প্রকৃত বিলে ট্যারিফ স্ল্যাব, ডিমান্ড চার্জ, ভ্যাট ও অন্যান্য চার্জ থাকতে পারে। এই টুলে সরাসরি মিটার বা ডেসকো সংযোগ নেই এবং কোনো তথ্য জমা দেয় না।')}</li>
            {invalidCount > 0 && <li>{t(`${invalidCount} invalid appliance(s) were excluded from this report.`, `${invalidCount}টি ভুল তথ্যের যন্ত্র এই প্রতিবেদন থেকে বাদ দেওয়া হয়েছে।`)}</li>}
          </ul>
        </div>
      </section>
    </div>
  )
}
