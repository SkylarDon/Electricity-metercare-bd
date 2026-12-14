import type { Bi } from '../i18n'
import { HOTLINE, LINKS, SERVICES } from './services'

export interface Link { label: Bi; url: string }
export interface FaqItem { id: string; q: Bi; a: Bi; keywords: string[]; priority?: number; links?: Link[] }

const T = SERVICES[0].fees[0]
const R = SERVICES[1].fees[0]
const L = {
  ocsms: { label: { en: 'DESCO OCSMS portal', bn: 'ডেসকো OCSMS পোর্টাল' }, url: LINKS.ocsms },
  charter: { label: { en: 'DESCO Citizen Charter', bn: 'ডেসকো সিটিজেন চার্টার' }, url: LINKS.charter },
  contact: { label: { en: 'DESCO contact page', bn: 'ডেসকো যোগাযোগ পাতা' }, url: LINKS.contact },
  prepaid: { label: { en: 'DESCO Prepaid portal', bn: 'ডেসকো প্রিপেইড পোর্টাল' }, url: LINKS.prepaid },
}

export const FAQ: FaqItem[] = [
  {
    id: 'testing',
    q: { en: 'How do I request meter testing?', bn: 'মিটার টেস্টিংয়ের জন্য কীভাবে আবেদন করব?' },
    a: {
      en: `Meter testing is requested through the official DESCO OCSMS portal.\n1. Open OCSMS and sign in with your registered mobile number and password.\n2. Select the meter testing service.\n3. Enter your account or meter number.\n4. Submit the required document (NID copy) on the official portal.\n5. Follow the official payment instructions and save the application reference.\nPublished fee (Single Phase): BDT ${T.fee}.`,
      bn: `মিটার টেস্টিংয়ের আবেদন অফিসিয়াল ডেসকো OCSMS পোর্টালের মাধ্যমে করতে হয়।\n১. OCSMS খুলে নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।\n২. মিটার টেস্টিং সেবা নির্বাচন করুন।\n৩. অ্যাকাউন্ট বা মিটার নম্বর দিন।\n৪. অফিসিয়াল পোর্টালে প্রয়োজনীয় কাগজ (NID কপি) জমা দিন।\n৫. অফিসিয়াল পেমেন্ট নির্দেশনা অনুসরণ করে আবেদনের রেফারেন্স সংরক্ষণ করুন।\nপ্রকাশিত ফি (সিঙ্গেল ফেজ): BDT ${T.fee}।`,
    },
    keywords: ['meter testing', 'test my meter', 'testing', 'test', 'টেস্ট', 'পরীক্ষা'],
    links: [L.ocsms, L.charter],
  },
  {
    id: 'replacement',
    q: { en: 'How do I request meter replacement?', bn: 'মিটার প্রতিস্থাপনের জন্য কীভাবে আবেদন করব?' },
    a: {
      en: `Meter replacement is requested through the official DESCO OCSMS portal. Sign in, select the meter replacement service, enter your account or meter number, upload the NID copy on the official portal, pay as instructed and save the reference.\nPublished fee (Single Phase): BDT ${R.fee}; published timeline: ${R.days} working days.\nDESCO decides whether a meter needs replacement.`,
      bn: `মিটার প্রতিস্থাপনের আবেদন অফিসিয়াল ডেসকো OCSMS পোর্টালে করতে হয়। সাইন ইন করে মিটার প্রতিস্থাপন সেবা নির্বাচন করুন, অ্যাকাউন্ট বা মিটার নম্বর দিন, অফিসিয়াল পোর্টালে NID কপি আপলোড করুন, নির্দেশনা অনুযায়ী পেমেন্ট করুন এবং রেফারেন্স সংরক্ষণ করুন।\nপ্রকাশিত ফি (সিঙ্গেল ফেজ): BDT ${R.fee}; প্রকাশিত সময়সীমা: ${R.days} কার্যদিবস।\nপ্রতিস্থাপন প্রয়োজন কি না তা ডেসকো সিদ্ধান্ত নেয়।`,
    },
    keywords: ['replacement', 'replace', 'change my meter', 'new meter', 'প্রতিস্থাপন', 'পরিবর্তন', 'বদল'],
    links: [L.ocsms, L.charter],
  },
  {
    id: 'documents',
    q: { en: 'Which documents do I need?', bn: 'কোন কাগজপত্র লাগবে?' },
    a: {
      en: 'For both published single-phase services you need your account number or meter number, and an NID copy. Upload the NID copy only on the official DESCO portal. Never send it to MeterCare BD.',
      bn: 'প্রকাশিত সিঙ্গেল ফেজ উভয় সেবার জন্য অ্যাকাউন্ট নম্বর বা মিটার নম্বর এবং NID কপি লাগে। NID কপি শুধু অফিসিয়াল ডেসকো পোর্টালে আপলোড করুন। মিটারকেয়ার বিডিকে কখনো পাঠাবেন না।',
    },
    keywords: ['document', 'documents', 'nid', 'required', 'need', 'কাগজ', 'ডকুমেন্ট', 'এনআইডি', 'প্রয়োজনীয়', 'লাগবে'],
    priority: 3,
    links: [L.charter],
  },
  {
    id: 'fees',
    q: { en: 'What are the published service fees?', bn: 'প্রকাশিত সেবা ফি কত?' },
    a: {
      en: `Published (Single Phase): Meter Testing BDT ${T.fee}; Meter Replacement BDT ${R.fee}. Three-phase fees: contact DESCO to confirm. Fees may change, so verify on the official portal before paying.`,
      bn: `প্রকাশিত (সিঙ্গেল ফেজ): মিটার টেস্টিং BDT ${T.fee}; মিটার প্রতিস্থাপন BDT ${R.fee}। থ্রি ফেজের ফি: নিশ্চিত হতে ডেসকোর সাথে যোগাযোগ করুন। ফি পরিবর্তন হতে পারে, তাই পেমেন্টের আগে অফিসিয়াল পোর্টালে যাচাই করুন।`,
    },
    keywords: ['fee', 'fees', 'fee for', 'testing fee', 'replacement fee', 'cost', 'price', 'charge', 'how much', 'ফি', 'খরচ', 'টাকা', 'চার্জ', 'কত'],
    priority: 3,
    links: [L.charter],
  },
  {
    id: 'three-phase',
    q: { en: 'What about three-phase meters?', bn: 'থ্রি ফেজ মিটারের ক্ষেত্রে কী হবে?' },
    a: {
      en: 'I do not have a verified fee, timeline or document list for three-phase meters. Please contact DESCO to confirm.',
      bn: 'থ্রি ফেজ মিটারের যাচাইকৃত ফি, সময়সীমা বা কাগজপত্রের তালিকা আমার কাছে নেই। নিশ্চিত হতে ডেসকোর সাথে যোগাযোগ করুন।',
    },
    keywords: ['three phase', 'three-phase', '3 phase', '3-phase', 'থ্রি ফেজ', 'তিন ফেজ', 'থ্রি-ফেজ'],
    priority: 3,
    links: [L.contact],
  },
  {
    id: 'apply',
    q: { en: 'How do I use the official DESCO portal?', bn: 'অফিসিয়াল ডেসকো পোর্টাল কীভাবে ব্যবহার করব?' },
    a: {
      en: 'Open the OCSMS link below and sign in with your registered mobile number and password. Choose the service, enter your details, upload documents there, pay as instructed and save your application reference. MeterCare BD cannot log in or apply for you.',
      bn: 'নিচের OCSMS লিংক খুলে নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে সাইন ইন করুন। সেবা বেছে তথ্য দিন, সেখানেই কাগজ আপলোড করুন, নির্দেশনা অনুযায়ী পেমেন্ট করুন এবং আবেদনের রেফারেন্স সংরক্ষণ করুন। মিটারকেয়ার বিডি আপনার হয়ে লগইন বা আবেদন করতে পারে না।',
    },
    keywords: ['apply', 'application', 'procedure', 'ocsms', 'portal', 'steps', 'login', 'sign in', 'আবেদন', 'কিভাবে', 'কীভাবে', 'ধাপ', 'পোর্টাল', 'লগইন'],
    links: [L.ocsms],
  },
  {
    id: 'letter',
    q: { en: 'How do I prepare an application letter?', bn: 'আবেদনপত্র কীভাবে প্রস্তুত করব?' },
    a: {
      en: 'Use the Application Assistant or Document Generator in this site. They create a letter with blank fields you can edit, then print or save as PDF. The letter is a draft for your own use and is not sent to DESCO.',
      bn: 'এই সাইটের আবেদন সহায়ক বা ডকুমেন্ট জেনারেটর ব্যবহার করুন। এগুলো সম্পাদনাযোগ্য ফাঁকা ঘরসহ চিঠি তৈরি করে, যা প্রিন্ট বা PDF হিসেবে সংরক্ষণ করা যায়। চিঠিটি আপনার নিজের জন্য খসড়া, ডেসকোতে পাঠানো হয় না।',
    },
    keywords: ['letter', 'application letter', 'prepare', 'draft', 'pdf', 'চিঠি', 'আবেদনপত্র', 'খসড়া'],
  },
  {
    id: 'problems',
    q: { en: 'My prepaid meter has a problem. What can I do?', bn: 'আমার প্রিপেইড মিটারে সমস্যা। কী করব?' },
    a: {
      en: `Common issues are a blank display, a meter that does not respond, a suspected fault or a reading that looks wrong. Do not open or tamper with the meter. Note what you see, then either request meter testing through OCSMS or call the DESCO hotline ${HOTLINE}. I cannot diagnose faults.`,
      bn: `সাধারণ সমস্যা: ডিসপ্লে ফাঁকা, মিটার সাড়া দিচ্ছে না, সন্দেহজনক ত্রুটি বা ভুল রিডিং। মিটার খুলবেন না বা নাড়াচাড়া করবেন না। যা দেখছেন তা লিখে রাখুন, তারপর OCSMS-এ মিটার টেস্টিংয়ের আবেদন করুন অথবা ডেসকো হটলাইন ${HOTLINE}-এ কল করুন। আমি ত্রুটি নির্ণয় করতে পারি না।`,
    },
    keywords: ['display', 'not responding', 'fault', 'wrong reading', 'reading', 'problem', 'screen', 'blank', 'issue', 'ডিসপ্লে', 'সমস্যা', 'রিডিং', 'কাজ করছে না', 'ত্রুটি'],
    priority: 2,
    links: [L.ocsms, L.contact],
  },
  {
    id: 'contact',
    q: { en: 'How do I contact DESCO?', bn: 'ডেসকোর সাথে কীভাবে যোগাযোগ করব?' },
    a: {
      en: `Call the DESCO hotline ${HOTLINE} or use the official contact page below.`,
      bn: `ডেসকো হটলাইন ${HOTLINE}-এ কল করুন অথবা নিচের অফিসিয়াল যোগাযোগ পাতা ব্যবহার করুন।`,
    },
    keywords: ['contact', 'hotline', 'phone', '16120', 'call', 'office', 'যোগাযোগ', 'হটলাইন', 'ফোন', 'অফিস'],
    priority: 2,
    links: [L.contact],
  },
  {
    id: 'status',
    q: { en: 'Can you show my application status?', bn: 'আপনি কি আমার আবেদনের অবস্থা দেখাতে পারেন?' },
    a: {
      en: 'No. MeterCare BD has no connection to DESCO systems and cannot see or retrieve application status. Track it through the official DESCO portal with your application reference. The Application Notes page is only a personal reminder list.',
      bn: 'না। মিটারকেয়ার বিডির ডেসকোর সিস্টেমের সাথে কোনো সংযোগ নেই, তাই আবেদনের অবস্থা দেখা বা আনা যায় না। আবেদনের রেফারেন্স দিয়ে অফিসিয়াল ডেসকো পোর্টালে ট্র্যাক করুন। আবেদন নোট পাতাটি শুধু ব্যক্তিগত স্মারক তালিকা।',
    },
    keywords: ['status', 'track', 'tracking', 'progress', 'ট্র্যাক', 'স্ট্যাটাস', 'অবস্থা'],
    priority: 3,
    links: [L.ocsms],
  },
  {
    id: 'timeline',
    q: { en: 'How long does it take? Will it be approved?', bn: 'কত সময় লাগে? অনুমোদন হবে কি?' },
    a: {
      en: `Published timelines (Single Phase): Meter Testing ${T.days} working days; Meter Replacement ${R.days} working days. These are published targets. I cannot guarantee processing time or approval; DESCO decides.`,
      bn: `প্রকাশিত সময়সীমা (সিঙ্গেল ফেজ): মিটার টেস্টিং ${T.days} কার্যদিবস; মিটার প্রতিস্থাপন ${R.days} কার্যদিবস। এগুলো প্রকাশিত লক্ষ্যমাত্রা। প্রক্রিয়াকরণের সময় বা অনুমোদনের নিশ্চয়তা আমি দিতে পারি না; সিদ্ধান্ত ডেসকোর।`,
    },
    keywords: ['how long', 'days', 'time', 'timeline', 'processing', 'approval', 'approved', 'সময়', 'কত দিন', 'দিন', 'অনুমোদন'],
    priority: 3,
    links: [L.charter],
  },
  {
    id: 'privacy',
    q: { en: 'Is it safe to share my password, OTP or NID here?', bn: 'এখানে পাসওয়ার্ড, ওটিপি বা NID দেওয়া কি নিরাপদ?' },
    a: {
      en: 'No. Never share your DESCO password, OTP, bank details or full NID number here. This site does not collect or upload them. Enter them only on the official DESCO portal.',
      bn: 'না। এখানে কখনো আপনার ডেসকো পাসওয়ার্ড, ওটিপি, ব্যাংক তথ্য বা পূর্ণ NID নম্বর দেবেন না। এই সাইট এগুলো সংগ্রহ বা আপলোড করে না। শুধু অফিসিয়াল ডেসকো পোর্টালে দিন।',
    },
    keywords: ['password', 'otp', 'privacy', 'safe', 'secure', 'data', 'পাসওয়ার্ড', 'ওটিপি', 'নিরাপদ', 'গোপনীয়', 'তথ্য'],
    priority: 3,
  },
  {
    id: 'affiliation',
    q: { en: 'Is MeterCare BD an official DESCO site?', bn: 'মিটারকেয়ার বিডি কি ডেসকোর অফিসিয়াল সাইট?' },
    a: {
      en: 'No. MeterCare BD is an independent customer assistance platform and is not affiliated with DESCO. It only helps you understand and prepare. Applications are made on the official DESCO portal.',
      bn: 'না। মিটারকেয়ার বিডি একটি স্বাধীন গ্রাহক সহায়তা প্ল্যাটফর্ম এবং ডেসকোর সাথে এর কোনো সম্পর্ক নেই। এটি শুধু বুঝতে ও প্রস্তুতি নিতে সাহায্য করে। আবেদন অফিসিয়াল ডেসকো পোর্টালে করতে হয়।',
    },
    keywords: ['official', 'affiliated', 'desco website', 'who are you', 'অফিসিয়াল', 'সম্পর্ক', 'কে আপনি'],
  },
  {
    id: 'balance',
    q: { en: 'Can I check my balance or recharge here?', bn: 'এখানে কি ব্যালেন্স দেখা বা রিচার্জ করা যায়?' },
    a: {
      en: 'No. This site has no live connection to DESCO and no payment gateway. Use the official DESCO Prepaid portal for balance and recharge.',
      bn: 'না। এই সাইটের ডেসকোর সাথে সরাসরি সংযোগ নেই এবং কোনো পেমেন্ট গেটওয়ে নেই। ব্যালেন্স ও রিচার্জের জন্য অফিসিয়াল ডেসকো প্রিপেইড পোর্টাল ব্যবহার করুন।',
    },
    keywords: ['balance', 'recharge', 'prepaid portal', 'top up', 'ব্যালেন্স', 'রিচার্জ', 'প্রিপেইড'],
    priority: 3,
    links: [L.prepaid],
  },
  {
    id: 'human',
    q: { en: 'Can I talk to a person?', bn: 'আমি কি কারও সাথে কথা বলতে পারি?' },
    a: {
      en: `For account-specific help, call the DESCO hotline ${HOTLINE} or use the official contact page. MeterCare BD does not have access to your DESCO account.`,
      bn: `অ্যাকাউন্ট-সংক্রান্ত সহায়তার জন্য ডেসকো হটলাইন ${HOTLINE}-এ কল করুন বা অফিসিয়াল যোগাযোগ পাতা ব্যবহার করুন। মিটারকেয়ার বিডির আপনার ডেসকো অ্যাকাউন্টে প্রবেশাধিকার নেই।`,
    },
    keywords: ['human', 'agent', 'person', 'talk to', 'support', 'help desk', 'মানুষ', 'সহায়তা', 'কথা বলতে'],
    priority: 2,
    links: [L.contact],
  },
]
