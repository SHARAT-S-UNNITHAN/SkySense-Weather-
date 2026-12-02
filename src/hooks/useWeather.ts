import { useQuery, keepPreviousData } from '@tanstack/react-query'
import type { Location } from '@/types/weather'
import { fetchWeatherBundle, searchLocations } from '@/lib/api'
import { GEOCODING_STALE_TIME, WEATHER_GC_TIME, WEATHER_STALE_TIME } from '@/lib/constants'

export function useWeather(location: Location) {
  return useQuery({
    queryKey: ['weather', location.latitude.toFixed(4), location.longitude.toFixed(4)],
    queryFn: ({ signal }) => fetchWeatherBundle(location, signal),
    staleTime: WEATHER_STALE_TIME,
    gcTime: WEATHER_GC_TIME,
    retry: 1,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  })
}

export function useGeocoding(query: string) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: ['geocoding', trimmed.toLowerCase()],
    queryFn: ({ signal }) => searchLocations(trimmed, signal),
    enabled: trimmed.length >= 2,
    staleTime: GEOCODING_STALE_TIME,
    gcTime: GEOCODING_STALE_TIME,
    retry: 1,
    placeholderData: keepPreviousData,
  })
}
