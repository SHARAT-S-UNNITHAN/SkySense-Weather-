import { motion } from 'framer-motion'
import {
  Droplets,
  Leaf,
  MapPin,
  Navigation,
  RefreshCw,
  Share2,
  ShieldCheck,
  Star,
  SunMedium,
  Wind,
} from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { useSettings } from '@/context/SettingsContext'
import { cn } from '@/lib/cn'
import {
  formatLongDate,
  formatLocalClock,
  formatTemperature,
  formatUpdatedAgo,
  formatWind,
  getCountryFlag,
} from '@/lib/format'
import { getAqiInfo, getHeadline, getUvInfo, getWeatherInfo, getWindDirection } from '@/lib/weather'
import { getScenePalette } from '@/lib/scene'
import { WeatherScene } from '@/components/weather/WeatherScene'
import { WeatherIcon } from '@/components/weather/WeatherIcon'

interface CurrentWeatherProps {
  data: WeatherData
  now: number
  isRefreshing: boolean
  onRefresh: () => void
  onShare: () => void
  onToggleFavorite: () => void
  isFavorite: boolean
}

function HeroMetric({
  icon: Icon,
  label,
  value,
  detail,
  accent,
}: {
  icon: typeof Wind
  label: string
  value: string
  detail?: string
  accent?: string
}) {
  return (
    <div className="hero-metric flex min-w-0 items-center gap-2.5 rounded-2xl px-3 py-2.5">
      <span
        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/10"
        style={accent ? { color: accent } : undefined}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/75">
          {label}
        </span>
        <span className="block truncate text-[13px] font-bold text-white">
          {value}
          {detail && <span className="ml-1 text-[10.5px] font-medium text-white/80">{detail}</span>}
        </span>
      </span>
    </div>
  )
}

