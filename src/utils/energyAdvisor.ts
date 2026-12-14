import { APPLIANCE_PRESETS } from '../data/appliances'
import type { Bi } from '../i18n'
import {
  calculateApplianceUsage,
  createSampleAppliances,
  sumUsage,
  type ApplianceMode,
  type EnergyAppliance,
  type EnergyUsage,
} from './energyCalculator'

export interface EnergyAdvisorAppliance {
  id: string
  presetId: string
  name: Bi
  mode: ApplianceMode
  watts: number
  quantity: number
  hoursPerDay: number
  daysPerMonth: number
  dailyKwh: number
  monthlyKwh: number
}

export interface EnergyAdvisorSnapshot {
  appliances: EnergyAdvisorAppliance[]
  rate: number | null
  dailyKwh: number
  monthlyKwh: number
  source: 'sample' | 'calculator'
}

interface AdvisorSourceEntry {
  appliance: EnergyAppliance
  days: number
  usage: EnergyUsage | null
}

export function createEnergyAdvisorSnapshot(
  entries: AdvisorSourceEntry[],
  rate: number | null,
  source: EnergyAdvisorSnapshot['source'] = 'calculator',
): EnergyAdvisorSnapshot {
  const appliances = entries.flatMap(({ appliance, days, usage }) => {
    if (!usage || !Number.isFinite(usage.dailyKwh) || !Number.isFinite(usage.monthlyKwh)) return []
    const customName = appliance.customName.trim()
    const preset = APPLIANCE_PRESETS.find((item) => item.id === appliance.presetId)
    const name = customName ? { en: customName, bn: customName } : preset?.label ?? { en: 'Custom Appliance', bn: 'নিজস্ব যন্ত্রপাতি' }
    return [{
      id: appliance.id,
      presetId: appliance.presetId,
      name,
      mode: appliance.mode,
      watts: appliance.watts,
      quantity: appliance.quantity,
      hoursPerDay: appliance.hoursPerDay,
      daysPerMonth: days,
      dailyKwh: usage.dailyKwh,
      monthlyKwh: usage.monthlyKwh,
    }]
  })
  const totals = sumUsage(appliances.map((appliance) => ({
    dailyKwh: appliance.dailyKwh,
    monthlyKwh: appliance.monthlyKwh,
    annualKwh: appliance.monthlyKwh * 12,
  })))
  return {
    appliances,
    rate: rate !== null && Number.isFinite(rate) && rate > 0 ? rate : null,
    dailyKwh: totals.dailyKwh,
    monthlyKwh: totals.monthlyKwh,
    source,
  }
}

export function createSampleEnergyAdvisorSnapshot(): EnergyAdvisorSnapshot {
  const entries = createSampleAppliances().map((appliance) => ({
    appliance,
    days: 30,
    usage: calculateApplianceUsage(appliance, 30),
  }))
  return createEnergyAdvisorSnapshot(entries, 8, 'sample')
}
