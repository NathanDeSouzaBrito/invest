export type ApiErrorPayload = {
  code?: string
  error?: string
  message?: string | string[]
  statusCode?: number
}

export class ApiRequestError extends Error {
  readonly status: number
  readonly code?: string
  readonly payload?: ApiErrorPayload

  constructor(status: number, message: string, payload?: ApiErrorPayload) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = payload?.code
    this.payload = payload
  }
}

const defaultApiUrl = 'http://localhost:3000/api'

function resolveApiUrl(configuredUrl: string | undefined): string {
  const url = (configuredUrl?.trim() || defaultApiUrl).replace(/\/+$/, '')

  try {
    const parsedUrl = new URL(url)

    if (parsedUrl.pathname === '' || parsedUrl.pathname === '/') {
      parsedUrl.pathname = '/api'
    }

    return parsedUrl.toString().replace(/\/+$/, '')
  } catch {
    return url
  }
}

const apiUrl = resolveApiUrl(import.meta.env.VITE_API_URL)

function getMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') {
    return fallback
  }

  const message = (payload as ApiErrorPayload).message

  if (Array.isArray(message)) {
    return message.join(' ')
  }

  return typeof message === 'string' ? message : fallback
}

function getErrorPayload(payload: unknown): ApiErrorPayload | undefined {
  if (!payload || typeof payload !== 'object') {
    return undefined
  }

  return payload as ApiErrorPayload
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  let response: Response

  try {
    response = await fetch(`${apiUrl}${path}`, {
      ...init,
      headers,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }

    throw new ApiRequestError(
      0,
      'Não foi possível conectar ao serviço. Verifique sua conexão e tente novamente.',
    )
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload: unknown = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null)

  if (!response.ok) {
    const errorPayload = getErrorPayload(payload)

    throw new ApiRequestError(
      response.status,
      getMessage(payload, 'Não foi possível concluir esta solicitação.'),
      errorPayload,
    )
  }

  return payload as T
}
