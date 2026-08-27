import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Route } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { ThemeToggle } from '../components/ThemeToggle'
import { forgotPasswordRequest } from '../services/api'

const schema = z.object({
  email: z.string().trim().min(3, 'Informe um e-mail válido').email('Informe um e-mail válido'),
})

type FormValues = z.infer<typeof schema>

function extractError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const detail = (error as { response?: { data?: { detail?: unknown } } }).response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Não foi possível solicitar a recuperação.'
}

export function ForgotPasswordPage() {
  const [doneMessage, setDoneMessage] = useState<string | null>(null)
  const [debugUrl, setDebugUrl] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'admin@rotahub.app' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setDoneMessage(null)
    setDebugUrl(null)
    try {
      const response = await forgotPasswordRequest(values.email)
      setDoneMessage(response.message)
      if (response.debug_reset_url) {
        setDebugUrl(response.debug_reset_url)
      }
      toast.success('Solicitação enviada')
    } catch (error) {
      toast.error(extractError(error))
    }
  })

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(13,148,128,0.18),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(28,35,41,0.08),_transparent_45%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(20,184,145,0.16),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(15,20,24,0.9),_transparent_40%)]"
      />
      <div className="absolute right-6 top-5 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-ink-200/80 bg-white/85 p-8 shadow-sm backdrop-blur dark:border-ink-700 dark:bg-ink-900/80">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Route className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-950 dark:text-white">Recuperar senha</h1>
            <p className="text-sm text-ink-500 dark:text-ink-300">Informe o e-mail da sua conta</p>
          </div>
        </div>

        {doneMessage ? (
          <div className="space-y-4">
            <p className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-900 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-100">
              {doneMessage}
            </p>
            {debugUrl && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                Modo desenvolvimento (SMTP não configurado). Use este link:{' '}
                <a className="font-semibold underline break-all" href={debugUrl}>
                  {debugUrl}
                </a>
              </p>
            )}
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao login
            </Link>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-200" htmlFor="email">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-ink-600 dark:bg-ink-950"
                {...form.register('email')}
              />
              {form.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">{form.formState.errors.email.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {form.formState.isSubmitting ? 'Enviando…' : 'Enviar link de recuperação'}
            </button>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-ink-600 hover:text-brand-700 dark:text-ink-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao login
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
