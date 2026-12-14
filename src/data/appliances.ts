import type { Bi } from '../i18n'

export interface AppliancePreset {
  id: string
  label: Bi
  watts: number
  hoursPerDay: number
}

export const APPLIANCE_PRESETS: AppliancePreset[] = [
  { id: 'led', label: { en: 'LED Light', bn: 'এলইডি বাতি' }, watts: 10, hoursPerDay: 6 },
  { id: 'tube-light', label: { en: 'Tube Light', bn: 'টিউব লাইট' }, watts: 40, hoursPerDay: 6 },
  { id: 'ceiling-fan', label: { en: 'Ceiling Fan', bn: 'সিলিং ফ্যান' }, watts: 75, hoursPerDay: 8 },
  { id: 'table-fan', label: { en: 'Table Fan', bn: 'টেবিল ফ্যান' }, watts: 50, hoursPerDay: 6 },
  { id: 'television', label: { en: 'Television', bn: 'টেলিভিশন' }, watts: 100, hoursPerDay: 4 },
  { id: 'refrigerator', label: { en: 'Refrigerator', bn: 'রেফ্রিজারেটর' }, watts: 150, hoursPerDay: 8 },
  { id: 'air-conditioner', label: { en: 'Air Conditioner', bn: 'এয়ার কন্ডিশনার' }, watts: 1200, hoursPerDay: 6 },
  { id: 'water-pump', label: { en: 'Water Pump', bn: 'পানির পাম্প' }, watts: 750, hoursPerDay: 1 },
  { id: 'iron', label: { en: 'Iron', bn: 'ইস্ত্রি' }, watts: 1000, hoursPerDay: 0.5 },
  { id: 'rice-cooker', label: { en: 'Electric Rice Cooker', bn: 'ইলেকট্রিক রাইস কুকার' }, watts: 700, hoursPerDay: 1 },
  { id: 'kettle', label: { en: 'Electric Kettle', bn: 'ইলেকট্রিক কেটলি' }, watts: 1500, hoursPerDay: 0.25 },
  { id: 'laptop', label: { en: 'Laptop', bn: 'ল্যাপটপ' }, watts: 65, hoursPerDay: 6 },
  { id: 'desktop', label: { en: 'Desktop Computer', bn: 'ডেস্কটপ কম্পিউটার' }, watts: 200, hoursPerDay: 6 },
  { id: 'washing-machine', label: { en: 'Washing Machine', bn: 'ওয়াশিং মেশিন' }, watts: 500, hoursPerDay: 1 },
  { id: 'microwave', label: { en: 'Microwave Oven', bn: 'মাইক্রোওয়েভ ওভেন' }, watts: 1000, hoursPerDay: 0.5 },
  { id: 'custom', label: { en: 'Custom Appliance', bn: 'নিজস্ব যন্ত্রপাতি' }, watts: 100, hoursPerDay: 1 },
]
