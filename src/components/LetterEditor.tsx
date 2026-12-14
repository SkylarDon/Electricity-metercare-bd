import { useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { useLang, type Lang } from '../i18n'
import { buildLetter, EMPTY_LETTER, LETTER_TITLES, type LetterData, type LetterKind } from '../utils/letters'
import { cleanText, MAX, validateField, type FieldKey } from '../utils/validate'

interface Props { kind: LetterKind; preset?: Partial<LetterData>; showPrint?: boolean }
const FIELDS: { key: FieldKey; en: string; bn: string; multiline?: boolean }[] = [
  { key: 'name', en: 'Applicant name', bn: 'আবেদনকারীর নাম' },
  { key: 'address', en: 'Address', bn: 'ঠিকানা' },
  { key: 'mobile', en: 'Mobile number', bn: 'মোবাইল নম্বর' },
  { key: 'account', en: 'Account number', bn: 'অ্যাকাউন্ট নম্বর' },
  { key: 'meter', en: 'Meter number', bn: 'মিটার নম্বর' },
  { key: 'note', en: 'Additional details (optional)', bn: 'অতিরিক্ত বিবরণ (ঐচ্ছিক)', multiline: true },
]

/** Personal details live only in this component's memory. Nothing is saved or sent. */
export default function LetterEditor({ kind, preset, showPrint = true }: Props) {
  const { lang: uiLang, t } = useLang()
  const [docLang, setDocLang] = useState<Lang>(uiLang)
  const [data, setData] = useState<LetterData>({ ...EMPTY_LETTER, ...preset })
  const errors = (Object.keys(MAX) as FieldKey[]).reduce<Partial<Record<FieldKey, string>>>((acc, k) => {
    const e = validateField(k, data[k], uiLang === 'bn')
    return e ? { ...acc, [k]: e } : acc
  }, {})
  const invalid = Object.keys(errors).length > 0
  const previewData = errors.note ? { ...data, note: '' } : data
  const set = (k: keyof LetterData, v: string, max = 200) => setData((d) => ({ ...d, [k]: cleanText(v, max) }))

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{t('Edit draft', 'খসড়া সম্পাদনা')}</h3>
          <div role="group" aria-label={t('Letter language', 'চিঠির ভাষা')} className="flex overflow-hidden rounded-lg border border-slate-300 text-xs font-semibold">
            {(['en', 'bn'] as const).map((l) => (
              <button key={l} aria-pressed={docLang === l} onClick={() => setDocLang(l)} className={`min-h-[36px] px-3 ${docLang === l ? 'bg-blue-600 text-white' : 'bg-white hover:bg-slate-50'}`}>{l === 'en' ? 'English' : 'বাংলা'}</button>
            ))}
          </div>
        </div>
        <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">{t('Leave fields blank to print blank lines. Do not type your NID number. This draft stays in your browser and is cleared when you refresh.', 'ফাঁকা রাখলে ছাপায় ফাঁকা লাইন থাকবে। NID নম্বর লিখবেন না। এই খসড়া আপনার ব্রাউজারেই থাকে এবং রিফ্রেশ করলে মুছে যায়।')}</p>
        <div>
          <label className="label" htmlFor="le-date">{t('Date', 'তারিখ')}</label>
          <input id="le-date" type="date" className="input" value={data.date} onChange={(e) => set('date', e.target.value, 10)} />
        </div>
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={`le-${f.key}`}>{t(f.en, f.bn)}</label>
            {f.multiline ? (
              <textarea id={`le-${f.key}`} rows={3} className="input" value={data[f.key]} aria-invalid={!!errors[f.key]} onChange={(e) => set(f.key, e.target.value, MAX.note + 20)} />
            ) : (
              <input id={`le-${f.key}`} className="input" value={data[f.key]} aria-invalid={!!errors[f.key]} inputMode={f.key === 'mobile' ? 'tel' : undefined} onChange={(e) => set(f.key, e.target.value, MAX[f.key] + 10)} />
            )}
            {errors[f.key] && <p className="err" role="alert">{errors[f.key]}</p>}
          </div>
        ))}
        <button className="btn-outline" onClick={() => setData({ ...EMPTY_LETTER, ...preset })}><RotateCcw className="h-4 w-4" />{t('Reset fields', 'ঘর পরিষ্কার করুন')}</button>
      </div>

      <div>
        <div id="print-area" className="card min-h-[24rem] p-6 text-sm">
          <h3 className="mb-3 text-base font-bold">{LETTER_TITLES[kind][docLang]}</h3>
          <pre lang={docLang} className="whitespace-pre-wrap font-sans leading-relaxed">{buildLetter(kind, docLang, previewData)}</pre>
        </div>
        {showPrint && (
          <div className="mt-3 space-y-2 print:hidden">
            <button className="btn-primary" disabled={invalid} onClick={() => window.print()}><Printer className="h-4 w-4" />{t('Print or save as PDF', 'প্রিন্ট বা PDF সংরক্ষণ')}</button>
            {invalid && <p className="err">{t('Fix the highlighted fields to print.', 'প্রিন্টের আগে চিহ্নিত ঘরগুলো ঠিক করুন।')}</p>}
            <p className="text-xs text-slate-500">{t('In the print window, choose “Save as PDF” as the destination.', 'প্রিন্ট উইন্ডোতে গন্তব্য হিসেবে “Save as PDF” বেছে নিন।')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
