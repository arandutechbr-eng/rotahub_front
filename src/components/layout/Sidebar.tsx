import { PanelLeftClose, PanelLeftOpen, Route } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { mainNavItems } from '../../lib/navigation'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'

type SidebarProps = {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }: SidebarProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'administrador'

  const items = mainNavItems.filter((item) => !item.adminOnly || isAdmin)

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-ink-950/40 transition lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onCloseMobile}
        aria-hidden
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-ink-200 bg-white transition-all dark:border-ink-800 dark:bg-ink-950',
          collapsed ? 'w-[4.5rem]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className={cn('flex h-16 items-center gap-2 border-b border-ink-200 px-3 dark:border-ink-800', collapsed && 'justify-center')}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Route className="h-5 w-5" strokeWidth={2.25} />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display truncate text-sm font-bold text-ink-950 dark:text-white">RotaHub</p>
              <p className="truncate text-[11px] text-ink-500">Logística inteligente</p>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === '/'}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    collapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                      : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-900 dark:hover:text-white',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="hidden border-t border-ink-200 p-3 lg:block dark:border-ink-800">
          <Button variant="ghost" size={collapsed ? 'icon' : 'default'} className="w-full" onClick={onToggle}>
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                Recolher
              </>
            )}
          </Button>
        </div>
      </aside>
    </>
  )
}
