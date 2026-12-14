import type { Lang } from '../i18n'

export type LetterKind = 'testing' | 'replacement' | 'complaint' | 'checklist'
export interface LetterData {
  name: string; address: string; mobile: string; account: string; meter: string
  date: string; meterType: string; problem: string; note: string
}
export const EMPTY_LETTER: LetterData = { name: '', address: '', mobile: '', account: '', meter: '', date: '', meterType: '', problem: '', note: '' }

const B = '________________'
const v = (s: string) => s.trim() || B

export const LETTER_TITLES: Record<LetterKind, { en: string; bn: string }> = {
  testing: { en: 'Meter Testing Application Letter', bn: 'মিটার টেস্টিং আবেদনপত্র' },
  replacement: { en: 'Meter Replacement Application Letter', bn: 'মিটার প্রতিস্থাপন আবেদনপত্র' },
  complaint: { en: 'General Complaint Letter', bn: 'সাধারণ অভিযোগপত্র' },
  checklist: { en: 'Service Request Checklist', bn: 'সেবা অনুরোধ চেকলিস্ট' },
}

export function buildLetter(kind: LetterKind, lang: Lang, d: LetterData): string {
  const en = lang === 'en'
  if (kind === 'checklist') {
    return (en
      ? ['SERVICE REQUEST CHECKLIST', `Date: ${v(d.date)}`, '',
        '[ ] Account number or meter number ready', '[ ] NID copy (scan or photo) ready to upload on the official DESCO portal',
        '[ ] Registered mobile number and password for DESCO OCSMS', '[ ] Short description of the problem written down',
        '[ ] Payment method ready (follow official payment instructions)', '[ ] Application reference saved after applying',
        '[ ] Follow-up date noted', '', 'Official portal: https://ocsms.desco.org.bd/login', 'DESCO hotline: 16120',
        '', 'Note: This checklist is a personal aid. It is not an application to DESCO.']
      : ['সেবা অনুরোধ চেকলিস্ট', `তারিখ: ${v(d.date)}`, '',
        '[ ] অ্যাকাউন্ট নম্বর বা মিটার নম্বর প্রস্তুত', '[ ] NID কপি (স্ক্যান বা ছবি) অফিসিয়াল ডেসকো পোর্টালে আপলোডের জন্য প্রস্তুত',
        '[ ] ডেসকো OCSMS-এর নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড', '[ ] সমস্যার সংক্ষিপ্ত বিবরণ লেখা',
        '[ ] পেমেন্টের মাধ্যম প্রস্তুত (অফিসিয়াল নির্দেশনা অনুসরণ করুন)', '[ ] আবেদনের পর রেফারেন্স সংরক্ষণ',
        '[ ] ফলো-আপের তারিখ লিখে রাখা', '', 'অফিসিয়াল পোর্টাল: https://ocsms.desco.org.bd/login', 'ডেসকো হটলাইন: 16120',
        '', 'দ্রষ্টব্য: এই চেকলিস্ট ব্যক্তিগত সহায়ক। এটি ডেসকোতে আবেদন নয়।']
    ).join('\n')
  }
  const details = en
    ? [`Applicant name: ${v(d.name)}`, `Address: ${v(d.address)}`, `Mobile number: ${v(d.mobile)}`, `Account number: ${v(d.account)}`, `Meter number: ${v(d.meter)}`, `Meter type: ${v(d.meterType)}`]
    : [`আবেদনকারীর নাম: ${v(d.name)}`, `ঠিকানা: ${v(d.address)}`, `মোবাইল নম্বর: ${v(d.mobile)}`, `অ্যাকাউন্ট নম্বর: ${v(d.account)}`, `মিটার নম্বর: ${v(d.meter)}`, `মিটারের ধরন: ${v(d.meterType)}`]
  const addr = en
    ? ['To', 'The Concerned Officer (Customer Service)', 'Dhaka Electric Supply Company Limited (DESCO)']
    : ['বরাবর', 'সংশ্লিষ্ট কর্মকর্তা (গ্রাহক সেবা)', 'ঢাকা ইলেকট্রিক সাপ্লাই কোম্পানি লিমিটেড (ডেসকো)']
  const subject = {
    testing: en ? 'Subject: Request for testing of my prepaid electricity meter' : 'বিষয়: আমার প্রিপেইড বিদ্যুৎ মিটার পরীক্ষার জন্য আবেদন',
    replacement: en ? 'Subject: Request for replacement of my prepaid electricity meter' : 'বিষয়: আমার প্রিপেইড বিদ্যুৎ মিটার প্রতিস্থাপনের জন্য আবেদন',
    complaint: en ? 'Subject: Complaint regarding my prepaid electricity meter service' : 'বিষয়: আমার প্রিপেইড বিদ্যুৎ মিটার সেবা সম্পর্কে অভিযোগ',
  }[kind]
  const intro = {
    testing: en ? 'I am a prepaid electricity customer and respectfully request testing of my meter. My details are below.' : 'আমি একজন প্রিপেইড বিদ্যুৎ গ্রাহক এবং বিনীতভাবে আমার মিটার পরীক্ষার অনুরোধ জানাচ্ছি। আমার তথ্য নিচে দেওয়া হলো।',
    replacement: en ? 'I am a prepaid electricity customer and respectfully request that my meter be examined and, if you find it necessary, replaced. My details are below.' : 'আমি একজন প্রিপেইড বিদ্যুৎ গ্রাহক এবং বিনীতভাবে অনুরোধ করছি আমার মিটার পরীক্ষা করা হোক এবং প্রয়োজন মনে করলে প্রতিস্থাপন করা হোক। আমার তথ্য নিচে দেওয়া হলো।',
    complaint: en ? 'I am a prepaid electricity customer and wish to raise the following concern. My details are below.' : 'আমি একজন প্রিপেইড বিদ্যুৎ গ্রাহক এবং নিম্নোক্ত বিষয়ে অভিযোগ জানাতে চাই। আমার তথ্য নিচে দেওয়া হলো।',
  }[kind]
  const closing = kind === 'complaint'
    ? (en ? 'I kindly request your review and guidance.' : 'আপনার পর্যালোচনা ও নির্দেশনা কামনা করছি।')
    : (en ? 'I will submit the required documents and follow the payment instructions through the official DESCO OCSMS portal. Please advise if you need any further information.'
        : 'আমি অফিসিয়াল ডেসকো OCSMS পোর্টালের মাধ্যমে প্রয়োজনীয় কাগজপত্র জমা দেব এবং পেমেন্ট নির্দেশনা অনুসরণ করব। আরও তথ্য প্রয়োজন হলে জানাবেন।')
  return [
    `${en ? 'Date' : 'তারিখ'}: ${v(d.date)}`, '', ...addr, '', subject, '',
    en ? 'Dear Sir/Madam,' : 'জনাব/জনাবা,', '', intro, '', ...details, '',
    `${en ? 'Reason / problem' : 'কারণ / সমস্যা'}: ${v(d.problem)}`,
    ...(d.note.trim() ? [`${en ? 'Additional details' : 'অতিরিক্ত বিবরণ'}: ${d.note.trim()}`] : []),
    '', closing, '', en ? 'Yours faithfully,' : 'বিনীত,', '', `${en ? 'Signature' : 'স্বাক্ষর'}: ${B}`, `${en ? 'Name' : 'নাম'}: ${v(d.name)}`,
  ].join('\n')
}
