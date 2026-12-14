import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'bn'
export interface Bi { en: string; bn: string }
interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (en: string | Bi, bn?: string) => string }

const LangContext = createContext<Ctx | null>(null)

function readLang(): Lang {
  try { return localStorage.getItem('mc_lang') === 'bn' ? 'bn' : 'en' } catch { return 'en' }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang)
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try { localStorage.setItem('mc_lang', l) } catch { /* storage unavailable: ignore */ }
  }, [])
  const t = useCallback(
    (en: string | Bi, bn?: string) => (typeof en === 'string' ? (lang === 'bn' && bn !== undefined ? bn : en) : en[lang]),
    [lang],
  )
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): Ctx {
  const c = useContext(LangContext)
  if (!c) throw new Error('useLang must be used inside LangProvider')
  return c
}