export function CurrentWeather({
  data,
  now,
  isRefreshing,
  onRefresh,
  onShare,
  onToggleFavorite,
  isFavorite,
}: CurrentWeatherProps) {
  const { units, resolvedTheme } = useSettings()
  const { current, daily, airQuality, confidence, source, timezoneAbbreviation } = data
  const info = getWeatherInfo(current.weatherCode)
  const palette = getScenePalette(info.kind, current.isDay, resolvedTheme)
  const uv = getUvInfo(current.uvIndex)
  const aqi = getAqiInfo(airQuality?.usAqi)
  const today = daily[0]
  const flag = getCountryFlag(data.location.countryCode)
  const tempValue = formatTemperature(current.temperatureC, units.temperature, { withUnit: false }).replace('°', '')
  const high = formatTemperature(today?.temperatureMaxC ?? current.temperatureC, units.temperature)
  const low = formatTemperature(today?.temperatureMinC ?? current.temperatureC, units.temperature)
  const feelsLike = formatTemperature(current.feelsLikeC, units.temperature)
  const headline = getHeadline(current, data.hourly)

  const confidenceColor =
    confidence.level === 'High' ? '#5eead4' : confidence.level === 'Moderate' ? '#fbbf24' : '#fb7185'

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: `linear-gradient(132deg, ${palette.hero[0]} 0%, ${palette.hero[1]} 48%, ${palette.hero[2]} 100%)`,
      }}
      className="hero-card relative isolate flex min-h-[520px] flex-col overflow-hidden rounded-[30px] text-white sm:rounded-[34px] lg:min-h-[548px]"
      aria-labelledby="current-weather-heading"
    >
      <WeatherScene
        kind={info.kind}
        isDay={current.isDay}
        code={current.weatherCode}
        accent={palette.heroGlow}
        className="absolute -right-10 top-0 z-0 h-[430px] w-[430px] opacity-60 sm:-right-4 sm:h-[480px] sm:w-[480px] sm:opacity-95 lg:right-0 lg:h-[540px] lg:w-[540px]"
      />
      <div className="hero-overlay absolute inset-0 z-[1]" aria-hidden="true" />
      <div className="hero-grain absolute inset-0 z-[1] opacity-60" aria-hidden="true" />

      <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-7 lg:p-8">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/78">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {data.location.isCurrentLocation ? 'My location' : 'Local forecast'}
              </span>
              <span className="h-1 w-1 rounded-full bg-white/45" aria-hidden="true" />
              <span>{formatLocalClock(current.time)}</span>
              <span className="hidden h-1 w-1 rounded-full bg-white/45 sm:block" aria-hidden="true" />
              <span className="hidden sm:inline">{timezoneAbbreviation}</span>
            </div>

            <div className="flex items-center gap-2">
              <h1
                id="current-weather-heading"
                className="max-w-[420px] truncate text-[28px] font-extrabold leading-tight tracking-[-0.045em] text-white sm:text-[34px]"
                title={data.location.name}
              >
                {data.location.name}
              </h1>
              {flag && (
                <span className="text-xl" aria-hidden="true">
                  {flag}
                </span>
              )}
            </div>
            <p className="mt-1 max-w-full text-[12.5px] font-medium leading-snug text-white/78">
              {[data.location.admin1, data.location.country].filter(Boolean).join(', ')}
              <span className="mx-1.5 opacity-50">·</span>
              {formatLongDate(current.time)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onShare}
              className="hero-icon-button"
              aria-label="Share current weather"
              title="Share current weather"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleFavorite}
              className={cn('hero-icon-button', isFavorite && 'hero-icon-button-active')}
              aria-label={isFavorite ? 'Remove from saved places' : 'Save this place'}
              aria-pressed={isFavorite}
              title={isFavorite ? 'Remove from saved places' : 'Save this place'}
            >
              <Star className={cn('h-4 w-4', isFavorite && 'fill-amber-300 text-amber-300')} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-7 flex flex-1 flex-col justify-center sm:mt-5 lg:mt-3">
          <div className="flex items-center gap-2 text-[12.5px] font-bold text-white/85">
            <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={21} animated />
            <span>{info.label}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-end gap-x-5 gap-y-2">
            <div className="flex items-start" aria-label={`${tempValue} degrees ${units.temperature === 'f' ? 'Fahrenheit' : 'Celsius'}`}>
              <span className="hero-temperature text-[90px] font-[260] leading-[0.82] tracking-[-0.095em] sm:text-[112px] lg:text-[128px]">
                {tempValue}
              </span>
              <span className="ml-1 mt-2 text-[22px] font-semibold tracking-tight text-white/80 sm:text-[26px]">
                °{units.temperature.toUpperCase()}
              </span>
            </div>
            <div className="mb-1.5 space-y-1 text-[12.5px] font-semibold text-white/80">
              <p>Feels like {feelsLike}</p>
              <p className="flex items-center gap-1.5">
                <span className="text-white/95">{high}</span>
                <span className="text-white/55">/</span>
                <span>{low}</span>
                <span className="ml-1 text-[10px] uppercase tracking-[0.13em] text-white/70">High / Low</span>
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-[440px] text-[13px] font-medium leading-relaxed text-white/85 sm:text-[13.5px]">
            {headline}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <HeroMetric
            icon={Wind}
            label="Wind"
            value={formatWind(current.windSpeedKmh, units.wind)}
            detail={getWindDirection(current.windDirectionDeg)}
          />
          <HeroMetric icon={Droplets} label="Humidity" value={`${Math.round(current.humidity)}%`} />
          <HeroMetric
            icon={SunMedium}
            label="UV index"
            value={current.uvIndex != null ? `${Math.round(current.uvIndex)}` : '—'}
            detail={uv.label}
            accent={uv.color}
          />
          <HeroMetric
            icon={Leaf}
            label="Air quality"
            value={airQuality?.usAqi != null ? String(airQuality.usAqi) : '—'}
            detail={aqi.shortLabel}
            accent={aqi.color}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 pt-3.5 text-[10.5px] font-medium text-white/70">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2 py-1 text-white/80"
              title={confidence.note}
            >
              <ShieldCheck className="h-3 w-3" style={{ color: confidenceColor }} aria-hidden="true" />
              {confidence.level} confidence
            </span>
            <span>
              Data by <span className="font-semibold text-white/85">{source}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-full px-1 py-1 text-white/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Refresh forecast"
          >
            <RefreshCw className={cn('h-3 w-3', isRefreshing && 'animate-spin')} aria-hidden="true" />
            <span aria-live="polite">{formatUpdatedAgo(data.fetchedAt, now)}</span>
          </button>
        </div>
      </div>

      {data.location.isCurrentLocation && (
        <span className="sr-only">
          <Navigation aria-hidden="true" /> This forecast is based on your current location.
        </span>
      )}
    </motion.section>
  )
}
