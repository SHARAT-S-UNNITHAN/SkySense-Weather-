import type { ReactNode } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Skeleton, ChartSkeleton, RadarSkeleton } from '@/components/ui/Skeleton'

function CardShell({ className = '', children }: { className?: string; children: ReactNode }) {
  return <GlassCard className={`p-5 sm:p-6 ${className}`}>{children}</GlassCard>
}

/** Layout-matched skeletons keep the page stable while the first forecast loads. */
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading weather forecast">
      <p className="sr-only" role="status">
        Loading the latest weather forecast…
      </p>

      <div className="mb-4 flex h-8 items-center gap-2">
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-8">
          <Skeleton className="h-[500px] w-full rounded-[30px] sm:rounded-[34px]" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <CardShell className="min-h-[250px]">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-40" />
            <div className="mt-6 flex items-center gap-3">
              <Skeleton className="h-11 w-11 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-8 w-28" />
              </div>
            </div>
            <Skeleton className="mt-5 h-8 w-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
          </CardShell>
          <CardShell className="min-h-[220px]">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <div className="mt-5 flex items-center gap-4">
              <Skeleton className="h-[94px] w-[94px] rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          </CardShell>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:gap-5">
        <CardShell className="min-h-[430px] lg:col-span-8">
          <div className="flex justify-between">
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-40" />
            </div>
            <Skeleton className="h-8 w-44 rounded-full" />
          </div>
          <div className="mt-6">
            <ChartSkeleton />
          </div>
        </CardShell>
        <CardShell className="min-h-[430px] lg:col-span-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-28" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-[104px] rounded-[18px]" />
            ))}
          </div>
          <Skeleton className="mt-3 h-24 rounded-[18px]" />
        </CardShell>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:gap-5">
        <CardShell className="min-h-[480px] lg:col-span-7">
          <Skeleton className="h-6 w-36" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton key={index} className="h-11 w-full" />
            ))}
          </div>
        </CardShell>
        <CardShell className="min-h-[480px] lg:col-span-5">
          <div className="flex justify-between">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <div className="mt-4">
            <RadarSkeleton />
          </div>
        </CardShell>
      </div>
    </div>
  )
}
