import { cn } from '../../lib/utils'

type SkeletonProps = {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('animate-pulse rounded-md bg-ink-200/80 dark:bg-ink-800', className)} />
}
