import { useSyncExternalStore } from 'react'

export type Route = '/' | '/ltc' | '/carer' | '/barthel' | '/disability' | '/resources' | '/about' | '/cost' | '/process' | '/services' | '/apply' | '/summary' | '/saved' | '/levels' | '/facility'
const ROUTES: Route[] = ['/', '/ltc', '/carer', '/barthel', '/disability', '/resources', '/about', '/cost', '/process', '/services', '/apply', '/summary', '/saved', '/levels', '/facility']

function read(): Route {
  const h = window.location.hash.replace(/^#/, '') || '/'
  return (ROUTES as string[]).includes(h) ? (h as Route) : '/'
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, read, () => '/')
}

export function go(route: Route) {
  if (read() !== route) window.location.hash = route
  window.scrollTo({ top: 0 })
}
