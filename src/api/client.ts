const BASE = '/api/v1'

function getToken(): string | null {
  return sessionStorage.getItem('access_token')
}

export function saveToken(token: string): void {
  sessionStorage.setItem('access_token', token)
}

export function clearToken(): void {
  sessionStorage.removeItem('access_token')
}

export function isAuthenticated(): boolean {
  return !!getToken()
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...init.headers,
  }
  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  if (res.status === 401) {
    clearToken()
    window.location.reload()
    throw new Error('Unauthorized')
  }
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  get: <T>(path: string) =>
    request<T>(path),
}
