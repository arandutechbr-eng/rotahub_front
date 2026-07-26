import { useEffect } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { FreightSimulateResponse } from '../../types/freight'

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

const tollIcon = L.divIcon({
  className: 'rotahub-toll-icon',
  html: '<span style="display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:9999px;background:#f59e0b;color:#fff;font-size:12px;font-weight:700;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4)">$</span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

function money(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

type FreightMapProps = {
  result: FreightSimulateResponse | null
}

function FitBounds({ result }: { result: FreightSimulateResponse }) {
  const map = useMap()

  useEffect(() => {
    const points: L.LatLngExpression[] = [
      [result.origin.latitude, result.origin.longitude],
      [result.destination.latitude, result.destination.longitude],
      ...result.geometry,
    ]
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48] })
  }, [map, result])

  return null
}

export function FreightMap({ result }: FreightMapProps) {
  const center: L.LatLngExpression = result
    ? [result.origin.latitude, result.origin.longitude]
    : [-23.5505, -46.6333]

  return (
    <MapContainer center={center} zoom={6} className="h-full w-full" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {result && (
        <>
          <Marker position={[result.origin.latitude, result.origin.longitude]} icon={markerIcon}>
            <Popup>Origem</Popup>
          </Marker>
          <Marker position={[result.destination.latitude, result.destination.longitude]} icon={markerIcon}>
            <Popup>Destino</Popup>
          </Marker>
          <Polyline positions={result.geometry} pathOptions={{ color: '#0d9480', weight: 5 }} />
          {result.tolls.map((toll) => (
            <Marker key={toll.id} position={[toll.latitude, toll.longitude]} icon={tollIcon}>
              <Popup>
                <strong>{toll.name}</strong>
                <br />
                {toll.road}
                <br />
                Pedágio: {money(toll.cost)}
              </Popup>
            </Marker>
          ))}
          <FitBounds result={result} />
        </>
      )}
    </MapContainer>
  )
}
