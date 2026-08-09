import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowUpDown,
  Bike,
  Bus,
  Car,
  CircleAlert,
  Eraser,
  Fuel,
  LoaderCircle,
  Plus,
  Route,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { FreightMap } from '../components/freight/FreightMap'
import { Button } from '../components/ui/button'
import { simulateFreightRequest } from '../services/api'
import { cn } from '../lib/utils'
import type { FreightSimulateResponse, RoutePreference, VehicleType } from '../types/freight'
import 'leaflet/dist/leaflet.css'

function parseDecimal(raw: string): number {
  const normalized = raw.replace(/\s/g, '').replace(',', '.')
  const value = Number(normalized)
  return Number.isFinite(value) ? value : 0
}

const decimalField = (max: number) =>
  z
    .string()
    .trim()
    .transform(parseDecimal)
    .pipe(z.number().min(0).max(max))

const schema = z.object({
  origin: z.string().trim().min(3, 'Informe a origem'),
  destination: z.string().trim().min(3, 'Informe o destino'),
  vehicle_type: z.enum(['caminhao', 'carro', 'van', 'moto']),
  axles: z.number().min(2).max(12),
  consumption_km_l: decimalField(80),
  fuel_price: decimalField(100),
  round_trip: z.boolean(),
  include_tolls: z.boolean(),
  route_preference: z.enum(['eficiente', 'curta', 'evitar_pedagios']),
})

type FormValues = z.input<typeof schema>
type FreightPayload = z.output<typeof schema>

const vehicles: { type: VehicleType; label: string; icon: typeof Truck }[] = [
  { type: 'caminhao', label: 'Caminhão', icon: Truck },
  { type: 'carro', label: 'Carro', icon: Car },
  { type: 'van', label: 'Van', icon: Bus },
  { type: 'moto', label: 'Moto', icon: Bike },
]

const preferences: { value: RoutePreference; label: string }[] = [
  { value: 'eficiente', label: 'Rota eficiente' },
  { value: 'curta', label: 'Rota curta' },
  { value: 'evitar_pedagios', label: 'Evitar pedágios' },
]

function money(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function extractError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { status?: number; data?: { detail?: unknown } } }).response
    if (response?.status === 401) {
      return 'Sessão expirada. Faça login novamente.'
    }
    const detail = response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Não foi possível calcular o frete.'
}

