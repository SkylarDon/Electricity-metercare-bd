import { BookOpenCheck, Banknote, Calculator, FileText, Gauge, HelpCircle, LayoutDashboard, LifeBuoy, NotebookPen, RefreshCw, Settings, type LucideIcon } from 'lucide-react'
import type { Bi } from '../i18n'

export type Route = 'dashboard' | 'testing' | 'replacement' | 'calculator' | 'assistant' | 'documents' | 'notes' | 'fees' | 'faq' | 'support' | 'settings' | 'privacy'

export const NAV: { route: Route; icon: LucideIcon; label: Bi }[] = [
  { route: 'dashboard', icon: LayoutDashboard, label: { en: 'Dashboard', bn: 'ড্যাশবোর্ড' } },
  { route: 'testing', icon: Gauge, label: { en: 'Meter Testing', bn: 'মিটার টেস্টিং' } },
  { route: 'replacement', icon: RefreshCw, label: { en: 'Meter Replacement', bn: 'মিটার প্রতিস্থাপন' } },
  { route: 'calculator', icon: Calculator, label: { en: 'Load Calculator', bn: 'বিদ্যুৎ ব্যবহার ক্যালকুলেটর' } },
  { route: 'assistant', icon: BookOpenCheck, label: { en: 'Application Assistant', bn: 'আবেদন সহায়ক' } },
  { route: 'documents', icon: FileText, label: { en: 'Document Generator', bn: 'ডকুমেন্ট জেনারেটর' } },
  { route: 'notes', icon: NotebookPen, label: { en: 'Application Notes', bn: 'আবেদন নোট' } },
  { route: 'fees', icon: Banknote, label: { en: 'Service Fees', bn: 'সেবা ফি' } },
  { route: 'faq', icon: HelpCircle, label: { en: 'FAQ', bn: 'সাধারণ প্রশ্ন' } },
  { route: 'support', icon: LifeBuoy, label: { en: 'Support', bn: 'সহায়তা' } },
  { route: 'settings', icon: Settings, label: { en: 'Settings', bn: 'সেটিংস' } },
]
export const PRIVACY_LABEL: Bi = { en: 'Privacy policy', bn: 'গোপনীয়তা নীতি' }
export const VALID_ROUTES: string[] = [...NAV.map((n) => n.route), 'privacy']
