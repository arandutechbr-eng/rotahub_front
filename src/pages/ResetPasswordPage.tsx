import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Route } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { ThemeToggle } from '../components/ThemeToggle'
import { resetPasswordRequest } from '../services/api'

const schema = z
  .object({
    password: z.string().min(6, 'Senha deve ter ao menos 6 caracteres'),
    confirm: z.string().min(6, 'Confirme a senha'),
  })
  .refine((values) => values.password === values.confirm, {
    message: 'As senhas não coincidem',
    path: ['confirm'],
  })

type FormValues = z.infer<typeof schema>

function extractError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const detail = (error as { response?: { data?: { detail?: unknown } } }).response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Não foi possível redefinir a senha.'
}

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = useMemo(() => params.get('token')?.trim() ?? '', [params])
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirm: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    if (!token) {
      setError('Link inválido. Solicite uma nova recuperação de senha.')
      return
    }
    setError(null)
    try {
      await resetPasswordRequest(token, values.password)
      toast.success('Senha redefinida com sucesso')
      navigate('/login', { replace: true })
    } catch (err) {
      setError(extractError(err))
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
            <h1 className="font-display text-2xl font-bold text-ink-950 dark:text-white">Nova senha</h1>
            <p className="text-sm text-ink-500 dark:text-ink-300">Defina uma nova senha de acesso</p>
          </div>
        </div>

        {!token ? (
          <div className="space-y-4">
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              Link inválido ou incompleto.
            </p>
            <Link to="/esqueci-senha" className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300">
              Solicitar novo link
            </Link>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-200" htmlFor="password">
                Nova senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 pr-11 text-sm outline-none focus:border-brand-500 dark:border-ink-600 dark:bg-ink-950"
                  {...form.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="mt-1 text-xs text-red-600">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-200" htmlFor="confirm">
                Confirmar senha
              </label>
              <input
                id="confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-ink-600 dark:bg-ink-950"
                {...form.register('confirm')}
              />
              {form.formState.errors.confirm && (
                <p className="mt-1 text-xs text-red-600">{form.formState.errors.confirm.message}</p>
              )}
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {form.formState.isSubmitting ? 'Salvando…' : 'Redefinir senha'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
