import { Lightbulb, Sparkles } from 'lucide-react'
import DashboardCard from './DashboardCard'
import { useLang } from '../i18n'
import type { EnergyAdvisorAppliance, EnergyAdvisorSnapshot } from '../utils/energyAdvisor'

interface Props {
  snapshot: EnergyAdvisorSnapshot
  onOpenCalculator: () => void
}

function formatNumber(value: number, lang: 'en' | 'bn'): string {
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

function applianceName(appliance: EnergyAdvisorAppliance, lang: 'en' | 'bn'): string {
  return appliance.name[lang]
}

export default function EnergyAdvisor({ snapshot, onOpenCalculator }: Props) {
  const { lang, t } = useLang()
  const items = snapshot.appliances
  const ranked = [...items].sort((left, right) => right.monthlyKwh - left.monthlyKwh)
  const highestUsage = ranked[0]?.monthlyKwh ?? 0
  const highestConsumers = highestUsage > 0
    ? ranked.filter((appliance) => Math.abs(appliance.monthlyKwh - highestUsage) < 0.000001)
    : []
  const scheduleTarget = ranked.find((appliance) => appliance.mode === 'wattage' && appliance.hoursPerDay > 1)
  const suggestedMonthlyUnits = scheduleTarget
    ? (scheduleTarget.watts * scheduleTarget.quantity * Math.min(1, scheduleTarget.hoursPerDay) * scheduleTarget.daysPerMonth) / 1000
    : null
  const suggestedMonthlyCost = suggestedMonthlyUnits !== null && snapshot.rate !== null
    ? suggestedMonthlyUnits * snapshot.rate
    : null
  const hasRefrigerator = items.some((appliance) => appliance.presetId === 'refrigerator')
  const hasAirConditioner = items.some((appliance) => appliance.presetId === 'air-conditioner')
  const costText = (monthlyKwh: number) => snapshot.rate === null
    ? t('Set a positive rate to estimate cost.', 'খরচের হিসাবের জন্য ধনাত্মক হার দিন।')
    : `BDT ${formatNumber(monthlyKwh * snapshot.rate, lang)}`

  return (
    <DashboardCard title={t('Energy Advisor', 'বিদ্যুৎ পরামর্শক')} icon={Sparkles} className="dashboard-panel dashboard-energy-advisor">
      <div className="energy-advisor-intro">
        <p>{t('Local rules-based insights from your calculator inputs. No meter readings or DESCO account data are accessed.', 'আপনার ক্যালকুলেটরের তথ্যের ভিত্তিতে স্থানীয় নিয়মভিত্তিক পরামর্শ। কোনো মিটার রিডিং বা ডেসকো অ্যাকাউন্টের তথ্য নেওয়া হয় না।')}</p>
        <span className="energy-advisor-source">
          {snapshot.source === 'sample'
            ? t('Illustrative sample inputs', 'উদাহরণমূলক নমুনা তথ্য')
            : t('Based on calculator inputs', 'ক্যালকুলেটরের তথ্যের ভিত্তিতে')}
        </span>
      </div>

      <div className="energy-advisor-summary" aria-label={t('Energy use summary', 'বিদ্যুৎ ব্যবহারের সারাংশ')}>
        <div>
          <span>{t('Daily consumption', 'দৈনিক ব্যবহার')}</span>
          <strong>{formatNumber(snapshot.dailyKwh, lang)} kWh</strong>
        </div>
        <div>
          <span>{t('Monthly consumption', 'মাসিক ব্যবহার')}</span>
          <strong>{formatNumber(snapshot.monthlyKwh, lang)} kWh</strong>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="energy-advisor-empty">
          <p>{t('There are no valid appliance inputs to analyze yet.', 'বিশ্লেষণের জন্য এখনো কোনো সঠিক যন্ত্রপাতির তথ্য নেই।')}</p>
          <button type="button" className="btn-primary mt-3" onClick={onOpenCalculator}>{t('Open calculator', 'ক্যালকুলেটর খুলুন')}</button>
        </div>
      ) : (
        <>
          <section className="energy-advisor-highest" aria-labelledby="energy-advisor-highest-heading">
            <p id="energy-advisor-highest-heading" className="energy-advisor-label">{t('Highest monthly consumption', 'সর্বোচ্চ মাসিক ব্যবহার')}</p>
            {highestConsumers.length > 0 ? (
              <>
                <strong>{highestConsumers.map((appliance) => applianceName(appliance, lang)).join(', ')}</strong>
                <span>{formatNumber(highestUsage, lang)} kWh · {costText(highestUsage)}</span>
              </>
            ) : (
              <span>{t('No positive consumption is calculated from the current daily hours.', 'বর্তমান দৈনিক ব্যবহারের সময় থেকে কোনো ধনাত্মক বিদ্যুৎ ব্যবহার হিসাব হয়নি।')}</span>
            )}
          </section>

          <section className="mt-5" aria-labelledby="energy-advisor-cost-heading">
            <h3 id="energy-advisor-cost-heading" className="text-sm font-bold text-navy-900">{t('Appliance-wise cost explanation', 'যন্ত্র অনুযায়ী খরচের ব্যাখ্যা')}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {snapshot.rate === null
                ? t('Estimated cost = monthly units × your electricity rate. Enter a valid rate in the calculator to see cost estimates.', 'আনুমানিক খরচ = মাসিক ইউনিট × আপনার বিদ্যুৎ হার। খরচ দেখতে ক্যালকুলেটরে সঠিক হার দিন।')
                : t(`Estimated cost = monthly kWh × your entered rate (BDT ${formatNumber(snapshot.rate, lang)}/kWh).`, `আনুমানিক খরচ = মাসিক kWh × আপনার দেওয়া হার (BDT ${formatNumber(snapshot.rate, lang)}/kWh)।`)}
            </p>
            <div className="energy-advisor-table-wrap mt-3">
              <table className="energy-advisor-table">
                <caption className="sr-only">{t('Appliance monthly energy and estimated cost explanation', 'যন্ত্রের মাসিক বিদ্যুৎ ও আনুমানিক খরচের ব্যাখ্যা')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t('Appliance', 'যন্ত্রপাতি')}</th>
                    <th scope="col">{t('Monthly units', 'মাসিক ইউনিট')}</th>
                    <th scope="col">{t('Estimated cost', 'আনুমানিক খরচ')}</th>
                    <th scope="col">{t('Share of usage', 'ব্যবহারের অংশ')}</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((appliance) => (
                    <tr key={appliance.id}>
                      <th scope="row">{applianceName(appliance, lang)}</th>
                      <td>{formatNumber(appliance.monthlyKwh, lang)} kWh</td>
                      <td>{costText(appliance.monthlyKwh)}</td>
                      <td>{snapshot.monthlyKwh > 0 ? `${formatNumber((appliance.monthlyKwh / snapshot.monthlyKwh) * 100, lang)}%` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-5" aria-labelledby="energy-advisor-suggestions-heading">
            <h3 id="energy-advisor-suggestions-heading" className="text-sm font-bold text-navy-900">{t('Possible energy-saving suggestions', 'সম্ভাব্য বিদ্যুৎ সাশ্রয়ের পরামর্শ')}</h3>
            <ul className="energy-advisor-suggestions mt-3">
              {scheduleTarget && suggestedMonthlyUnits !== null && (
                <li>
                  <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t(
                      `Review ${applianceName(scheduleTarget, lang)}’s schedule. If daily use were reduced by up to 1 hour, the calculator formula estimates about ${formatNumber(suggestedMonthlyUnits, lang)} kWh less per month${suggestedMonthlyCost === null ? '' : ` (about BDT ${formatNumber(suggestedMonthlyCost, lang)} at your entered rate)`}. This is a scenario, not a guaranteed saving.`,
                      `${applianceName(scheduleTarget, lang)}-এর ব্যবহারের সময় পর্যালোচনা করুন। প্রতিদিন সর্বোচ্চ ১ ঘণ্টা ব্যবহার কমালে ক্যালকুলেটরের সূত্রে মাসে প্রায় ${formatNumber(suggestedMonthlyUnits, lang)} kWh কম হতে পারে${suggestedMonthlyCost === null ? '' : ` (আপনার দেওয়া হারে প্রায় BDT ${formatNumber(suggestedMonthlyCost, lang)})`}। এটি একটি সম্ভাব্য হিসাব, নিশ্চিত সাশ্রয় নয়।`,
                    )}
                  </span>
                </li>
              )}
              {hasRefrigerator && (
                <li>
                  <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('For the refrigerator, use its monthly kWh energy label when available; check the door seal and avoid keeping the door open longer than needed.', 'রেফ্রিজারেটরের kWh/মাস এনার্জি লেবেল থাকলে সেটি ব্যবহার করুন; দরজার সিল পরীক্ষা করুন এবং প্রয়োজনের বেশি দরজা খোলা রাখবেন না।')}</span>
                </li>
              )}
              {hasAirConditioner && (
                <li>
                  <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('For air conditioning, follow the manufacturer’s recommended settings and keep filters clean; actual consumption varies by room and appliance.', 'এয়ার কন্ডিশনারের ক্ষেত্রে প্রস্তুতকারকের প্রস্তাবিত সেটিং অনুসরণ করুন এবং ফিল্টার পরিষ্কার রাখুন; কক্ষ ও যন্ত্রভেদে প্রকৃত ব্যবহার বদলায়।')}</span>
                </li>
              )}
              <li>
                <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('Switch off lights and appliances when they are not needed, and compare the estimate with actual nameplate or energy-label values.', 'প্রয়োজন না হলে বাতি ও যন্ত্র বন্ধ রাখুন এবং নেমপ্লেট বা এনার্জি লেবেলের প্রকৃত মানের সঙ্গে আনুমানিক হিসাব মিলিয়ে দেখুন।')}</span>
              </li>
            </ul>
          </section>
        </>
      )}

      <div className="energy-advisor-footer">
        <p>{t('These are estimates based only on the entered appliance data and user-provided rate. Real bills may include tariff slabs, demand charges, VAT and other fees. No live DESCO data is available.', 'এই অনুমান শুধু দেওয়া যন্ত্রপাতির তথ্য ও ব্যবহারকারীর নির্ধারিত হারের ভিত্তিতে। প্রকৃত বিলে ট্যারিফ স্ল্যাব, ডিমান্ড চার্জ, ভ্যাট ও অন্যান্য ফি থাকতে পারে। সরাসরি ডেসকো তথ্য পাওয়া হয় না।')}</p>
        <button type="button" className="btn-outline mt-3" onClick={onOpenCalculator}>{t('Update calculator inputs', 'ক্যালকুলেটরের তথ্য হালনাগাদ করুন')}</button>
      </div>
    </DashboardCard>
  )
}
