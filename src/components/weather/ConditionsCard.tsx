import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Cloud, Droplets, Eye, Gauge, Navigation, Sun, Sunrise, Sunset, Wind } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { useSettings } from '@/context/SettingsContext'
import { cn } from '@/lib/cn'
import {
  formatPercent,
  formatPressure,
  formatTemperature,
  formatTime,
  formatVisibility,
  formatWind,
  wallClockDate,
} from '@/lib/format'
import {
  getHumidityDescription,
  getPressureDescription,
  getUvInfo,
  getVisibilityDescription,
  getWindDescription,
  getWindDirection,
} from '@/lib/weather'
import { GlassCard, CardHeader } from '@/components/ui/GlassCard'

function minutesOfDay(iso: string | null): number | null {
  if (!iso) return null
  const date = wallClockDate(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.getUTCHours() * 60 + date.getUTCMinutes()
}

function formatDaylight(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  return `${hours}h ${mins.toString().padStart(2, '0')}m`
}

function DetailTile({
  icon,
  label,
  value,
  detail,
  children,
  accent = 'text-[var(--accent)]',
  accentBg = 'bg-sky-400/10',
}: {
  icon: ReactNode
  label: string
  value: string
  detail?: string
  children?: ReactNode
  accent?: string
  accentBg?: string
}) {
  return (
    <div className="detail-tile group rounded-[18px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 transition-colors hover:border-[var(--border-strong)]">
      <div className="flex items-center gap-2">
        <span className={cn('grid h-7 w-7 place-items-center rounded-lg', accentBg, accent)}>{icon}</span>
        <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">{label}</span>
      </div>
      <p className="mt-2.5 text-[21px] font-extrabold leading-none tracking-[-0.045em] text-[var(--text)]">
        {value}
      </p>
      {detail && <p className="mt-1.5 truncate text-[10px] font-medium text-[var(--muted)]">{detail}</p>}
      {children}
    </div>
  )
}

export function ConditionsCard({ data }: { data: WeatherData }) {
  const { units } = useSettings()
  const { current, daily } = data
  const uv = getUvInfo(current.uvIndex)
  const uvPercent = Math.min(((current.uvIndex ?? 0) / 11) * 100, 100)
  const sunrise = current.sunrise
  const sunset = current.sunset
  const sunriseMinutes = minutesOfDay(sunrise)
  const sunsetMinutes = minutesOfDay(sunset)
  const currentMinutes = minutesOfDay(current.time)
  const daylightMinutes =
    sunriseMinutes != null && sunsetMinutes != null
      ? sunsetMinutes >= sunriseMinutes
        ? sunsetMinutes - sunriseMinutes
        : sunsetMinutes + 1440 - sunriseMinutes
      : null

  let sunFraction: number | null = null
  if (sunriseMinutes != null && sunsetMinutes != null && currentMinutes != null) {
    if (currentMinutes >= sunriseMinutes && currentMinutes <= sunsetMinutes) {
      sunFraction = (currentMinutes - sunriseMinutes) / Math.max(1, sunsetMinutes - sunriseMinutes)
    } else if (currentMinutes < sunriseMinutes) {
      sunFraction = 0
    } else {
      sunFraction = 1
    }
  }

  const sunX = sunFraction != null ? 100 - 78 * Math.cos(Math.PI * sunFraction) : 100
  const sunY = sunFraction != null ? 88 - 78 * Math.sin(Math.PI * sunFraction) : 88
  const showSun = current.isDay && sunFraction != null && sunFraction > 0 && sunFraction < 1

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <GlassCard className="flex h-full flex-col p-5 sm:p-6">
        <CardHeader eyebrow="Right now" title="Conditions" description="A closer look at the atmosphere." />

        <div className="mt-4 grid flex-1 grid-cols-2 gap-2.5">
          <DetailTile
            icon={<Sun className="h-3.5 w-3.5" aria-hidden="true" />}
            label="UV index"
            value={current.uvIndex != null ? current.uvIndex.toFixed(1) : '—'}
            detail={uv.label}
            accent="text-amber-300"
            accentBg="bg-amber-400/10"
          >
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]" aria-hidden="true">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${uvPercent}%`, backgroundColor: uv.color }}
              />
            </div>
          </DetailTile>

          <DetailTile
            icon={
              <span className="relative grid place-items-center">
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                <Navigation
                  className="absolute h-2 w-2"
                  style={{ transform: `rotate(${current.windDirectionDeg + 45}deg)` }}
                  aria-hidden="true"
                />
              </span>
            }
            label="Wind"
            value={formatWind(current.windSpeedKmh, units.wind)}
            detail={`${getWindDirection(current.windDirectionDeg)} · ${getWindDescription(current.windSpeedKmh)}`}
            accent="text-sky-300"
            accentBg="bg-sky-400/10"
          />

          <DetailTile
            icon={<Droplets className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Humidity"
            value={formatPercent(current.humidity)}
            detail={
              current.dewPointC != null
                ? `${getHumidityDescription(current.humidity)} · Dew ${formatTemperature(current.dewPointC, units.temperature)}`
                : getHumidityDescription(current.humidity)
            }
            accent="text-cyan-300"
            accentBg="bg-cyan-400/10"
          />

          <DetailTile
            icon={<Gauge className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Pressure"
            value={formatPressure(current.pressureHpa)}
            detail={getPressureDescription(current.pressureHpa)}
            accent="text-violet-300"
            accentBg="bg-violet-400/10"
          />

          <DetailTile
            icon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Visibility"
            value={formatVisibility(current.visibilityKm, units.wind)}
            detail={getVisibilityDescription(current.visibilityKm)}
            accent="text-emerald-300"
            accentBg="bg-emerald-400/10"
          />

          <DetailTile
            icon={<Cloud className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Cloud cover"
            value={formatPercent(current.cloudCover)}
            detail={
              current.windGustKmh != null
                ? `Gusts up to ${formatWind(current.windGustKmh, units.wind)}`
                : 'Current sky coverage'
            }
            accent="text-slate-300"
            accentBg="bg-slate-400/10"
          />
        </div>

        <div className="mt-3 rounded-[18px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-orange-400/10 text-orange-300">
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                Sun path
              </span>
            </div>
            {daylightMinutes != null && (
              <span className="text-[9.5px] font-semibold text-[var(--muted)]">
                {formatDaylight(daylightMinutes)} daylight
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-end gap-2">
            <div className="w-[68px] pb-0.5">
              <p className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                <Sunrise className="h-3 w-3 text-amber-300" aria-hidden="true" />
                Rise
              </p>
              <p className="mt-1 text-[13px] font-extrabold text-[var(--text)]">
                {sunrise ? formatTime(sunrise) : '—'}
              </p>
            </div>

            <div className="relative min-w-0 flex-1">
              <svg viewBox="0 0 200 100" className="h-[66px] w-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="sunArc" x1="22" y1="88" x2="178" y2="88" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#f59e0b" stopOpacity="0.35" />
                    <stop offset="0.5" stopColor="#fbbf24" />
                    <stop offset="1" stopColor="#fb923c" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
                <line x1="10" y1="88" x2="190" y2="88" stroke="var(--border-strong)" strokeDasharray="2 4" />
                <path d="M 22 88 A 78 78 0 0 1 178 88" fill="none" stroke="var(--surface-3)" strokeWidth="2" />
                <path
                  d="M 22 88 A 78 78 0 0 1 178 88"
                  fill="none"
                  stroke="url(#sunArc)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {showSun && (
                  <>
                    <circle cx={sunX} cy={sunY} r="10" fill="rgba(251,191,36,0.16)" />
                    <circle cx={sunX} cy={sunY} r="4.5" fill="#fbbf24" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" />
                  </>
                )}
              </svg>
            </div>

            <div className="w-[68px] pb-0.5 text-right">
              <p className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                <Sunset className="h-3 w-3 text-orange-300" aria-hidden="true" />
                Set
              </p>
              <p className="mt-1 text-[13px] font-extrabold text-[var(--text)]">
                {sunset ? formatTime(sunset) : '—'}
              </p>
            </div>
          </div>

          <p className="mt-1 text-center text-[9.5px] font-medium text-[var(--muted)]">
            {current.isDay ? `Daylight is fading toward ${sunset ? formatTime(sunset) : 'sundown'}.` : 'The sun is below the horizon right now.'}
            {daily[0]?.uvIndexMax != null ? ` Peak UV today: ${daily[0].uvIndexMax.toFixed(1)}.` : ''}
          </p>
        </div>
      </GlassCard>
    </motion.div>
  )
}
