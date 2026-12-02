import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton-shimmer rounded-xl', className)} aria-hidden="true" />
}

export function ChartSkeleton() {
  return (
    <div className="h-full min-h-[180px] w-full" aria-hidden="true">
      <Skeleton className="h-full w-full rounded-2xl" />
    </div>
  )
}

export function RadarSkeleton() {
  return (
    <div className="relative h-[290px] overflow-hidden rounded-2xl bg-[var(--surface-2)]" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.08),transparent_65%)]" />
      <Skeleton className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      <div className="absolute inset-x-5 bottom-5 flex items-center justify-between">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  )
}
