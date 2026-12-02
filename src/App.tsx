import { useCallback, useEffect, useMemo, useState } from 'react'
import type { GeocodingResult, Location } from '@/types/weather'
import { useSettings } from '@/context/SettingsContext'
import { useToast } from '@/context/ToastContext'
import { useGeolocation } from '@/hooks/useGeolocation'
import { useNow } from '@/hooks/useTiming'
import { useWeather } from '@/hooks/useWeather'
import { STORAGE_KEYS } from '@/lib/constants'
import { readStorage } from '@/lib/storage'
import { cn } from '@/lib/cn'
import { formatTemperature } from '@/lib/format'
import { getWeatherInfo } from '@/lib/weather'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FavoritesBar } from '@/components/layout/FavoritesBar'
import { DashboardSkeleton } from '@/components/layout/DashboardSkeleton'
import { CurrentWeather } from '@/components/weather/CurrentWeather'
import { BestTimeCard } from '@/components/weather/BestTimeCard'
import { AirQualityCard } from '@/components/weather/AirQualityCard'
import { HourlyForecast } from '@/components/weather/HourlyForecast'
import { ConditionsCard } from '@/components/weather/ConditionsCard'
import { DailyForecast } from '@/components/weather/DailyForecast'
import { WeatherRadarCard } from '@/components/weather/WeatherRadarCard'
import { AlertsBanner } from '@/components/weather/AlertsBanner'
import { ShareModal } from '@/components/weather/ShareModal'
import { WeatherBackdrop } from '@/components/weather/WeatherBackdrop'
import { ErrorState } from '@/components/ui/ErrorState'

export default function App() {
  const { activeLocation, setActiveLocation, units, resolvedTheme, isFavorite, toggleFavorite } = useSettings()
  const { showToast } = useToast()
  const { isLocating, locate } = useGeolocation()
  const now = useNow(30_000)
  const [shareOpen, setShareOpen] = useState(false)
  const radarEnabled = import.meta.env.VITE_RADAR_ENABLED !== 'false'

  const query = useWeather(activeLocation)
  const { data, isLoading, isFetching, isError, error, refetch } = query

  const locationName = data?.location.name ?? activeLocation.name
  const info = data ? getWeatherInfo(data.current.weatherCode) : null
  const backdropKind = info?.kind ?? 'cloudy'
  const backdropIsDay = data?.current.isDay ?? true

  const handleSelectLocation = useCallback(
    (location: Location | GeocodingResult) => {
      setActiveLocation(location)
      if (window.scrollY > 120) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [setActiveLocation],
  )

  const handleLocate = useCallback(async () => {
    if (isLocating) return
    try {
      sessionStorage.setItem(STORAGE_KEYS.geolocationAttempted, 'true')
      const location = await locate()
      setActiveLocation(location)
      showToast(`Showing weather for ${location.name}`)
    } catch (locateError) {
      showToast(
        locateError instanceof Error
          ? locateError.message
          : 'We could not determine your location. Search for a city instead.',
        'error',
      )
    }
  }, [isLocating, locate, setActiveLocation, showToast])

  // On a first visit only, quietly try the browser's location after paint.
  // Returning visitors keep the city they last chose.
  useEffect(() => {
    if (readStorage<unknown>(STORAGE_KEYS.lastLocation, null)) return
    if (sessionStorage.getItem(STORAGE_KEYS.geolocationAttempted)) return
    if (!('geolocation' in navigator)) return

    const timer = window.setTimeout(() => {
      if (readStorage<unknown>(STORAGE_KEYS.lastLocation, null)) return
      sessionStorage.setItem(STORAGE_KEYS.geolocationAttempted, 'true')
      void locate()
        .then((location) => {
          setActiveLocation(location)
          showToast(`Showing weather for ${location.name}`)
        })
        .catch(() => {
          // A denied permission is a perfectly valid first-visit state.
        })
    }, 1400)

    return () => window.clearTimeout(timer)
  }, [locate, setActiveLocation, showToast])

  // A calm, informative tab title that reflects the live conditions.
  useEffect(() => {
    if (!data) return
    const temperature = formatTemperature(data.current.temperatureC, units.temperature)
    const info = getWeatherInfo(data.current.weatherCode)
    document.title = `${temperature} ${info.shortLabel} · ${data.location.name} — SkySense`
  }, [data, units.temperature])

  const handleToggleFavorite = useCallback(() => {
    if (!data) return
    const saved = toggleFavorite(data.location)
    showToast(saved ? `${data.location.name} added to saved places` : `${data.location.name} removed from saved places`)
  }, [data, showToast, toggleFavorite])

  const backdrop = useMemo(
    () => <WeatherBackdrop kind={backdropKind} isDay={backdropIsDay} theme={resolvedTheme} />,
    [backdropKind, backdropIsDay, resolvedTheme],
  )

  return (
    <div className="min-h-screen text-[var(--text)]">
      {backdrop}

      <Header
        onLocationSelect={handleSelectLocation}
        onLocate={handleLocate}
        isLocating={isLocating}
      />

      <main id="main-content" className="relative mx-auto w-full max-w-[1480px] px-4 pb-10 pt-3 md:px-6 xl:px-8">
        <FavoritesBar onSelect={handleSelectLocation} />

        {isLoading && <DashboardSkeleton />}

        {isError && !data && (
          <ErrorState
            title="The sky went quiet"
            message={
              error instanceof Error && error.message
                ? error.message
                : 'We could not load the latest forecast. Check your connection and try again.'
            }
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        )}

        {data && (
          <>
            <AlertsBanner alerts={data.alerts} />

            <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
              <div className="min-w-0 lg:col-span-8">
                <CurrentWeather
                  data={data}
                  now={now}
                  isRefreshing={isFetching}
                  onRefresh={() => void refetch()}
                  onShare={() => setShareOpen(true)}
                  onToggleFavorite={handleToggleFavorite}
                  isFavorite={isFavorite(data.location)}
                />
              </div>

              <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:col-span-4 lg:h-full lg:grid-cols-1 lg:grid-rows-[1.35fr_1fr]">
                <BestTimeCard data={data} />
                <AirQualityCard airQuality={data.airQuality} source={data.source} />
              </div>
            </div>

            <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 lg:mt-5 lg:grid-cols-12 lg:gap-5">
              <div className="min-w-0 lg:col-span-8">
                <HourlyForecast data={data} />
              </div>
              <div className="min-w-0 lg:col-span-4">
                <ConditionsCard data={data} />
              </div>
            </div>

            <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 lg:mt-5 lg:grid-cols-12 lg:gap-5">
              <div className={cn('min-w-0', radarEnabled ? 'lg:col-span-7' : 'lg:col-span-12')}>
                <DailyForecast data={data} />
              </div>
              {radarEnabled && (
                <div className="min-w-0 lg:col-span-5">
                  <WeatherRadarCard data={data} />
                </div>
              )}
            </div>

            <p className="mt-4 px-1 text-center text-[9.5px] leading-relaxed text-[var(--muted)] sm:text-left">
              Showing {locationName}
              {data.location.admin1 ? `, ${data.location.admin1}` : ''} · Local time {data.timezone} · Forecast refreshes
              automatically every few minutes.
            </p>

            <Footer data={data} now={now} />

            <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} data={data} />
          </>
        )}
      </main>
    </div>
  )
}
