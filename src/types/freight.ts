export type VehicleType = 'caminhao' | 'carro' | 'van' | 'moto'
export type RoutePreference = 'eficiente' | 'curta' | 'evitar_pedagios'

export type FreightSimulateRequest = {
  origin: string
  destination: string
  vehicle_type: VehicleType
  axles: number
  consumption_km_l: number
  fuel_price: number
  round_trip: boolean
  include_tolls: boolean
  route_preference: RoutePreference
}

export type GeoPoint = {
  label: string
  latitude: number
  longitude: number
}

export type TollPlaza = {
  id: string
  name: string
  road: string
  concessionaire: string
  latitude: number
  longitude: number
  cost: number
}

export type FreightSimulateResponse = {
  origin: GeoPoint
  destination: GeoPoint
  distance_km: number
  duration_minutes: number
  estimated_fuel_cost: number
  estimated_toll_cost: number
  estimated_freight_value: number
  currency: string
  route_preference: RoutePreference
  vehicle_type: VehicleType
  axles: number
  round_trip: boolean
  include_tolls: boolean
  has_tolls: boolean
  geometry: [number, number][]
  tolls: TollPlaza[]
  notes: string[]
}
