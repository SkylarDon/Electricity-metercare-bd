import type { Bi } from '../i18n'

export const LINKS = {
  prepaid: 'https://prepaid.desco.org.bd/',
  ocsms: 'https://ocsms.desco.org.bd/login',
  charter: 'https://ocsms.desco.org.bd/publicinfo/citizencharter',
  contact: 'https://ocsms.desco.org.bd/publicinfo/contactus',
} as const
export const HOTLINE = '16120'

export const DISCLAIMER: Bi = {
  en: 'MeterCare BD is an independent customer assistance platform and is not affiliated with DESCO.',
  bn: 'মিটারকেয়ার বিডি একটি স্বাধীন গ্রাহক সহায়তা প্ল্যাটফর্ম এবং ডেসকোর সাথে এর কোনো সম্পর্ক নেই।',
}
export const FEE_NOTICE: Bi = {
  en: 'Published DESCO Citizen Charter information. Fees and timelines may change. Please verify current details through the official DESCO portal before payment.',
  bn: 'ডেসকো সিটিজেন চার্টারে প্রকাশিত তথ্য। ফি ও সময়সীমা পরিবর্তন হতে পারে। পেমেন্টের আগে অফিসিয়াল ডেসকো পোর্টালে বর্তমান তথ্য যাচাই করুন।',
}
export const NOT_SUBMIT: Bi = {
  en: 'This tool only prepares checklists and documents. It does not submit anything to DESCO. Apply only through the official DESCO OCSMS portal.',
  bn: 'এই টুল শুধু চেকলিস্ট ও ডকুমেন্ট প্রস্তুত করে। এটি ডেসকোতে কিছুই জমা দেয় না। আবেদন করতে অফিসিয়াল ডেসকো OCSMS পোর্টাল ব্যবহার করুন।',
}

export type ServiceId = 'testing' | 'replacement'
export interface FeeRow { phase: 'single' | 'three'; fee: number | null; days: number | null }
export interface Service {
  id: ServiceId
  name: Bi
  summary: Bi
  fees: FeeRow[]
  required: Bi[]
  documents: Bi[]
  steps: Bi[]
  caution: Bi
}

