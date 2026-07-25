import { useEffect, useState } from 'react'
import { Activity, Route } from 'lucide-react'
import { ThemeToggle } from '../components/ThemeToggle'
import { fetchHealth } from '../services/api'
import type { ApiStatus } from '../types/api'

export function HomePage() {
  const [status, setStatus] = useState<ApiStatus>('idle')
  const [detail, setDetail] = useState<string>('Aguardando verificação…')

  useEffect(() => {
    let active = true

    async function check() {
      setStatus('loading')
      try {
        const health = await fetchHealth()
        if (!active) return
        setStatus('ok')
        setDetail(`${health.app} · ${health.env} · ${health.status}`)
      } catch {
        if (!active) return
        setStatus('error')
        setDetail('API indisponível. Verifique VITE_API_URL e o CORS no backend.')
      }
    }

    void check()
    return () => {
      active = false
    }
  }, [])

  const statusColor =
    status === 'ok'
      ? 'bg-brand-500'
      : status === 'error'
        ? 'bg-red-500'
        : status === 'loading'
          ? 'bg-amber-400 animate-pulse'
          : 'bg-ink-400'

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(13,148,128,0.18),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(28,35,41,0.08),_transparent_45%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(20,184,145,0.16),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(15,20,24,0.9),_transparent_40%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.2]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(96,114,127,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,114,127,0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm shadow-brand-700/30">
            <Route className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink-900 dark:text-white">
            RotaHub
          </span>
        </div>
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-5.5rem)] w-full max-w-6xl flex-col justify-center px-6 pb-16 pt-8">
        <p className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.22em] text-brand-700 dark:text-brand-300">
          Plataforma logística
        </p>
        <h1 className="font-display max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight text-ink-950 sm:text-6xl dark:text-white">
          RotaHub
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600 dark:text-ink-300">
          Gestão Inteligente de Rotas e Logística.
        </p>

        <div className="mt-10 inline-flex max-w-xl items-start gap-3 rounded-xl border border-ink-200/80 bg-white/70 px-4 py-3 backdrop-blur-sm dark:border-ink-700 dark:bg-ink-900/70">
          <Activity className={`mt-0.5 h-5 w-5 shrink-0 ${status === 'ok' ? 'text-brand-600 dark:text-brand-400' : 'text-ink-500'}`} />
          <div>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${statusColor}`} />
              <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">Status da API</p>
            </div>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{detail}</p>
          </div>
        </div>
      </main>
    </div>
  )
}
