import { LogOut, Menu } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../hooks/useAuth'
import { ThemeToggle } from '../ThemeToggle'
import { Breadcrumb } from './Breadcrumb'
import { Button } from '../ui/button'

type HeaderProps = {
  onOpenMobile: () => void
}

export function Header({ onOpenMobile }: HeaderProps) {
  const { user, logout } = useAuth()

  async function handleLogout() {
    await logout()
    toast.success('Sessão encerrada')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-ink-200 bg-white/90 px-4 backdrop-blur dark:border-ink-800 dark:bg-ink-950/90 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMobile} aria-label="Abrir menu">
          <Menu className="h-5 w-5" />
        </Button>
        <Breadcrumb />
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">{user?.name}</p>
          <p className="text-xs capitalize text-ink-500 dark:text-ink-400">{user?.role}</p>
        </div>
        <ThemeToggle />
        <Button variant="secondary" size="sm" onClick={() => void handleLogout()}>
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sair</span>
        </Button>
      </div>
    </header>
  )
}
