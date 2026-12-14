import { useState } from 'react'
import { useLang } from '../i18n'

interface Props {
  applianceName: string
  originalHours: number
  newHours: number
  originalMonthlyKwh: number
  newMonthlyKwh: number
  rate: number
}

function numberText(value: number, lang: 'en' | 'bn'): string {
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

export default function Savings3DChart({
  applianceName,
  originalHours,
  newHours,
  originalMonthlyKwh,
  newMonthlyKwh,
  rate,
}: Props) {
  const { lang, t } = useLang()
  const [metric, setMetric] = useState<'units' | 'cost'>('units')
  const [rotation, setRotation] = useState(0)
  const [paused, setPaused] = useState(false)

  const rows = [
    { id: 'original', label: t('Original schedule', 'আগের ব্যবহারের সময়'), hours: originalHours, units: originalMonthlyKwh },
    { id: 'new', label: t('New schedule', 'নতুন ব্যবহারের সময়'), hours: newHours, units: newMonthlyKwh },
  ].map((row) => ({ ...row, value: metric === 'units' ? row.units : row.units * rate }))
  const max = Math.max(...rows.map((row) => row.value), 0)
  const unitLabel = metric === 'units' ? 'kWh' : 'BDT'
  const valueText = (value: number) => metric === 'units'
    ? `${numberText(value, lang)} kWh`
    : `BDT ${numberText(value, lang)}`

  return (
    <section className="energy-savings-chart" aria-labelledby="energy-savings-chart-heading">
      <div className="energy-section-heading">
        <div>
          <p className="energy-kicker">{t('3D comparison', '3D তুলনা')}</p>
          <h3 id="energy-savings-chart-heading" className="text-base font-bold text-navy-900">
            {t('Monthly usage comparison', 'মাসিক ব্যবহারের তুলনা')}
          </h3>
        </div>
        <div className="energy-chart-control-group" role="group" aria-label={t('Comparison chart display', 'তুলনা চার্ট প্রদর্শন')}>
          <button type="button" className={`energy-segment ${metric === 'units' ? 'is-active' : ''}`} aria-pressed={metric === 'units'} onClick={() => setMetric('units')}>
            {t('Energy units', 'বিদ্যুৎ ইউনিট')}
          </button>
          <button type="button" className={`energy-segment ${metric === 'cost' ? 'is-active' : ''}`} aria-pressed={metric === 'cost'} onClick={() => setMetric('cost')}>
            {t('Estimated cost', 'আনুমানিক খরচ')}
          </button>
        </div>
      </div>

      <div className="energy-chart-toolbar">
        <p className="text-xs text-slate-600">
          {t('Appliance', 'যন্ত্রপাতি')}: <strong className="text-slate-800">{applianceName}</strong>
        </p>
        <button type="button" className="energy-secondary-button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? t('Resume motion', 'গতি চালু করুন') : t('Pause motion', 'গতি থামান')}
        </button>
      </div>

      <div className="energy-rotation-control">
        <label htmlFor="savings-chart-rotation" className="text-xs font-medium text-slate-600">{t('Rotate comparison', 'তুলনা চার্ট ঘোরান')}</label>
        <input id="savings-chart-rotation" type="range" min="-22" max="22" step="1" value={rotation} onChange={(event) => setRotation(Number(event.target.value))} aria-valuetext={`${rotation}°`} />
        <span className="w-10 text-right text-xs tabular-nums text-slate-500">{rotation}°</span>
      </div>

      <div className="energy-chart-scroll" role="region" aria-label={t('Scrollable 3D monthly usage comparison chart', 'স্ক্রলযোগ্য 3D মাসিক ব্যবহার তুলনা চার্ট')} tabIndex={0}>
        <div
          className={`energy-chart-stage ${paused ? 'is-paused' : ''}`}
          style={{ transform: `perspective(1100px) rotateX(10deg) rotateY(${rotation}deg)` }}
        >
          <div className="energy-chart-grid-plane">
            <div className="energy-chart-columns energy-savings-chart-columns">
              {rows.map((row) => {
                const height = max === 0 ? 0 : Math.max(4, (row.value / max) * 100)
                const cost = row.units * rate
                const description = `${row.label}. ${row.hours} ${t('hours per day', 'ঘণ্টা প্রতিদিন')}. ${numberText(row.units, lang)} kWh/month, BDT ${numberText(cost, lang)} estimated monthly cost.`
                return (
                  <div className={`energy-chart-column energy-savings-chart-column savings-column-${row.id}`} key={row.id} role="img" aria-label={description} title={description} tabIndex={0}>
                    <div className="energy-chart-bar-well">
                      <div className={`energy-chart-bar energy-chart-bar-${row.id}`} style={{ height: `${height}%` }}>
                        <span className="energy-chart-bar-front" />
                        <span className="energy-chart-bar-side" />
                        <span className="energy-chart-bar-top" />
                      </div>
                    </div>
                    <span className="energy-chart-value">{valueText(row.value)}</span>
                    <span className="energy-chart-name">{row.label}</span>
                    <span className="energy-chart-tooltip" role="tooltip">
                      <strong>{row.label}</strong>
                      <span>{row.hours} {t('hours per day', 'ঘণ্টা প্রতিদিন')}</span>
                      <span>{numberText(row.units, lang)} kWh/month</span>
                      <span>BDT {numberText(cost, lang)} {t('estimated monthly cost', 'আনুমানিক মাসিক খরচ')}</span>
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="energy-chart-axis-label">{t('Monthly', 'মাসিক')} · {unitLabel}</div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <h4 className="mb-2 text-sm font-semibold text-navy-900">{t('Comparison data', 'তুলনার তথ্য')}</h4>
        <div className="energy-table-scroll">
          <table className="energy-data-table">
            <caption className="sr-only">{t('Original and new schedule monthly usage comparison', 'আগের ও নতুন সময়সূচির মাসিক ব্যবহারের তুলনা')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('Schedule', 'সময়সূচি')}</th>
                <th scope="col">{t('Hours/day', 'ঘণ্টা/দিন')}</th>
                <th scope="col">{t('Monthly units', 'মাসিক ইউনিট')}</th>
                <th scope="col">{t('Estimated monthly cost', 'আনুমানিক মাসিক খরচ')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.label}</th>
                  <td>{numberText(row.hours, lang)}</td>
                  <td>{numberText(row.units, lang)} kWh</td>
                  <td>BDT {numberText(row.units * rate, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        {t('Illustrative estimates only. Actual savings are not guaranteed and may vary with appliance performance, usage, tariff slabs, taxes and other bill charges.', 'হিসাবটি উদাহরণমাত্র। প্রকৃত সাশ্রয় নিশ্চিত নয়; যন্ত্রের কার্যক্ষমতা, ব্যবহার, ট্যারিফ স্ল্যাব, কর ও অন্যান্য বিল চার্জের কারণে ফল ভিন্ন হতে পারে।')}
      </p>
    </section>
  )
}
