# MeterCare BD — Smart Energy Service Assistant

Independent customer assistance and application-preparation tool for DESCO prepaid meter users.
**Not affiliated with DESCO.** It never logs in to DESCO, submits applications, scrapes DESCO or takes payments.

Stack: React 18 · TypeScript · Tailwind CSS 3 · Vite 5 · Lucide React.

## Install and run
```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # TypeScript only
npm run build      # tsc --noEmit + vite build -> dist/
npm run preview    # serve dist/ locally
```
Requires Node 18+.

## Structure
```
src/
  components/  Sidebar, Header, AIAssistant, ApplicationWizard, LetterEditor, ServiceCard, FeeChart, DashboardCard, ExtLink, ErrorBoundary
  pages/       Dashboard, ServicePage (testing + replacement), ApplicationAssistant, Documents, Notes, Info (Fees, FAQ, Support, Settings, Privacy)
  data/        services.ts (ALL fees, timelines, steps, links), faq.ts (assistant knowledge base), nav.ts
  hooks/       useRoute.ts (hash routing: #/fees, #/faq/<id>)
  utils/       assistant.ts, validate.ts, letters.ts, aiBackend.ts
  i18n.tsx     Bangla / English
```
Update a fee: edit `src/data/services.ts` only (FAQ answers read the same values).
Three-phase fees are `null` and display "Contact DESCO to confirm" until verified.

## Privacy model
- Letter fields and wizard answers live in React state only (lost on refresh).
- localStorage holds only: language (`mc_lang`) and user-added non-sensitive notes (`mc_notes_v1`). Notes reject long digit runs and password/OTP words.
- The assistant refuses messages that look like NID/phone/card numbers or credentials, and does not process them.

## Optional AI backend (future Claude integration)
The assistant works fully offline from `faq.ts`. To add a model later, build **your own** server endpoint that holds the API key
(e.g. a Cloudflare Pages Function with a secret), then set `VITE_AI_PROXY_URL`. Contract:
`POST { question, lang } -> { answer: string }`. Only unmatched, sensitive-checked questions are sent; replies are labelled "not verified".
Never put an API key in `VITE_*` variables: they are public.

## GitHub
```bash
git init && git add . && git commit -m "MeterCare BD"
git branch -M main
git remote add origin https://github.com/<you>/metercare-bd.git
git push -u origin main
```

## Cloudflare Pages
Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git -> select repo, then:
| Setting | Value |
|---|---|
| Framework preset | Vite (or None) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (leave empty) |
| Environment variable | `NODE_VERSION` = `20` |
| Optional | `VITE_AI_PROXY_URL` (only if you built a backend) |

Routing is hash-based (`/#/fees`), so no `_redirects` file is needed. Cloudflare serves HTTPS automatically.
