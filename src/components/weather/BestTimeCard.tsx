import { motion } from 'framer-motion'
import { Clock3, Footprints, House, Sparkles, Sun } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { cn } from '@/lib/cn'
import { formatForecastDay, formatHour, formatHourRange, getLocalHour } from '@/lib/format'
import { getOutdoorRecommendation } from '@/lib/weather'
import { GlassCard } from '@/components/ui/GlassCard'

function scoreColor(score: number): string {
  if (score >= 76) return '#34d399'
  if (score >= 60) return '#a3e635'
  if (score >= 45) return '#fbbf24'
  if (score >= 30) return '#fb923c'
  return '#fb7185'
}

export function BestTimeCard({ data }: { data: WeatherData }) {
  const recommendation = getOutdoorRecommendation(data.hourly, data.airQuality, data.current.time)
  const isOutdoor = recommendation?.kind === 'outdoor'
  const color = recommendation ? (isOutdoor ? '#fbbf24' : '#a5b4fc') : '#94a3b8'
  const range =
    recommendation?.startTime && recommendation.endTime
      ? formatHourRange(recommendation.startTime, recommendation.endTime)
      : '—'
  const dayLabel =
    recommendation?.startTime != null
      ? formatForecastDay(recommendation.startTime.slice(0, 10), data.current.time.slice(0, 10))
      : 'Today'
  const Icon = isOutdoor ? Footprints : House
  const bars = recommendation?.hourly.slice(0, 14) ?? []
  const currentHour = getLocalHour(data.current.time)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <GlassCard className="best-time-card flex h-full flex-col overflow-hidden p-5">
        <div
          className="pointer-events-none absolute -right-16 -top-12 h-52 w-52 rounded-full blur-3xl"
          style={{ background: `${color}1f` }}
          aria-hidden="true"
        />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow mb-1.5 inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-amber-300" aria-hidden="true" />
              Smart planning
            </p>
            <h2 className="text-[17px] font-bold tracking-[-0.02em] text-[var(--text)]">Best time outside</h2>
          </div>
          {recommendation && (
            <div className="text-right">
              <p className="text-[24px] font-extrabold leading-none tracking-[-0.06em] text-[var(--text)] tabular-nums">
                {recommendation.score}
                <span className="ml-0.5 text-[11px] font-bold text-[var(--muted)]">/100</span>
              </p>
              <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.15em] text-[var(--muted)]">Outdoor score</p>
            </div>
          )}
        </div>

        <div className="relative mt-4 flex items-center gap-3">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{ color, borderColor: `${color}30`, backgroundColor: `${color}12` }}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[var(--muted)]">
              {dayLabel}
              {recommendation?.startTime && (
                <span className="ml-1.5 inline-flex items-center gap-1 font-medium">
                  <Clock3 className="h-2.5 w-2.5" aria-hidden="true" />
                  local
                </span>
              )}
            </p>
            <p className="truncate text-[26px] font-extrabold leading-tight tracking-[-0.05em] text-[var(--text)]">
              {range}
            </p>
          </div>
        </div>

        <p className="relative mt-3 text-[11.5px] leading-relaxed text-[var(--muted)]">
          {recommendation?.description ?? 'Waiting for the latest hourly data to find the best window.'}
        </p>

        <div className="relative mt-auto pt-4">
          <div className="flex h-10 items-end gap-[3px]" aria-hidden="true">
            {bars.map((hour) => {
              const inWindow =
                recommendation?.startTime != null &&
                recommendation.endTime != null &&
                hour.time >= recommendation.startTime &&
                hour.time < recommendation.endTime
              const barColor = scoreColor(hour.score)
              return (
                <div
                  key={hour.time}
                  className={cn(
                    'flex-1 rounded-t-[3px] transition-all duration-500',
                    hour.time.slice(11, 13) === String(currentHour).padStart(2, '0') && 'ring-1 ring-white/30',
                  )}
                  style={{
                    height: `${Math.max(12, hour.score * 0.38)}px`,
                    backgroundColor: barColor,
                    opacity: inWindow ? 1 : 0.28,
                  }}
                  title={`${formatHour(hour.time, { compact: true })} · score ${hour.score}`}
                />
              )
            })}
          </div>
          <div className="mt-2 flex items-center justify-between text-[8.5px] font-bold uppercase tracking-[0.13em] text-[var(--muted)] opacity-70">
            <span>Now</span>
            <span>+7h</span>
            <span>+14h</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(recommendation?.reasons ?? []).slice(0, 3).map((reason) => (
              <span
                key={reason}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-[9.5px] font-semibold text-[var(--text-soft)]"
              >
                <Sun className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                {reason}
              </span>
            ))}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}
