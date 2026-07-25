import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL ?? '/api/v1'

export const api = axios.create({
  baseURL,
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
