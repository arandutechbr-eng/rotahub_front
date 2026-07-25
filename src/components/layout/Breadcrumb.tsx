import { Fragment } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { getBreadcrumbLabel } from '../../lib/navigation'
import { cn } from '../../lib/utils'

export function Breadcrumb() {
  const { pathname } = useLocation()
  const label = getBreadcrumbLabel(pathname)
  const isRoot = pathname === '/'

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400">
      <Link
        to="/"
        className={cn('inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:text-brand-700 dark:hover:text-brand-300')}
      >
        <Home className="h-3.5 w-3.5" />
        <span className="sr-only sm:not-sr-only">Início</span>
      </Link>
      {!isRoot && (
        <Fragment>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
          <span className="font-medium text-ink-800 dark:text-ink-100">{label}</span>
        </Fragment>
      )}
      {isRoot && (
        <>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
          <span className="font-medium text-ink-800 dark:text-ink-100">Dashboard</span>
        </>
      )}
    </nav>
  )
}
