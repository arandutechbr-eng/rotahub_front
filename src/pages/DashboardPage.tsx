import { useEffect, useState } from 'react'
import { Activity, Route } from 'lucide-react'
import { Skeleton } from '../components/ui/skeleton'
import { fetchHealth } from '../services/api'
import type { ApiStatus } from '../types/api'

export function DashboardPage() {
  const [status, setStatus] = useState<ApiStatus>('loading')
  const [detail, setDetail] = useState('Verificando API…')

  useEffect(() => {
    let active = true

    async function check() {
      try {
        const health = await fetchHealth()
        if (!active) return
        setStatus('ok')
        setDetail(`${health.app} · ${health.env} · db: ${health.database ?? 'n/a'}`)
      } catch {
        if (!active) return
        setStatus('error')
        setDetail('API indisponível.')
      }
    }

    void check()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">
          Visão geral
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink-950 dark:text-white">Dashboard</h1>
        <p className="mt-2 max-w-2xl text-ink-600 dark:text-ink-300">
          Indicadores e atalhos do RotaHub. Os cards de métricas entram na próxima etapa de dados.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {['Clientes', 'Veículos', 'Motoristas', 'Viagens'].map((label) => (
          <div
            key={label}
            className="rounded-xl border border-ink-200 bg-white p-4 dark:border-ink-800 dark:bg-ink-900"
          >
            <p className="text-sm text-ink-500">{label}</p>
            <Skeleton className="mt-3 h-8 w-20" />
            <p className="mt-2 text-xs text-ink-400">Em breve</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-ink-200 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            {status === 'loading' ? <Skeleton className="h-5 w-5 rounded-full" /> : <Activity className="h-5 w-5" />}
          </span>
          <div>
            <p className="font-semibold text-ink-900 dark:text-ink-100">Status da API</p>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{detail}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-ink-300 bg-ink-50/80 p-6 dark:border-ink-700 dark:bg-ink-900/40">
        <div className="flex items-center gap-2 text-brand-700 dark:text-brand-300">
          <Route className="h-5 w-5" />
          <p className="font-display font-semibold">Próximos módulos</p>
        </div>
        <p className="mt-2 text-sm text-ink-600 dark:text-ink-300">
          Use o menu lateral para navegar. Cadastros, rotas e simulação de frete serão liberados nas próximas etapas.
        </p>
      </div>
    </div>
  )
}
