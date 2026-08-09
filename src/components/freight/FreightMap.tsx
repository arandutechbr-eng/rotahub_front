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
  html: `
    <span style="
      position:relative;
      display:flex;
      align-items:center;
      justify-content:center;
      width:26px;
      height:26px;
    ">
      <span style="
        position:absolute;
        inset:0;
        border-radius:9999px;
        background:rgba(245,158,11,.35);
        animation:rotahub-toll-pulse 1.4s ease-out infinite;
      "></span>
      <span style="
        position:relative;
        display:flex;
        align-items:center;
        justify-content:center;
        width:22px;
        height:22px;
        border-radius:9999px;
        background:#f59e0b;
        color:#fff;
        font-size:12px;
        font-weight:700;
        border:2px solid #fff;
        box-shadow:0 1px 4px rgba(0,0,0,.45);
      ">$</span>
    </span>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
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
      ...result.tolls.map((toll) => [toll.latitude, toll.longitude] as L.LatLngExpression),
    ]
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48] })
  }, [map, result])

  return null
}

export function FreightMap({ result }: FreightMapProps) {
  const center: L.LatLngExpression = result
    ? [result.origin.latitude, result.origin.longitude]
    : [-23.5505, -46.6333]

  const hasTolls = Boolean(result?.tolls?.length)

  return (
    <div className="relative h-full w-full">
      <style>{`
        @keyframes rotahub-toll-pulse {
          0% { transform: scale(0.7); opacity: 0.9; }
          70% { transform: scale(1.8); opacity: 0; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      `}</style>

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
            <Polyline
              positions={result.geometry}
              pathOptions={{
                color: hasTolls ? '#d97706' : '#0d9480',
                weight: 5,
              }}
            />
            {result.tolls.map((toll) => (
              <Marker key={toll.id} position={[toll.latitude, toll.longitude]} icon={tollIcon}>
                <Popup>
                  <strong>Pedágio · {toll.name}</strong>
                  <br />
                  {toll.road}
                  <br />
                  Valor: {money(toll.cost)}
                </Popup>
              </Marker>
            ))}
            <FitBounds result={result} />
          </>
        )}
      </MapContainer>

      {hasTolls && result && (
        <div className="pointer-events-none absolute right-3 top-3 z-[1000] max-w-xs rounded-xl border border-amber-300 bg-amber-50/95 px-3 py-2 shadow-lg backdrop-blur dark:border-amber-700 dark:bg-amber-950/90">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-200">
            Rota com pedágio
          </p>
          <p className="mt-0.5 text-sm text-amber-900 dark:text-amber-100">
            {result.tolls.length} {result.tolls.length === 1 ? 'praça' : 'praças'} ·{' '}
            {money(result.estimated_toll_cost)}
          </p>
          <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">
            Marcadores <strong>$</strong> no mapa mostram cada praça.
          </p>
        </div>
      )}
    </div>
  )
}
