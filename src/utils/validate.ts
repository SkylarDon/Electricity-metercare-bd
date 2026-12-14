export type FieldKey = 'name' | 'address' | 'mobile' | 'account' | 'meter' | 'note'

export const MAX: Record<FieldKey, number> = { name: 80, address: 160, mobile: 16, account: 20, meter: 20, note: 300 }

/** Remove control characters and enforce a length limit. */
export function cleanText(s: string, max: number): string {
  return s.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max)
}

/** True if text contains a long digit run that could be an NID, card or phone number. */
export function hasLongDigits(s: string, min = 10): boolean {
  return new RegExp(`\\d{${min},}`).test(s.replace(/[\s-]/g, ''))
}

export function validateField(key: FieldKey, value: string, bn: boolean): string | null {
  const m = (en: string, b: string) => (bn ? b : en)
  if (value.length > MAX[key]) return m(`Maximum ${MAX[key]} characters.`, `সর্বোচ্চ ${MAX[key]} অক্ষর।`)
  if ((key === 'account' || key === 'meter') && !/^[A-Za-z0-9-]*$/.test(value))
    return m('Use only letters, numbers and hyphens.', 'শুধু অক্ষর, সংখ্যা ও হাইফেন ব্যবহার করুন।')
  if (key === 'mobile' && !/^[+0-9 -]*$/.test(value)) return m('Use only digits, spaces, + and -.', 'শুধু সংখ্যা, স্পেস, + ও - ব্যবহার করুন।')
  if (key === 'note' && hasLongDigits(value))
    return m('Remove long numbers. Never write an NID number here.', 'দীর্ঘ সংখ্যা সরান। এখানে কখনো NID নম্বর লিখবেন না।')
  return null
}

const CREDENTIAL = /(password|passcode|otp|pin|পাসওয়ার্ড|ওটিপি|পিন)/i
/** Detects personal data in a chat message so it is never processed. */
export function looksSensitive(s: string): boolean {
  if (hasLongDigits(s, 9)) return true
  if (CREDENTIAL.test(s) && (/\d{4,}/.test(s) || /(\bis\b|:|=|হলো|হল|হচ্ছে)/i.test(s))) return true
  return false
}
