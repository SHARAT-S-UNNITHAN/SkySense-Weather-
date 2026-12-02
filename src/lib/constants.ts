import type { GeocodingResult, Location, UnitPreferences } from '@/types/weather'

export const APP_NAME = 'SkySense'
export const APP_TAGLINE = 'Weather, beautifully clear.'

export const WEATHER_STALE_TIME = 5 * 60 * 1000
export const WEATHER_GC_TIME = 45 * 60 * 1000
export const GEOCODING_STALE_TIME = 24 * 60 * 60 * 1000

export const STORAGE_KEYS = {
  theme: 'skysense:theme',
  units: 'skysense:units',
  favorites: 'skysense:favorites',
  lastLocation: 'skysense:last-location',
  geolocationAttempted: 'skysense:geolocation-attempted',
} as const

export const DEFAULT_UNITS: UnitPreferences = {
  temperature: 'c',
  wind: 'kmh',
  precipitation: 'mm',
}

const DEFAULT_LOCATION_FALLBACK: Location = {
  id: 'default-new-york',
  name: 'New York',
  admin1: 'New York',
  country: 'United States',
  countryCode: 'US',
  latitude: 40.7128,
  longitude: -74.006,
  timezone: 'America/New_York',
}

function parseDefaultLocation(): Location {
  const raw = import.meta.env.VITE_DEFAULT_LOCATION
  if (!raw) return DEFAULT_LOCATION_FALLBACK

  const [name, country, lat, lon] = raw.split('|')
  const latitude = Number(lat)
  const longitude = Number(lon)

  if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return DEFAULT_LOCATION_FALLBACK
  }

  return {
    id: `default-${name.toLowerCase().replace(/\s+/g, '-')}`,
    name,
    country: country || undefined,
    latitude,
    longitude,
  }
}

export const DEFAULT_LOCATION = parseDefaultLocation()

/** Used when both geocoding providers are offline or rate limited. */
export const FALLBACK_CITIES: GeocodingResult[] = [
  { id: 'fallback-nyc', name: 'New York', admin1: 'New York', country: 'United States', countryCode: 'US', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
  { id: 'fallback-london', name: 'London', admin1: 'England', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  { id: 'fallback-tokyo', name: 'Tokyo', admin1: 'Tokyo', country: 'Japan', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo' },
  { id: 'fallback-paris', name: 'Paris', admin1: 'Île-de-France', country: 'France', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris' },
  { id: 'fallback-dubai', name: 'Dubai', admin1: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'fallback-singapore', name: 'Singapore', country: 'Singapore', countryCode: 'SG', latitude: 1.3521, longitude: 103.8198, timezone: 'Asia/Singapore' },
  { id: 'fallback-sydney', name: 'Sydney', admin1: 'New South Wales', country: 'Australia', countryCode: 'AU', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
  { id: 'fallback-mumbai', name: 'Mumbai', admin1: 'Maharashtra', country: 'India', countryCode: 'IN', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata' },
  { id: 'fallback-bengaluru', name: 'Bengaluru', admin1: 'Karnataka', country: 'India', countryCode: 'IN', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata' },
  { id: 'fallback-kochi', name: 'Kochi', admin1: 'Kerala', country: 'India', countryCode: 'IN', latitude: 9.9312, longitude: 76.2673, timezone: 'Asia/Kolkata' },
  { id: 'fallback-delhi', name: 'New Delhi', admin1: 'Delhi', country: 'India', countryCode: 'IN', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata' },
  { id: 'fallback-sf', name: 'San Francisco', admin1: 'California', country: 'United States', countryCode: 'US', latitude: 37.7749, longitude: -122.4194, timezone: 'America/Los_Angeles' },
  { id: 'fallback-la', name: 'Los Angeles', admin1: 'California', country: 'United States', countryCode: 'US', latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles' },
  { id: 'fallback-toronto', name: 'Toronto', admin1: 'Ontario', country: 'Canada', countryCode: 'CA', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto' },
  { id: 'fallback-berlin', name: 'Berlin', country: 'Germany', countryCode: 'DE', latitude: 52.52, longitude: 13.405, timezone: 'Europe/Berlin' },
]