export const SERVICES: Service[] = [
  {
    id: 'testing',
    name: { en: 'Meter Testing', bn: 'মিটার টেস্টিং' },
    summary: { en: 'Customer-requested meter testing', bn: 'গ্রাহকের অনুরোধে মিটার পরীক্ষা' },
    fees: [
      { phase: 'single', fee: 240, days: 0 },
      { phase: 'three', fee: null, days: null },
    ],
    required: [{ en: 'Account number or meter number', bn: 'অ্যাকাউন্ট নম্বর বা মিটার নম্বর' }],
    documents: [{ en: 'NID copy', bn: 'জাতীয় পরিচয়পত্রের (NID) কপি' }],
    steps: [
      { en: 'Open the official DESCO OCSMS portal.', bn: 'অফিসিয়াল ডেসকো OCSMS পোর্টাল খুলুন।' },
      { en: 'Sign in using the registered mobile number and password.', bn: 'নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।' },
      { en: 'Select the appropriate meter testing service.', bn: 'উপযুক্ত মিটার টেস্টিং সেবা নির্বাচন করুন।' },
      { en: 'Provide the required account or meter information.', bn: 'প্রয়োজনীয় অ্যাকাউন্ট বা মিটার তথ্য দিন।' },
      { en: 'Submit the required documents through the official portal.', bn: 'অফিসিয়াল পোর্টালের মাধ্যমে প্রয়োজনীয় কাগজপত্র জমা দিন।' },
      { en: 'Follow the official payment instructions.', bn: 'অফিসিয়াল পেমেন্ট নির্দেশনা অনুসরণ করুন।' },
      { en: 'Save the application reference and track the application through DESCO.', bn: 'আবেদনের রেফারেন্স সংরক্ষণ করুন এবং ডেসকোর মাধ্যমে আবেদন ট্র্যাক করুন।' },
    ],
    caution: {
      en: 'MeterCare BD cannot guarantee approval or processing time. DESCO makes the final decision.',
      bn: 'মিটারকেয়ার বিডি অনুমোদন বা প্রক্রিয়াকরণের সময়ের নিশ্চয়তা দিতে পারে না। চূড়ান্ত সিদ্ধান্ত ডেসকোর।',
    },
  },
  {
    id: 'replacement',
    name: { en: 'Meter Replacement', bn: 'মিটার প্রতিস্থাপন' },
    summary: { en: 'Customer-requested meter replacement', bn: 'গ্রাহকের অনুরোধে মিটার প্রতিস্থাপন' },
    fees: [
      { phase: 'single', fee: 180, days: 2 },
      { phase: 'three', fee: null, days: null },
    ],
    required: [{ en: 'Account number or meter number', bn: 'অ্যাকাউন্ট নম্বর বা মিটার নম্বর' }],
    documents: [{ en: 'NID copy', bn: 'জাতীয় পরিচয়পত্রের (NID) কপি' }],
    steps: [
      { en: 'Visit the official OCSMS portal.', bn: 'অফিসিয়াল OCSMS পোর্টালে যান।' },
      { en: 'Sign in using the registered mobile number and password.', bn: 'নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।' },
      { en: 'Select the appropriate meter replacement service.', bn: 'উপযুক্ত মিটার প্রতিস্থাপন সেবা নির্বাচন করুন।' },
      { en: 'Enter the required account or meter information.', bn: 'প্রয়োজনীয় অ্যাকাউন্ট বা মিটার তথ্য দিন।' },
      { en: 'Upload the required document directly to the official DESCO portal.', bn: 'প্রয়োজনীয় কাগজ সরাসরি অফিসিয়াল ডেসকো পোর্টালে আপলোড করুন।' },
      { en: 'Follow the official payment instructions.', bn: 'অফিসিয়াল পেমেন্ট নির্দেশনা অনুসরণ করুন।' },
      { en: 'Save the application reference for future follow-up.', bn: 'ভবিষ্যৎ ফলো-আপের জন্য আবেদনের রেফারেন্স সংরক্ষণ করুন।' },
    ],
    caution: {
      en: 'DESCO decides whether a meter needs replacement. Applying does not guarantee a replacement.',
      bn: 'মিটার প্রতিস্থাপন প্রয়োজন কি না তা ডেসকো সিদ্ধান্ত নেয়। আবেদন করলেই প্রতিস্থাপনের নিশ্চয়তা নেই।',
    },
  },
]

export const getService = (id: ServiceId): Service => SERVICES.find((s) => s.id === id) ?? SERVICES[0]

export const NOTICES: { id: string; title: Bi; body: Bi }[] = [
  { id: 'indep', title: { en: 'Independent platform', bn: 'স্বাধীন প্ল্যাটফর্ম' }, body: DISCLAIMER },
  { id: 'fees', title: { en: 'Verify fees before paying', bn: 'পেমেন্টের আগে ফি যাচাই করুন' }, body: FEE_NOTICE },
  {
    id: 'safe',
    title: { en: 'Never share credentials', bn: 'গোপন তথ্য শেয়ার করবেন না' },
    body: {
      en: 'Never share your DESCO password, OTP, bank details or full NID number with this site or anyone online.',
      bn: 'আপনার ডেসকো পাসওয়ার্ড, ওটিপি, ব্যাংক তথ্য বা পূর্ণ NID নম্বর এই সাইটে বা অনলাইনে কারও সাথে শেয়ার করবেন না।',
    },
  },
]

export function formatFee(row: FeeRow, t: (b: Bi) => string): { fee: string; time: string } {
  const unknown: Bi = { en: 'Contact DESCO to confirm', bn: 'নিশ্চিত হতে ডেসকোর সাথে যোগাযোগ করুন' }
  if (row.fee === null || row.days === null) return { fee: t(unknown), time: t(unknown) }
  return {
    fee: `BDT ${row.fee}`,
    time: t({ en: `${row.days} working days`, bn: `${row.days} কার্যদিবস` }),
  }
}
export const PHASE_LABEL: Record<'single' | 'three', Bi> = {
  single: { en: 'Single Phase', bn: 'সিঙ্গেল ফেজ' },
  three: { en: 'Three Phase', bn: 'থ্রি ফেজ' },
}
