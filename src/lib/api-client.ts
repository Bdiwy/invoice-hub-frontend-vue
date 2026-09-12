import { clearTokens, getAccessToken } from '@/lib/auth-token'
import { getPublicApiBaseUrl } from '@/lib/env'
import { hideSpinners, showSpinner } from '@/services/LoadingSpinnerService'
import {
  showFlash,
  typeFromStatus,
} from '@/services/flashMessagesService'
import { tryRefreshToken } from './api/auth'
import { API_ROUTES } from './api/routes'
import router, { getLastVisited } from '@/router'

export type ValidationErrors = Record<string, string[]>

export interface ApiResultError {

    message?: string

    errors?: Record<string,string[]>

}
export class ApiError extends Error implements ApiResultError{

  constructor(
    message: string,
    public status: number,
    public body?: unknown,
    public errors?: ValidationErrors,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function joinBase(path: string): string {
  const base = getPublicApiBaseUrl()
  const p = path.startsWith('/') ? path : `/${path}`
  return `${base}${p}`
}

function messageFromBody(data: unknown): string {
  if (data && typeof data === 'object') {
    const o = data as Record<string, unknown>
    const m = o.message ?? o.title ?? o.error
    if (typeof m === 'string' && m.trim() && m.toLowerCase() !='ok') return m
    const errs = o.errors
    if (errs && typeof errs === 'object') {
      const first = Object.values(errs)[0]

      if (Array.isArray(first) && first.length) {
        return String(first[0])
      }
    }
  }

  if (typeof data === 'string' && data.trim()) return data
  return ""
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()

  if (!text)
    return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function buildHeaders(init: RequestInit): Headers {
  const headers = new Headers(init.headers)

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  const token = getAccessToken()

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (
    init.body !== undefined &&
    init.body !== null &&
    typeof init.body === 'string' &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  return headers
}

async function sendRequest(
  path: string,
  init: RequestInit,
  headers: Headers,
): Promise<Response> {
  try {
    return await fetch(joinBase(path), {
      ...init,
      headers,
    })
  } catch {
    throw new ApiError('Network request failed.', 0)
  }
}

function handleResponse(
  response: Response,
  body: unknown,
): void {
  let message = messageFromBody(body)
 
  hideSpinners()
  if (response.status == 403) 
        message= "statusCode.unauthorized"

  if (!message || message == null ) return
  showFlash(
    message,
    typeFromStatus(response.status),
  )
}

function throwIfError(
  response: Response,
  body: unknown,
): void {
  if (response.ok) return
const validationErrors =
    body &&
    typeof body === 'object' &&
    'errors' in body
    ? body.errors as ValidationErrors
    : undefined

throw new ApiError(
  messageFromBody(body),
  response.status,
  body,
  validationErrors,
)
}

export function normalizeError(err:unknown):ApiResultError{
    if(err instanceof ApiError){
        return{
            message:err.message,
            errors:err.errors
        }
    }
    if(
        err &&
        typeof err==="object"
    ){
        return{
            message:(err as any).message,
            errors:(err as any).errors

        }
    }
    return{
        message:"Unexpected error."
    }

}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  showSpinner()
  
  if (!getPublicApiBaseUrl()) {
    hideSpinners()
    throw new ApiError('VITE_API_URL is not set.', 0)
  }

  const headers = buildHeaders(init)

  const response = await sendRequest(
    path,
    init,
    headers,
  )

  if (response.status === 401 && path !== API_ROUTES.auth.refreshToken) {
    const refreshResult = await tryRefreshToken()
    if (refreshResult?.isSuccess) 
        return await apiRequest<T>(path, init)
    
    clearTokens()
    router.push({ name: 'login' })
    hideSpinners()
    showFlash("Your session has expired. Please login again.", "danger")
    throw new ApiError('Session expired', 401)
  }

  const body = await parseBody(response)

  if (response.status !== 401) {
    handleResponse(response, body)
  }
  
  if (response.status == 403) {
    const last = getLastVisited()
    if (last) 
      router.push(last)
    else 
      router.push({ name: 'forbidden' })
  
  }

  throwIfError(response, body)
  
  return body as T
}