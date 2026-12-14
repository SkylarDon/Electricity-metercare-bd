import { APPLIANCE_PRESETS } from '../data/appliances'

export type ApplianceMode = 'wattage' | 'monthly-label'
export type ApplianceError = 'name' | 'watts' | 'quantity' | 'hours' | 'days' | 'monthlyKwh'

export interface EnergyAppliance {
  id: string
  presetId: string
  customName: string
  mode: ApplianceMode
  watts: number
  quantity: number
  hoursPerDay: number
  daysPerMonth: number | null
  monthlyKwh: number
}

export interface EnergyUsage {
  dailyKwh: number
  monthlyKwh: number
  annualKwh: number
}

let nextId = 0

export function createAppliance(presetId: string): EnergyAppliance {
  const preset = APPLIANCE_PRESETS.find((item) => item.id === presetId)
  if (!preset) throw new Error(`Unknown appliance preset: ${presetId}`)
  nextId += 1
  return {
    id: `${preset.id}-${nextId}`,
    presetId,
    customName: '',
    mode: 'wattage',
    watts: preset.watts,
    quantity: 1,
    hoursPerDay: preset.hoursPerDay,
    daysPerMonth: null,
    monthlyKwh: 1,
  }
}

export function createSampleAppliances(): EnergyAppliance[] {
  const led = createAppliance('led')
  const fan = createAppliance('ceiling-fan')
  const television = createAppliance('television')
  const refrigerator = createAppliance('refrigerator')
  return [
    { ...led, quantity: 4, hoursPerDay: 6 },
    { ...fan, quantity: 2, hoursPerDay: 8 },
    { ...television, hoursPerDay: 4 },
    { ...refrigerator, hoursPerDay: 8 },
  ]
}

export function validateAppliance(appliance: EnergyAppliance, defaultDays: number): ApplianceError[] {
  const errors: ApplianceError[] = []
  if (appliance.presetId === 'custom' && !appliance.customName.trim()) errors.push('name')
  if (appliance.customName.length > 60) errors.push('name')
  if (!Number.isFinite(appliance.watts) || appliance.watts <= 0) errors.push('watts')
  if (!Number.isInteger(appliance.quantity) || appliance.quantity < 1) errors.push('quantity')
  if (!Number.isFinite(appliance.hoursPerDay) || appliance.hoursPerDay < 0 || appliance.hoursPerDay > 24) errors.push('hours')
  const days = appliance.daysPerMonth ?? defaultDays
  if (!Number.isInteger(days) || days < 1 || days > 31) errors.push('days')
  if (appliance.mode === 'monthly-label' && (!Number.isFinite(appliance.monthlyKwh) || appliance.monthlyKwh <= 0)) errors.push('monthlyKwh')
  return errors
}

export function calculateApplianceUsage(appliance: EnergyAppliance, days: number): EnergyUsage {
  if (appliance.mode === 'monthly-label') {
    const monthlyKwh = appliance.monthlyKwh * appliance.quantity
    return { dailyKwh: monthlyKwh / days, monthlyKwh, annualKwh: monthlyKwh * 12 }
  }
  const dailyKwh = (appliance.watts * appliance.quantity * appliance.hoursPerDay) / 1000
  const monthlyKwh = dailyKwh * days
  return { dailyKwh, monthlyKwh, annualKwh: monthlyKwh * 12 }
}

export function calculateSavings(
  watts: number,
  quantity: number,
  originalHours: number,
  newHours: number,
  days: number,
  rate: number,
): { originalMonthlyKwh: number; newMonthlyKwh: number; savedMonthlyKwh: number; monthlyBdt: number; annualBdt: number } {
  const originalMonthlyKwh = (watts * quantity * originalHours * days) / 1000
  const newMonthlyKwh = (watts * quantity * newHours * days) / 1000
  const savedMonthlyKwh = originalMonthlyKwh - newMonthlyKwh
  const monthlyBdt = savedMonthlyKwh * rate
  return { originalMonthlyKwh, newMonthlyKwh, savedMonthlyKwh, monthlyBdt, annualBdt: monthlyBdt * 12 }
}

export function sumUsage(usages: EnergyUsage[]): EnergyUsage {
  return usages.reduce(
    (total, usage) => ({
      dailyKwh: total.dailyKwh + usage.dailyKwh,
      monthlyKwh: total.monthlyKwh + usage.monthlyKwh,
      annualKwh: total.annualKwh + usage.annualKwh,
    }),
    { dailyKwh: 0, monthlyKwh: 0, annualKwh: 0 },
  )
}
