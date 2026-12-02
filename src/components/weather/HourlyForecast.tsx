import { lazy, Suspense, useState } from 'react'
import { motion } from 'framer-motion'
import { CloudRain, Droplets, Thermometer, Umbrella } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { useSettings } from '@/context/SettingsContext'
import { cn } from '@/lib/cn'
import { formatHour, formatTemperature } from '@/lib/format'
import { getWeatherInfo } from '@/lib/weather'
import { GlassCard, CardHeader } from '@/components/ui/GlassCard'
import { ChartSkeleton } from '@/components/ui/Skeleton'
import { useInView } from '@/hooks/useDom'
import { WeatherIcon } from '@/components/weather/WeatherIcon'
import type { HourlyChartTab } from '@/components/weather/HourlyChart'

const HourlyChart = lazy(() => import('@/components/weather/HourlyChart'))

export function HourlyForecast({ data }: { data: WeatherData }) {
  const { units } = useSettings()
  const [tab, setTab] = useState<HourlyChartTab>('temperature')
  const { ref: chartRef, inView: chartInView } = useInView<HTMLDivElement>('280px')

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <GlassCard className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <CardHeader
            eyebrow="Next 24 hours"
            title="Hourly forecast"
            description={`Local time in ${data.location.name} · ${data.timezoneAbbreviation}`}
          />
          <div
            role="tablist"
            aria-label="Hourly forecast chart type"
            className="flex shrink-0 items-center gap-1 self-start rounded-full border border-[var(--border)] bg-[var(--surface-2)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'temperature'}
              onClick={() => setTab('temperature')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10.5px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                tab === 'temperature'
                  ? 'bg-[var(--text)] text-[var(--bg-base)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--text)]',
              )}
            >
              <Thermometer className="h-3 w-3" aria-hidden="true" />
              Temperature
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'precipitation'}
              onClick={() => setTab('precipitation')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10.5px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                tab === 'precipitation'
                  ? 'bg-[var(--text)] text-[var(--bg-base)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--text)]',
              )}
            >
              <CloudRain className="h-3 w-3" aria-hidden="true" />
              Rain
            </button>
          </div>
        </div>

        <div className="mt-4 flex min-h-[212px] flex-1 flex-col">
          <div ref={chartRef} className="relative min-h-[180px] flex-1">
            {chartInView ? (
              <Suspense fallback={<ChartSkeleton />}>
                <HourlyChart
                  hourly={data.hourly}
                  tab={tab}
                  temperatureUnit={units.temperature}
                  precipitationUnit={units.precipitation}
                />
              </Suspense>
            ) : (
              <ChartSkeleton />
            )}
          </div>
          <div className="mt-1 flex items-center gap-4 px-1 text-[9.5px] font-semibold text-[var(--muted)]">
            {tab === 'temperature' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[3px] w-5 rounded-full bg-gradient-to-r from-sky-400 to-amber-300" aria-hidden="true" />
                  Temperature
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-px w-5 border-t border-dashed border-[var(--muted)]" aria-hidden="true" />
                  Feels like
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Umbrella className="h-3 w-3" aria-hidden="true" />
                Chance of precipitation
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <div className="thin-scrollbar flex snap-x gap-0 overflow-x-auto pb-1">
            {data.hourly.map((hour, index) => {
              const info = getWeatherInfo(hour.weatherCode)
              const isNow = index === 0
              return (
                <div
                  key={hour.time}
                  className={cn(
                    'group flex w-[66px] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl px-1.5 py-2.5 transition-colors',
                    isNow ? 'bg-[var(--surface-2)]' : 'hover:bg-[var(--hover)]',
                  )}
                  title={`${formatHour(hour.time)} · ${info.label} · ${formatTemperature(
                    hour.temperatureC,
                    units.temperature,
                  )} · ${Math.round(hour.precipitationProbability)}% chance of rain`}
                >
                  <span
                    className={cn(
                      'text-[9.5px] font-bold uppercase tracking-[0.1em]',
                      isNow ? 'text-[var(--accent)]' : 'text-[var(--muted)]',
                    )}
                  >
                    {isNow ? 'Now' : formatHour(hour.time, { compact: true })}
                  </span>
                  <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} size={22} />
                  <span className="text-[13.5px] font-extrabold tracking-tight text-[var(--text)]">
                    {formatTemperature(hour.temperatureC, units.temperature)}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 text-[9.5px] font-bold',
                      hour.precipitationProbability >= 50
                        ? 'text-sky-400'
                        : hour.precipitationProbability >= 20
                          ? 'text-sky-400/75'
                          : 'text-[var(--muted)] opacity-60',
                    )}
                  >
                    <Droplets className="h-2.5 w-2.5" aria-hidden="true" />
                    {Math.round(hour.precipitationProbability)}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}
