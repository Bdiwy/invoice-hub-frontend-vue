import { getAccessToken } from '@/lib/auth-token'
import { getPublicApiBaseUrl } from '@/lib/env'

export class ApiError extends Error {
  status: number
  body?: any
  errors?: any

  constructor(message: string, status: number, body?: any , errors?: any) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
    this.errors = errors
  }
}

function joinBase(path: string): string {
  const base = getPublicApiBaseUrl()
  const p = path.startsWith('/') ? path : `/${path}`
  return `${base}${p}`
}

function messageFromBody(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    const o = data as Record<string, unknown>
    const m = o.message ?? o.title ?? o.error
    if (typeof m === 'string' && m.trim()) return m
    if (Array.isArray(o.errors) && o.errors.length) {
      const first = o.errors[0]
      if (typeof first === 'string') return first
    }
  }
  if (typeof data === 'string' && data.trim()) return data
  return fallback
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  const ct = res.headers.get('content-type') ?? ''
  if (ct.includes('application/json')) {
    try {
      return JSON.parse(text) as unknown
    } catch {
      return text
    }
  }
  return text
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!getPublicApiBaseUrl()) {
    throw new ApiError('VITE_API_URL is not set.', 0)
  }

  const headers = new Headers(init.headers)
  if (!headers.has('Accept')) headers.set('Accept', 'application/json')

  const token = getAccessToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  if (init.body !== undefined && init.body !== null && typeof init.body === 'string') {
    if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  }

  let res: Response
  try {
    res = await fetch(joinBase(path), { ...init, headers })
  } catch {
    throw new ApiError('Network request failed.', 0)
  }

  const data = await parseBody(res)

  if (!res.ok) {
    const msg = messageFromBody(data, res.statusText || `HTTP ${res.status}`)
    throw new ApiError(msg, res.status, data)
  }

  return data as T
}
