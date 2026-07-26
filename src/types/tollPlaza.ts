export type TollPlaza = {
  id: string
  code: string
  name: string
  road: string
  concessionaire: string
  latitude: number
  longitude: number
  tariff_per_axle: number
  is_active: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export type TollPlazaPayload = {
  code: string
  name: string
  road: string
  concessionaire: string
  latitude: number
  longitude: number
  tariff_per_axle: number
  is_active: boolean
  notes?: string | null
}

export type PageResponse<T> = {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}
