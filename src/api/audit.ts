import { api } from './client'
import type { AuditEvent, AuthResponse, PageResponse, UserProfile } from './types'

export const auth = {
  login: (username: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { username, password }),
  me: () => api.get<UserProfile>('/users/me'),
}

export const auditEvents = {
  list: (page = 0, size = 20, actor?: string, action?: string, target?: string) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) })
    if (actor) params.set('actor', actor)
    if (action) params.set('action', action)
    if (target) params.set('target', target)
    return api.get<PageResponse<AuditEvent>>(`/audit-events/recent?${params}`)
  },
}
