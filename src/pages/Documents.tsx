import { useState } from 'react'
import LetterEditor from '../components/LetterEditor'
import { useLang } from '../i18n'
import { LETTER_TITLES, type LetterKind } from '../utils/letters'

const KINDS: LetterKind[] = ['testing', 'replacement', 'complaint', 'checklist']

export default function Documents() {
  const { lang, t } = useLang()
  const [kind, setKind] = useState<LetterKind>('testing')
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold">{t('Document Generator', 'ডকুমেন্ট জেনারেটর')}</h1>
        <p className="text-sm text-slate-600">{t('Create a printable draft. It is not sent to DESCO and nothing is stored.', 'ছাপার উপযোগী খসড়া তৈরি করুন। এটি ডেসকোতে পাঠানো হয় না এবং কিছুই সংরক্ষিত হয় না।')}</p></div>
      <div role="tablist" aria-label={t('Document type', 'ডকুমেন্টের ধরন')} className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`min-h-[40px] rounded-lg border px-4 text-sm font-medium ${kind === k ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white hover:bg-slate-50'}`}>{LETTER_TITLES[k][lang]}</button>
        ))}
      </div>
      <LetterEditor key={kind} kind={kind} />
    </div>
  )
}