export function FreightSimulatePage() {
  const [result, setResult] = useState<FreightSimulateResponse | null>(null)
  const [loading, setLoading] = useState(false)

  const form = useForm<FormValues, unknown, FreightPayload>({
    resolver: zodResolver(schema),
    defaultValues: {
      origin: '',
      destination: '',
      vehicle_type: 'caminhao',
      axles: 6,
      consumption_km_l: '',
      fuel_price: '',
      round_trip: false,
      include_tolls: true,
      route_preference: 'eficiente',
    },
  })

  const vehicleType = form.watch('vehicle_type')
  const axles = form.watch('axles')
  const preference = form.watch('route_preference')
  const roundTrip = form.watch('round_trip')
  const includeTolls = form.watch('include_tolls')

  function swapPoints() {
    const origin = form.getValues('origin')
    const destination = form.getValues('destination')
    form.setValue('origin', destination)
    form.setValue('destination', origin)
  }

  function resetSimulation() {
    form.reset({
      origin: '',
      destination: '',
      vehicle_type: 'caminhao',
      axles: 6,
      consumption_km_l: '',
      fuel_price: '',
      round_trip: false,
      include_tolls: true,
      route_preference: 'eficiente',
    })
    setResult(null)
    toast.message('Simulação limpa. Informe uma nova origem e destino.')
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setLoading(true)
    try {
      const data = await simulateFreightRequest(values)
      setResult(data)
      if (data.tolls.length > 0) {
        toast.warning(
          `Rota com ${data.tolls.length} pedágio${data.tolls.length > 1 ? 's' : ''}: ${money(data.estimated_toll_cost)}`,
        )
      } else if (values.include_tolls) {
        toast.success('Rota calculada — nenhum pedágio cadastrado neste trajeto')
      } else {
        toast.success('Rota calculada com sucesso')
      }
    } catch (error) {
      toast.error(extractError(error))
    } finally {
      setLoading(false)
    }
  })

  return (
    <div className="relative -mx-4 -my-6 h-[calc(100vh-4rem)] overflow-hidden sm:-mx-6">
      <div className="absolute inset-0 z-0">
        <FreightMap
          key={result ? `${result.origin.latitude}-${result.destination.latitude}-${result.distance_km}` : 'empty'}
          result={result}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-ink-950/20 via-transparent to-transparent" />

      <aside className="pointer-events-auto absolute left-3 top-3 z-20 flex max-h-[calc(100%-1.5rem)] w-[min(100%-1.5rem,22rem)] flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white/95 shadow-xl backdrop-blur dark:border-ink-700 dark:bg-ink-950/95 sm:left-4 sm:top-4">
        <div className="flex items-center gap-2 border-b border-ink-100 px-4 py-3 dark:border-ink-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Route className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-ink-950 dark:text-white">RotaHub Frete</p>
            <p className="text-[11px] text-ink-500">Simulação de rota e custo</p>
          </div>
          {result && (
            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2 py-1.5 text-[11px] font-semibold text-ink-600 transition hover:border-brand-400 hover:text-brand-700 dark:border-ink-700 dark:text-ink-300"
              title="Limpar e iniciar nova simulação"
            >
              <Eraser className="h-3.5 w-3.5" />
              Limpar
            </button>
          )}
        </div>

        <form className="space-y-4 overflow-y-auto p-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                A
              </span>
              <input
                className="w-full rounded-xl border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-900"
                placeholder="Origem"
                {...form.register('origin')}
              />
            </div>
            <div className="flex items-center justify-between px-8">
              <div className="h-4 border-l border-dashed border-ink-300 dark:border-ink-600" />
              <button
                type="button"
                onClick={swapPoints}
                className="inline-flex items-center gap-1 rounded-full border border-ink-200 px-2 py-1 text-[11px] text-ink-600 hover:border-brand-400 hover:text-brand-700 dark:border-ink-700 dark:text-ink-300"
              >
                <ArrowUpDown className="h-3 w-3" />
                Inverter
              </button>
            </div>
            <div className="flex gap-2">
              <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-800 text-[11px] font-bold text-white dark:bg-ink-200 dark:text-ink-900">
                B
              </span>
              <div className="relative w-full">
                <input
                  className="w-full rounded-xl border border-ink-200 bg-ink-50 px-3 py-2.5 pr-10 text-sm outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-900"
                  placeholder="Destino"
                  {...form.register('destination')}
                />
                <Plus className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              </div>
            </div>
            {(form.formState.errors.origin || form.formState.errors.destination) && (
              <p className="text-xs text-red-600">Preencha origem e destino.</p>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Veículo</p>
            <div className="flex items-center gap-2">
              {vehicles.map((item) => {
                const Icon = item.icon
                const active = vehicleType === item.type
                return (
                  <button
                    key={item.type}
                    type="button"
                    title={item.label}
                    onClick={() => form.setValue('vehicle_type', item.type)}
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-xl border transition',
                      active
                        ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                        : 'border-ink-200 text-ink-500 hover:border-brand-400 dark:border-ink-700',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                )
              })}
              {vehicleType === 'caminhao' && (
                <div className="ml-auto flex items-center gap-1 rounded-xl border border-ink-200 px-2 py-1 dark:border-ink-700">
                  <button
                    type="button"
                    className="h-7 w-7 rounded-full text-sm hover:bg-ink-100 dark:hover:bg-ink-800"
                    onClick={() => form.setValue('axles', Math.max(2, axles - 1))}
                  >
                    −
                  </button>
                  <span className="min-w-14 text-center text-xs font-semibold">{axles} eixos</span>
                  <button
                    type="button"
                    className="h-7 w-7 rounded-full text-sm hover:bg-ink-100 dark:hover:bg-ink-800"
                    onClick={() => form.setValue('axles', Math.min(12, axles + 1))}
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="rounded-xl border border-ink-200 bg-ink-50 p-3 dark:border-ink-700 dark:bg-ink-900">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Km/L do veículo</span>
              <div className="mt-1 flex items-end gap-1">
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="ex: 2,5"
                  title="Consumo médio do veículo (quilômetros por litro)"
                  className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-ink-400"
                  {...form.register('consumption_km_l')}
                />
                <span className="text-[11px] text-ink-400">KM/L</span>
              </div>
            </label>
            <label className="rounded-xl border border-ink-200 bg-ink-50 p-3 dark:border-ink-700 dark:bg-ink-900">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Preço do combustível</span>
              <div className="mt-1 flex items-end gap-1">
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="ex: 6,20"
                  title="Preço do litro de combustível em R$"
                  className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-ink-400"
                  {...form.register('fuel_price')}
                />
                <Fuel className="h-3.5 w-3.5 text-ink-400" />
              </div>
            </label>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-ink-200 bg-ink-50 px-3 py-2.5 dark:border-ink-700 dark:bg-ink-900">
            <span className="text-sm text-ink-700 dark:text-ink-200">Calcular volta</span>
            <button
              type="button"
              role="switch"
              aria-checked={roundTrip}
              onClick={() => form.setValue('round_trip', !roundTrip)}
              className={cn(
                'relative h-6 w-11 rounded-full transition',
                roundTrip ? 'bg-brand-600' : 'bg-ink-300 dark:bg-ink-600',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-white transition',
                  roundTrip ? 'left-5' : 'left-0.5',
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 dark:border-amber-900 dark:bg-amber-950/30">
            <div>
              <p className="text-sm font-medium text-ink-800 dark:text-ink-100">Calcular pedágios</p>
              <p className="text-[11px] text-ink-500">Detecta praças na rota e soma no frete</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={includeTolls}
              onClick={() => form.setValue('include_tolls', !includeTolls)}
              className={cn(
                'relative h-6 w-11 rounded-full transition',
                includeTolls ? 'bg-amber-500' : 'bg-ink-300 dark:bg-ink-600',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-white transition',
                  includeTolls ? 'left-5' : 'left-0.5',
                )}
              />
            </button>
          </div>

          <div className="space-y-2 rounded-xl border border-ink-200 bg-ink-50 p-3 dark:border-ink-700 dark:bg-ink-900">
            {preferences.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => form.setValue('route_preference', item.value)}
                className="flex w-full items-center gap-2 text-left text-sm text-ink-700 dark:text-ink-200"
              >
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full border',
                    preference === item.value
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-ink-300 dark:border-ink-600',
                  )}
                >
                  {preference === item.value ? '✓' : ''}
                </span>
                {item.label}
              </button>
            ))}
          </div>

          {result && (
            <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-sm dark:border-brand-900 dark:bg-brand-950/40">
              {result.tolls.length > 0 && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide">Atenção: rota com pedágio</p>
                    <p className="text-[11px]">
                      {result.tolls.length} {result.tolls.length === 1 ? 'praça' : 'praças'} no mapa · total{' '}
                      {money(result.estimated_toll_cost)}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-500">Distância</span>
                <strong>{result.distance_km.toLocaleString('pt-BR')} km</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Tempo</span>
                <strong>{result.duration_minutes.toLocaleString('pt-BR')} min</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Combustível</span>
                <strong>{money(result.estimated_fuel_cost)}</strong>
              </div>
              {(result.include_tolls ?? true) && (
                <>
                  <div className="flex justify-between">
                    <span className="text-ink-500">
                      Pedágios{result.tolls.length > 0 ? ` (${result.tolls.length})` : ''}
                    </span>
                    <strong className={result.tolls.length > 0 ? 'text-amber-700 dark:text-amber-300' : undefined}>
                      {money(result.estimated_toll_cost)}
                    </strong>
                  </div>
                  {result.tolls.length > 0 && (
                    <ul className="space-y-0.5 border-t border-brand-200/60 pt-1 dark:border-brand-900/60">
                      {result.tolls.map((toll) => (
                        <li key={toll.id} className="flex justify-between text-[11px] text-ink-500">
                          <span className="truncate pr-2">{toll.name}</span>
                          <span className="whitespace-nowrap">{money(toll.cost)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
              <div className="flex justify-between border-t border-brand-200 pt-2 dark:border-brand-900">
                <span className="text-ink-700 dark:text-ink-200">Frete estimado</span>
                <strong className="text-brand-700 dark:text-brand-300">{money(result.estimated_freight_value)}</strong>
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Button type="submit" className="w-full uppercase tracking-wide" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Calculando…
                </>
              ) : (
                'Calcular'
              )}
            </Button>
            {result && (
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                disabled={loading}
                onClick={resetSimulation}
              >
                <Eraser className="h-4 w-4" />
                Nova simulação
              </Button>
            )}
          </div>
        </form>
      </aside>
    </div>
  )
}
