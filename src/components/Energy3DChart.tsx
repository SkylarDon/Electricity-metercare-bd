import { useMemo, useState, type CSSProperties } from 'react'
import { useLang } from '../i18n'
import type { EnergyAppliance, EnergyUsage } from '../utils/energyCalculator'

export type EnergyPeriod = 'daily' | 'monthly' | 'annual'
export type EnergyMetric = 'units' | 'cost'

export interface ChartAppliance {
  appliance: EnergyAppliance
  name: string
  days: number
  usage: EnergyUsage
}

interface Props {
  items: ChartAppliance[]
  rate: number
  rateValid: boolean
}

const PERIODS: { id: EnergyPeriod; label: { en: string; bn: string } }[] = [
  { id: 'daily', label: { en: 'Daily', bn: 'দৈনিক' } },
  { id: 'monthly', label: { en: 'Monthly', bn: 'মাসিক' } },
  { id: 'annual', label: { en: 'Annual', bn: 'বার্ষিক' } },
]

function numberText(value: number, lang: 'en' | 'bn'): string {
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

export default function Energy3DChart({ items, rate, rateValid }: Props) {
  const { lang, t } = useLang()
  const [period, setPeriod] = useState<EnergyPeriod>('monthly')
  const [metric, setMetric] = useState<EnergyMetric>('units')
  const [rotation, setRotation] = useState(0)
  const [paused, setPaused] = useState(false)

  const rows = useMemo(() => items.map((item) => {
    const units = item.usage[`${period}Kwh` as keyof EnergyUsage]
    return { ...item, units, value: metric === 'units' ? units : rateValid ? units * rate : null }
  }), [items, metric, period, rate, rateValid])
  const max = Math.max(...rows.map((row) => row.value ?? 0), 0)
  const unitLabel = metric === 'units' ? 'kWh' : 'BDT'
  const viewLabel = PERIODS.find((option) => option.id === period)
  const transform = `perspective(1100px) rotateX(10deg) rotateY(${rotation}deg)`

  const costText = (units: number) => rateValid ? `BDT ${numberText(units * rate, lang)}` : '—'
  const unitText = (units: number) => `${numberText(units, lang)} kWh`
  const displayText = (value: number | null) => value === null ? '—' : metric === 'units' ? unitText(value) : `BDT ${numberText(value, lang)}`

  return (
    <section className="energy-panel energy-chart-card" aria-labelledby="energy-chart-heading">
      <div className="energy-section-heading">
        <div>
          <p className="energy-kicker">{t('3D energy analytics', '3D বিদ্যুৎ বিশ্লেষণ')}</p>
          <h2 id="energy-chart-heading" className="text-lg font-bold text-navy-900">{t('Appliance consumption', 'যন্ত্রপাতির বিদ্যুৎ ব্যবহার')}</h2>
        </div>
        <div className="energy-chart-control-group" role="group" aria-label={t('View period', 'সময়ের ধরন')}>
          {PERIODS.map((option) => (
            <button key={option.id} type="button" className={`energy-segment ${period === option.id ? 'is-active' : ''}`} aria-pressed={period === option.id} onClick={() => setPeriod(option.id)}>
              {t(option.label)}
            </button>
          ))}
        </div>
      </div>

      <div className="energy-chart-toolbar">
        <div className="energy-chart-control-group" role="group" aria-label={t('Chart display', 'চার্ট প্রদর্শন')}>
          <button type="button" className={`energy-segment ${metric === 'units' ? 'is-active' : ''}`} aria-pressed={metric === 'units'} onClick={() => setMetric('units')}>
            {t('Energy units', 'বিদ্যুৎ ইউনিট')}
          </button>
          <button type="button" className={`energy-segment ${metric === 'cost' ? 'is-active' : ''}`} aria-pressed={metric === 'cost'} onClick={() => setMetric('cost')}>
            {t('Estimated cost', 'আনুমানিক খরচ')}
          </button>
        </div>
        <button type="button" className="energy-secondary-button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? t('Resume motion', 'গতি চালু করুন') : t('Pause motion', 'গতি থামান')}
        </button>
      </div>

      <div className="energy-rotation-control">
        <label htmlFor="energy-rotation" className="text-xs font-medium text-slate-600">{t('Rotate chart', 'চার্ট ঘোরান')}</label>
        <input id="energy-rotation" type="range" min="-22" max="22" step="1" value={rotation} onChange={(event) => setRotation(Number(event.target.value))} aria-valuetext={`${rotation}°`} />
        <span className="w-10 text-right text-xs tabular-nums text-slate-500">{rotation}°</span>
      </div>

      {rows.length === 0 ? (
        <div className="energy-empty-state">{t('Add an appliance with valid values to see the chart.', 'চার্ট দেখতে সঠিক তথ্যসহ একটি যন্ত্রপাতি যোগ করুন।')}</div>
      ) : (
        <div className="energy-chart-scroll" role="region" aria-label={t('Scrollable interactive 3D consumption chart', 'স্ক্রলযোগ্য ইন্টার‌্যাকটিভ 3D ব্যবহার চার্ট')} tabIndex={0}>
          <div className={`energy-chart-stage ${paused ? 'is-paused' : ''}`} style={{ transform } as CSSProperties}>
            <div className="energy-chart-grid-plane">
              <div className="energy-chart-columns">
                {rows.map((row) => {
                  const height = row.value === null || max === 0 ? 0 : Math.max(4, (row.value / max) * 100)
                  const applianceDetail = row.appliance.mode === 'monthly-label'
                    ? `${numberText(row.appliance.monthlyKwh, lang)} kWh/month per appliance × ${row.appliance.quantity}. ${t('Wattage and hours are reference only in this mode.', 'এই মোডে ওয়াটেজ ও ঘণ্টা শুধু রেফারেন্স।')}`
                    : `${row.appliance.watts} W × ${row.appliance.quantity} × ${row.appliance.hoursPerDay} ${t('hours per day', 'ঘণ্টা প্রতিদিন')}.`
                  const description = row.value === null
                    ? `${row.name}. ${t('Cost unavailable until the electricity rate is valid.', 'বিদ্যুৎ হার সঠিক না হওয়া পর্যন্ত খরচ দেখানো যাবে না।')} ${applianceDetail}`
                    : `${row.name}. ${t('Consumption', 'ব্যবহার')}: ${displayText(row.value)}. ${applianceDetail} ${row.days} ${t('days per month', 'দিন প্রতি মাসে')}.`
                  return (
                    <div className="energy-chart-column" key={row.appliance.id} role="img" aria-label={description} title={description} tabIndex={0}>
                      <div className="energy-chart-bar-well">
                        <div className="energy-chart-bar" style={{ height: `${height}%` }}>
                          <span className="energy-chart-bar-front" />
                          <span className="energy-chart-bar-side" />
                          <span className="energy-chart-bar-top" />
                        </div>
                      </div>
                      <span className="energy-chart-value">{displayText(row.value)}</span>
                      <span className="energy-chart-name">{row.name}</span>
                      <span className="energy-chart-tooltip" role="tooltip">
                        <strong>{row.name}</strong>
                        <span>{displayText(row.value)}</span>
                        <span>{applianceDetail}</span>
                        <span>{row.days} {t('days/month', 'দিন/মাস')}</span>
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="energy-chart-axis-label">{viewLabel && t(viewLabel.label)} · {unitLabel}</div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5">
        <h3 className="mb-2 text-sm font-semibold text-navy-900">{t('Accessible data table', 'পাঠযোগ্য তথ্যের টেবিল')}</h3>
        <div className="energy-table-scroll">
          <table className="energy-data-table">
            <caption className="sr-only">{t('Appliance consumption and estimated cost for the selected period', 'নির্বাচিত সময়ের যন্ত্রপাতির ব্যবহার ও আনুমানিক খরচ')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('Appliance', 'যন্ত্রপাতি')}</th>
                <th scope="col">{t('Power / label', 'ক্ষমতা / লেবেল')}</th>
                <th scope="col">{t('Quantity', 'পরিমাণ')}</th>
                <th scope="col">{t('Hours/day', 'ঘণ্টা/দিন')}</th>
                <th scope="col">{t('Days/month', 'দিন/মাস')}</th>
                <th scope="col">{t('Units', 'ইউনিট')}</th>
                <th scope="col">{t('Estimated cost', 'আনুমানিক খরচ')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.appliance.id}>
                  <th scope="row">{row.name}</th>
                  <td>{row.appliance.mode === 'monthly-label' ? `${numberText(row.appliance.monthlyKwh, lang)} kWh/month` : `${numberText(row.appliance.watts, lang)} W`}</td>
                  <td>{row.appliance.quantity}</td>
                  <td>{row.appliance.mode === 'monthly-label' ? t('Label mode', 'লেবেল মোড') : numberText(row.appliance.hoursPerDay, lang)}</td>
                  <td>{row.days}</td>
                  <td>{row.units === null ? '—' : unitText(row.units)}</td>
                  <td>{row.units === null ? '—' : costText(row.units)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        {t('Estimates only. The chart and table use your inputs and do not read live meter data or calculate an official DESCO bill.', 'শুধু আনুমানিক হিসাব। চার্ট ও টেবিল আপনার দেওয়া তথ্য ব্যবহার করে; সরাসরি মিটারের তথ্য বা অফিসিয়াল ডেসকো বিল হিসাব করে না।')}
      </p>
    </section>
  )
}
