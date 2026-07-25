import type { LucideIcon } from 'lucide-react'
import { Construction } from 'lucide-react'

type ModulePlaceholderPageProps = {
  title: string
  description: string
  icon?: LucideIcon
}

export function ModulePlaceholderPage({
  title,
  description,
  icon: Icon = Construction,
}: ModulePlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-ink-950 dark:text-white">{title}</h1>
        <p className="mt-2 max-w-2xl text-ink-600 dark:text-ink-300">{description}</p>
      </div>

      <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-ink-300 bg-white px-6 py-12 text-center dark:border-ink-700 dark:bg-ink-900">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          <Icon className="h-6 w-6" />
        </span>
        <p className="font-display text-lg font-semibold text-ink-900 dark:text-ink-100">Módulo em construção</p>
        <p className="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">
          A estrutura do layout já está pronta. O CRUD e as regras de negócio desta área entram na próxima etapa.
        </p>
      </div>
    </div>
  )
}
