import { FAQ, type Link } from '../data/faq'
import { HOTLINE, LINKS } from '../data/services'
import type { Bi } from '../i18n'
import { looksSensitive } from './validate'

export interface Answer { text: Bi; links: Link[]; matched: boolean; warning?: boolean }

const FALLBACK: Bi = {
  en: `I do not have verified information about that, so I will not guess. Try asking about meter testing, meter replacement, documents, fees, the application steps or contacting DESCO. For anything else, call the DESCO hotline ${HOTLINE}.`,
  bn: `এ বিষয়ে আমার কাছে যাচাইকৃত তথ্য নেই, তাই অনুমান করছি না। মিটার টেস্টিং, মিটার প্রতিস্থাপন, কাগজপত্র, ফি, আবেদনের ধাপ বা ডেসকোর সাথে যোগাযোগ সম্পর্কে জিজ্ঞাসা করুন। অন্য কিছুর জন্য ডেসকো হটলাইন ${HOTLINE}-এ কল করুন।`,
}
const SENSITIVE: Bi = {
  en: 'Please do not share passwords, OTPs, bank details, NID numbers or other personal numbers here. I did not process that message. Ask your question again without them.',
  bn: 'এখানে পাসওয়ার্ড, ওটিপি, ব্যাংক তথ্য, NID নম্বর বা অন্য ব্যক্তিগত নম্বর দেবেন না। আমি ওই বার্তা প্রক্রিয়া করিনি। এগুলো ছাড়া আবার প্রশ্ন করুন।',
}
const FALLBACK_LINKS: Link[] = [{ label: { en: 'DESCO contact page', bn: 'ডেসকো যোগাযোগ পাতা' }, url: LINKS.contact }]

export function answer(question: string): Answer {
  if (looksSensitive(question)) return { text: SENSITIVE, links: [], matched: false, warning: true }
  const q = question.toLowerCase()
  let best: { score: number; idx: number } = { score: 0, idx: -1 }
  FAQ.forEach((item, idx) => {
    const score = item.keywords.reduce((s, k) => (q.includes(k.toLowerCase()) ? s + k.length : s), 0) * (item.priority ?? 1)
    if (score > best.score) best = { score, idx }
  })
  if (best.idx < 0) return { text: FALLBACK, links: FALLBACK_LINKS, matched: false }
  const item = FAQ[best.idx]
  return { text: item.a, links: item.links ?? [], matched: true }
}
