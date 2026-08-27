import axios from 'axios'
import { tokenStorage } from '../lib/tokenStorage'
import type { AuthResponse, User } from '../types/auth'
import type { FreightSimulateRequest, FreightSimulateResponse } from '../types/freight'
import type { PageResponse, TollPlaza, TollPlazaPayload } from '../types/tollPlaza'

function resolveApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_URL as string | undefined)?.trim()
  if (!raw) return '/api/v1'

  const withoutTrailingSlash = raw.replace(/\/+$/, '')
  if (withoutTrailingSlash.endsWith('/api/v1')) {
    return withoutTrailingSlash
  }
  return `${withoutTrailingSlash}/api/v1`
}

export const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) return null

  try {
    const { data } = await axios.post<AuthResponse>(`${resolveApiBaseUrl()}/auth/refresh`, {
      refresh_token: refreshToken,
    })
    tokenStorage.setTokens(data.tokens.access_token, data.tokens.refresh_token)
    return data.tokens.access_token
  } catch {
    tokenStorage.clear()
    return null
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as (typeof error.config & { _retry?: boolean }) | undefined
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    // Não tenta refresh no próprio endpoint de login/refresh.
    const url = String(original.url ?? '')
    if (url.includes('/auth/login') || url.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    original._retry = true
    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null
    })

    const newToken = await refreshPromise
    if (!newToken) {
      tokenStorage.clear()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
      return Promise.reject(error)
    }

    original.headers = original.headers ?? {}
    original.headers.Authorization = `Bearer ${newToken}`
    return api(original)
  },
)

export type HealthResponse = {
  status: string
  app: string
  env: string
  database?: string
  cors_origins?: string[]
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health')
  return data
}

export async function loginRequest(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password })
  return data
}

export async function forgotPasswordRequest(
  email: string,
): Promise<{ message: string; debug_reset_url?: string | null }> {
  const { data } = await api.post<{ message: string; debug_reset_url?: string | null }>(
    '/auth/forgot-password',
    { email },
  )
  return data
}

export async function resetPasswordRequest(token: string, password: string): Promise<void> {
  await api.post('/auth/reset-password', { token, password })
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout')
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get<User>('/auth/me')
  return data
}

export async function simulateFreightRequest(
  payload: FreightSimulateRequest,
): Promise<FreightSimulateResponse> {
  const { data } = await api.post<FreightSimulateResponse>('/freight/simulate', payload)
  return data
}

export async function listTollPlazasRequest(params?: {
  page?: number
  page_size?: number
  search?: string
}): Promise<PageResponse<TollPlaza>> {
  const { data } = await api.get<PageResponse<TollPlaza>>('/toll-plazas', {
    params: {
      page: params?.page ?? 1,
      page_size: params?.page_size ?? 50,
      search: params?.search || undefined,
      order_by: 'name',
      descending: false,
    },
  })
  return data
}

export async function createTollPlazaRequest(payload: TollPlazaPayload): Promise<TollPlaza> {
  const { data } = await api.post<TollPlaza>('/toll-plazas', payload)
  return data
}

export async function updateTollPlazaRequest(
  id: string,
  payload: Partial<TollPlazaPayload>,
): Promise<TollPlaza> {
  const { data } = await api.patch<TollPlaza>(`/toll-plazas/${id}`, payload)
  return data
}

export async function deleteTollPlazaRequest(id: string): Promise<void> {
  await api.delete(`/toll-plazas/${id}`)
}
