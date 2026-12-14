import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { LangProvider } from './i18n'
import './index.css'

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode><ErrorBoundary><LangProvider><App /></LangProvider></ErrorBoundary></StrictMode>,
)
