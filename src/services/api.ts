import axios from 'axios'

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

export type HealthResponse = {
  status: string
  app: string
  env: string
  database?: string
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health')
  return data
}
