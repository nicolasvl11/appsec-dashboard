import type { AuditEvent } from './types'

const NOISE_ACTIONS = ['http_request', 'http.request', 'request']

export const isNoise = (e: AuditEvent) =>
  NOISE_ACTIONS.some(n => e.action.toLowerCase() === n)

export const isAuthFailure = (e: AuditEvent) => {
  const a = e.action.toLowerCase()
  return a.includes('fail') || a.includes('denied') || a.includes('lock') || a.includes('invalid')
}

export const isRateLimited = (e: AuditEvent) => {
  const a = e.action.toLowerCase()
  return a.includes('rate') || a.includes('block') || a.includes('throttl')
}

export const isSuspicious = (e: AuditEvent) => isAuthFailure(e) || isRateLimited(e)

export type QuickFilter = 'all' | 'failures' | 'rate_limited' | 'suspicious'

export function applyQuickFilter(events: AuditEvent[], filter: QuickFilter): AuditEvent[] {
  switch (filter) {
    case 'failures': return events.filter(isAuthFailure)
    case 'rate_limited': return events.filter(isRateLimited)
    case 'suspicious': return events.filter(isSuspicious)
    default: return events
  }
}
