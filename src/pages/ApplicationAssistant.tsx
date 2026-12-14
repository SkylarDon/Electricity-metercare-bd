import ApplicationWizard from '../components/ApplicationWizard'
import { useLang } from '../i18n'

export default function ApplicationAssistant({ onProgress }: { onProgress: (n: number) => void }) {
  const { t } = useLang()
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">{t('Application Assistant', 'আবেদন সহায়ক')}</h1>
        <p className="text-sm text-slate-600">{t('Answer three questions to get a checklist and a draft letter.', 'তিনটি প্রশ্নের উত্তর দিয়ে চেকলিস্ট ও খসড়া চিঠি পান।')}</p></div>
      <ApplicationWizard onProgress={onProgress} />
    </div>
  )
}
