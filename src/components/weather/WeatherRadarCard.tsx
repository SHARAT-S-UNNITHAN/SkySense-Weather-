import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { Radar } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { useInView } from '@/hooks/useDom'
import { LiveDot, GlassCard, CardHeader } from '@/components/ui/GlassCard'
import { RadarSkeleton } from '@/components/ui/Skeleton'

const RadarMap = lazy(() => import('@/components/weather/RadarMap'))

export function WeatherRadarCard({ data }: { data: WeatherData }) {
  const { ref: mapRef, inView: mapInView } = useInView<HTMLDivElement>('400px')
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <GlassCard className="flex h-full min-h-[500px] flex-col p-5 sm:p-6">
        <CardHeader
          eyebrow="Live now"
          title="Precipitation radar"
          description="Animated rain and snow across the region."
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">
              <LiveDot />
              Live
            </span>
          }
        />

        <div
          ref={mapRef}
          className="relative mt-4 min-h-[330px] flex-1 overflow-hidden rounded-[20px] border border-[var(--border)] bg-slate-900/30"
        >
          {mapInView ? (
            <Suspense fallback={<RadarSkeleton />}>
              <RadarMap
                latitude={data.location.latitude}
                longitude={data.location.longitude}
                timezone={data.timezone}
              />
            </Suspense>
          ) : (
            <RadarSkeleton />
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-medium text-[var(--muted)]">
          <div className="flex items-center gap-1.5">
            <Radar className="h-3 w-3" aria-hidden="true" />
            <span>Light</span>
            <span
              className="h-1.5 w-20 rounded-full bg-gradient-to-r from-sky-300/35 via-emerald-300/70 to-rose-500"
              aria-hidden="true"
            />
            <span>Heavy</span>
          </div>
          <span>Radar © RainViewer · Basemap © Esri</span>
        </div>
      </GlassCard>
    </motion.div>
  )
}
