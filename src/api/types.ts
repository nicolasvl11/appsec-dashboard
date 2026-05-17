export interface AuditEvent {
  id: number
  eventTime: string
  actor: string
  action: string
  target: string | null
  meta: Record<string, unknown> | null
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface AuthResponse {
  token: string
  refreshToken: string
  username: string
  role: string
}

export interface UserProfile {
  id: number
  username: string
  role: string
  createdAt: string
}
