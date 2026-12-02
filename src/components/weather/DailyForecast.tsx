import { motion } from 'framer-motion'
import { Droplets, TrendingDown, TrendingUp } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { useSettings } from '@/context/SettingsContext'
import { cn } from '@/lib/cn'
import { formatForecastDay, formatMonthDay, formatTemperature } from '@/lib/format'
import { getWeatherInfo } from '@/lib/weather'
import { GlassCard, CardHeader } from '@/components/ui/GlassCard'
import { WeatherIcon } from '@/components/weather/WeatherIcon'

export function DailyForecast({ data }: { data: WeatherData }) {
  const { units } = useSettings()
  const currentDate = data.current.time.slice(0, 10)
  const weekLow = Math.min(...data.daily.map((day) => day.temperatureMinC))
  const weekHigh = Math.max(...data.daily.map((day) => day.temperatureMaxC))
  const spread = Math.max(1, weekHigh - weekLow)
  const todayTemp = data.current.temperatureC

  const first = data.daily.slice(0, 3).reduce((sum, day) => sum + (day.temperatureMaxC + day.temperatureMinC) / 2, 0) / 3
  const last = data.daily.slice(-3).reduce((sum, day) => sum + (day.temperatureMaxC + day.temperatureMinC) / 2, 0) / 3
  const trend = last - first
  const TrendIcon = trend >= 0 ? TrendingUp : TrendingDown

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <GlassCard className="flex h-full flex-col p-5 sm:p-6">
        <CardHeader
          eyebrow="Extended outlook"
          title="7-day forecast"
          description={`${data.location.name} · high / low`}
          action={
            <div className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[9.5px] font-bold text-[var(--muted)] xs:flex">
              <TrendIcon className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              {Math.abs(trend) < 1 ? 'Steady week' : trend > 0 ? `${Math.round(trend)}° warmer` : `${Math.abs(Math.round(trend))}° cooler`}
            </div>
          }
        />

        <div className="mt-4 flex flex-1 flex-col justify-between gap-1">
          {data.daily.map((day, index) => {
            const info = getWeatherInfo(day.weatherCode)
            const left = ((day.temperatureMinC - weekLow) / spread) * 100
            const width = Math.max(8, ((day.temperatureMaxC - day.temperatureMinC) / spread) * 100)
            const isToday = index === 0
            const todayMarker =
              isToday && todayTemp >= day.temperatureMinC && todayTemp <= day.temperatureMaxC
                ? ((todayTemp - day.temperatureMinC) / Math.max(1, day.temperatureMaxC - day.temperatureMinC)) * 100
                : null

            return (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.28 + index * 0.035, duration: 0.35 }}
                className={cn(
                  'daily-row group grid grid-cols-[58px_26px_minmax(0,1fr)] items-center gap-2 rounded-xl px-2 py-2 transition-colors hover:bg-[var(--hover)] sm:grid-cols-[78px_28px_112px_minmax(0,1fr)] sm:gap-3',
                  isToday && 'bg-[var(--surface-2)]',
                )}
              >
                <div className="min-w-0">
                  <p className={cn('truncate text-[12px] font-bold', isToday ? 'text-[var(--text)]' : 'text-[var(--text-soft)]')}>
                    {formatForecastDay(day.date, currentDate)}
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-medium text-[var(--muted)]">{formatMonthDay(day.date)}</p>
                </div>

                <WeatherIcon code={day.weatherCode} isDay={index === 0 ? data.current.isDay : true} size={22} />

                <div className="hidden items-center gap-1.5 sm:flex">
                  <p className="truncate text-[10.5px] font-semibold text-[var(--muted)]">{info.shortLabel}</p>
                  {day.precipitationProbability >= 25 && (
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[9.5px] font-bold text-sky-400">
                      <Droplets className="h-2.5 w-2.5" aria-hidden="true" />
                      {Math.round(day.precipitationProbability)}%
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="w-7 shrink-0 text-right text-[11px] font-semibold text-[var(--muted)] sm:w-8">
                    {formatTemperature(day.temperatureMinC, units.temperature)}
                  </span>
                  <div className="relative h-1.5 flex-1 overflow-visible rounded-full bg-[var(--surface-3)]">
                    <div
                      className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300 transition-all duration-700"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                    {todayMarker != null && (
                      <span
                        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg-base)] bg-white shadow-sm"
                        style={{ left: `${left + (width * todayMarker) / 100}%` }}
                        title={`Now: ${formatTemperature(todayTemp, units.temperature)}`}
                      />
                    )}
                  </div>
                  <span className="w-7 shrink-0 text-[11px] font-extrabold text-[var(--text)] sm:w-8">
                    {formatTemperature(day.temperatureMaxC, units.temperature)}
                  </span>
                </div>

              </motion.div>
            )
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[9.5px] font-medium text-[var(--muted)]">
          <span>
            {data.daily.length} days · Data by {data.source}
          </span>
          <span className="inline-flex items-center gap-1">
            <Droplets className="h-3 w-3" aria-hidden="true" />
            {Math.max(...data.daily.map((day) => Math.round(day.precipitationProbability)))}% peak rain chance
          </span>
        </div>
      </GlassCard>
    </motion.div>
  )
}
