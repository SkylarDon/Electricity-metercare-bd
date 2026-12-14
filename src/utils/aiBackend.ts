/**
 * Optional future integration with a Claude-powered backend.
 * - Set VITE_AI_PROXY_URL to YOUR OWN server endpoint. Never put an API key in frontend code.
 * - Only the (already sensitive-checked) question text and language are sent.
 * - If the endpoint is missing or fails, the local verified knowledge base is used.
 */
const endpoint = (import.meta.env.VITE_AI_PROXY_URL ?? '').trim()
export const backendEnabled = endpoint.length > 0

export async function askBackend(question: string, lang: 'en' | 'bn'): Promise<string | null> {
  if (!backendEnabled) return null
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), 8000)
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question.slice(0, 300), lang }),
      signal: ctrl.signal,
    })
    if (!res.ok) return null
    const data: unknown = await res.json()
    const text = typeof data === 'object' && data !== null && 'answer' in data ? (data as { answer: unknown }).answer : null
    return typeof text === 'string' && text.length > 0 ? text.slice(0, 1500) : null
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}
