import { useCallback, useEffect, useState } from 'react'
import type { Route } from '../data/nav'

function read() {
  const [r = '', p] = window.location.hash.replace(/^#\/?/, '').split('/')
  return { route: r === '' ? 'dashboard' : r, param: p as string | undefined }
}

export function useRoute() {
  const [state, setState] = useState(read)
  useEffect(() => {
    const h = () => setState(read())
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  const navigate = useCallback((r: Route, p?: string) => {
    window.location.hash = p ? `/${r}/${p}` : `/${r}`
  }, [])
  return { ...state, navigate }
}
