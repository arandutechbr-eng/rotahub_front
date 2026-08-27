import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Route } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuth } from '../hooks/useAuth'

const loginSchema = z.object({
  email: z.string().trim().min(3, 'Informe um e-mail válido').email('Informe um e-mail válido'),
  password: z.string().min(6, 'Senha deve ter ao menos 6 caracteres'),
})

type LoginForm = z.infer<typeof loginSchema>

function extractApiError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const detail = (error as { response?: { data?: { detail?: unknown } } }).response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg)
  }
  return 'E-mail ou senha inválidos.'
}

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@rotahub.app',
      password: '',
    },
  })

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const onSubmit = handleSubmit(async (values) => {
    setError(null)
    try {
      await login(values.email, values.password)
      toast.success('Login realizado com sucesso')
      navigate('/', { replace: true })
    } catch (err) {
      setError(extractApiError(err))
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
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Route className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-950 dark:text-white">RotaHub</h1>
            <p className="text-sm text-ink-500 dark:text-ink-300">Acesse sua conta</p>
          </div>
        </div>

        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-200" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-500 dark:border-ink-600 dark:bg-ink-950 dark:text-ink-100"
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-200" htmlFor="password">
              Senha
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 pr-11 text-sm text-ink-900 outline-none transition focus:border-brand-500 dark:border-ink-600 dark:bg-ink-950 dark:text-ink-100"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/esqueci-senha')}
              className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
            >
              Esqueci minha senha
            </button>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}
