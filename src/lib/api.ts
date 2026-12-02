import type {
  AirQualityData,
  DailyForecastDay,
  GeocodingResult,
  HourlyForecastPoint,
  Location,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
  OpenMeteoGeocodingResponse,
  WeatherAlert,
  WeatherApiErrorResponse,
  WeatherApiResponse,
  WeatherApiSearchResponse,
  WeatherData,
  WeatherSource,
} from '@/types/weather'
import { FALLBACK_CITIES } from '@/lib/constants'
import {
  buildAdvisories,
  getAqiInfo,
  getConfidence,
  weatherApiCodeToWmo,
} from '@/lib/weather'

const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast'
const AIR_QUALITY_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search'

export class WeatherError extends Error {
  code: 'PRIMARY_FAILED' | 'ALL_PROVIDERS_FAILED' | 'NETWORK' | 'INVALID_RESPONSE'
  cause?: unknown

  constructor(message: string, code: WeatherError['code'], options?: { cause?: unknown }) {
    super(message)
    this.name = 'WeatherError'
    this.code = code
    this.cause = options?.cause
  }
}

async function requestJson<T>(url: string, signal?: AbortSignal, timeoutMs = 14_000): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)
  const forwardAbort = () => controller.abort()
  signal?.addEventListener('abort', forwardAbort)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      throw new WeatherError(`Weather service returned ${response.status}.`, 'NETWORK')
    }

    return (await response.json()) as T
  } catch (error) {
    if (error instanceof WeatherError) throw error
    if (signal?.aborted) throw error
    throw new WeatherError('Could not reach the weather service.', 'NETWORK', { cause: error })
  } finally {
    window.clearTimeout(timeout)
    signal?.removeEventListener('abort', forwardAbort)
  }
}

/* ── Primary provider: Open-Meteo ─────────────────────────────────────── */

function normalizeAirQuality(response: OpenMeteoAirQualityResponse | null): AirQualityData | null {
  if (!response?.current) return null
  const data = response.current
  const aqi = data.us_aqi ?? null
  return {
    usAqi: aqi,
    europeanAqi: data.european_aqi ?? null,
    category: getAqiInfo(aqi).label,
    pm25: data.pm2_5 ?? null,
    pm10: data.pm10 ?? null,
    ozone: data.ozone ?? null,
    nitrogenDioxide: data.nitrogen_dioxide ?? null,
    sulphurDioxide: data.sulphur_dioxide ?? null,
    carbonMonoxide: data.carbon_monoxide ?? null,
  }
}

async function fetchAirQuality(location: Location, signal?: AbortSignal): Promise<AirQualityData | null> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'us_aqi,european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone',
    timezone: 'auto',
  })
  try {
    const response = await requestJson<OpenMeteoAirQualityResponse>(`${AIR_QUALITY_BASE}?${params}`, signal, 10_000)
    return normalizeAirQuality(response)
  } catch {
    // Air quality is a nice-to-have; a forecast should still render without it.
    return null
  }
}

function normalizeOpenMeteo(
  forecast: OpenMeteoForecastResponse,
  airQuality: AirQualityData | null,
  requestedLocation: Location,
): WeatherData {
  const fetchedAt = new Date().toISOString()
  const source: WeatherSource = 'Open-Meteo'
  const currentHourKey = forecast.current.time.slice(0, 13)

  let startIndex = forecast.hourly.time.findIndex((time) => time.slice(0, 13) >= currentHourKey)
  if (startIndex < 0) startIndex = 0
  const currentIndex = Math.max(
    0,
    forecast.hourly.time.findIndex((time) => time.slice(0, 13) === currentHourKey),
  )
  const todayIndex = Math.max(
    0,
    forecast.daily.time.findIndex((date) => date === forecast.current.time.slice(0, 10)),
  )

  const hourly: HourlyForecastPoint[] = forecast.hourly.time
    .slice(startIndex, startIndex + 24)
    .map((time, offset) => {
      const index = startIndex + offset
      return {
        time,
        temperatureC: forecast.hourly.temperature_2m[index],
        feelsLikeC: forecast.hourly.apparent_temperature[index],
        precipitationProbability: forecast.hourly.precipitation_probability[index] ?? 0,
        precipitationMm: forecast.hourly.precipitation[index] ?? 0,
        weatherCode: forecast.hourly.weather_code[index] ?? 3,
        windSpeedKmh: forecast.hourly.wind_speed_10m[index] ?? 0,
        humidity: forecast.hourly.relative_humidity_2m[index] ?? 0,
        uvIndex: forecast.hourly.uv_index[index] ?? null,
        visibilityKm: forecast.hourly.visibility[index] != null ? forecast.hourly.visibility[index] / 1000 : null,
        isDay: forecast.hourly.is_day[index] === 1,
      }
    })

  const daily: DailyForecastDay[] = forecast.daily.time
    .slice(todayIndex, todayIndex + 7)
    .map((date, offset) => {
      const index = todayIndex + offset
      return {
        date,
        weatherCode: forecast.daily.weather_code[index] ?? 3,
        temperatureMaxC: forecast.daily.temperature_2m_max[index],
        temperatureMinC: forecast.daily.temperature_2m_min[index],
        feelsLikeMaxC: forecast.daily.apparent_temperature_max[index] ?? null,
        feelsLikeMinC: forecast.daily.apparent_temperature_min[index] ?? null,
        precipitationProbability: forecast.daily.precipitation_probability_max[index] ?? 0,
        precipitationMm: forecast.daily.precipitation_sum[index] ?? 0,
        uvIndexMax: forecast.daily.uv_index_max[index] ?? null,
        windMaxKmh: forecast.daily.wind_speed_10m_max[index] ?? 0,
        windDirectionDeg: forecast.daily.wind_direction_10m_dominant[index] ?? null,
        sunrise: forecast.daily.sunrise[index] ?? null,
        sunset: forecast.daily.sunset[index] ?? null,
      }
    })

  const current = {
    time: forecast.current.time,
    temperatureC: forecast.current.temperature_2m,
    feelsLikeC: forecast.current.apparent_temperature,
    humidity: forecast.current.relative_humidity_2m,
    dewPointC: forecast.hourly.dew_point_2m?.[currentIndex] ?? null,
    pressureHpa: forecast.current.pressure_msl,
    visibilityKm: forecast.hourly.visibility?.[currentIndex] != null ? forecast.hourly.visibility[currentIndex] / 1000 : null,
    windSpeedKmh: forecast.current.wind_speed_10m,
    windGustKmh: forecast.current.wind_gusts_10m ?? null,
    windDirectionDeg: forecast.current.wind_direction_10m,
    weatherCode: forecast.current.weather_code,
    cloudCover: forecast.current.cloud_cover,
    precipitationMm: forecast.current.precipitation,
    uvIndex: forecast.hourly.uv_index?.[currentIndex] ?? null,
    isDay: forecast.current.is_day === 1,
    sunrise: daily[0]?.sunrise ?? null,
    sunset: daily[0]?.sunset ?? null,
  }

  const location: Location = {
    ...requestedLocation,
    timezone: forecast.timezone,
    latitude: forecast.latitude,
    longitude: forecast.longitude,
  }

  return {
    location,
    current,
    hourly,
    daily,
    airQuality,
    alerts: buildAdvisories(current, daily, airQuality),
    source,
    confidence: getConfidence(source, fetchedAt),
    timezone: forecast.timezone,
    timezoneAbbreviation: forecast.timezone_abbreviation,
    utcOffsetSeconds: forecast.utc_offset_seconds,
    fetchedAt,
  }
}

async function fetchOpenMeteoBundle(location: Location, signal?: AbortSignal): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly:
      'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,relative_humidity_2m,uv_index,visibility,is_day,dew_point_2m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant',
    timezone: 'auto',
    forecast_days: '8',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  })

  const [forecastResult, airQuality] = await Promise.all([
    requestJson<OpenMeteoForecastResponse>(`${FORECAST_BASE}?${params}`, signal),
    fetchAirQuality(location, signal),
  ])

  if (!forecastResult?.current || !forecastResult?.hourly?.time?.length) {
    throw new WeatherError('The forecast response was incomplete.', 'INVALID_RESPONSE')
  }

  return normalizeOpenMeteo(forecastResult, airQuality, location)
}

/* ── Fallback provider: WeatherAPI.com ────────────────────────────────── */

function isoFromWeatherApiDateTime(value: string): string {
  return value.replace(' ', 'T').slice(0, 16)
}

function astroToIso(date: string, time: string | undefined): string | null {
  if (!time) return null
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
  if (!match) return null
  let hours = Number(match[1])
  const minutes = match[2]
  const meridiem = match[3]?.toUpperCase()
  if (meridiem === 'PM' && hours < 12) hours += 12
  if (meridiem === 'AM' && hours === 12) hours = 0
  return `${date}T${String(hours).padStart(2, '0')}:${minutes}`
}

function getTimezoneAbbreviation(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'short' }).formatToParts(new Date())
    return parts.find((part) => part.type === 'timeZoneName')?.value ?? 'Local'
  } catch {
    return 'Local'
  }
}

function normalizeWeatherApiAirQuality(data: WeatherApiResponse['current']['air_quality']): AirQualityData | null {
  if (!data) return null
  const epaIndex = data['us-epa-index'] ?? null
  const usAqi = epaIndex == null ? null : [25, 75, 125, 175, 250, 350][Math.min(5, Math.max(0, epaIndex - 1))] ?? null
  return {
    usAqi,
    europeanAqi: null,
    category: getAqiInfo(usAqi).label,
    pm25: data.pm2_5 ?? null,
    pm10: data.pm10 ?? null,
    ozone: data.o3 ?? null,
    nitrogenDioxide: data.no2 ?? null,
    sulphurDioxide: data.so2 ?? null,
    carbonMonoxide: data.co ?? null,
  }
}

function normalizeWeatherApiAlerts(response: WeatherApiResponse): WeatherAlert[] {
  const alerts = response.alerts?.alert ?? []
  const severityMap: Record<string, WeatherAlert['severity']> = {
    extreme: 'extreme',
    severe: 'severe',
    moderate: 'moderate',
    minor: 'minor',
  }

  return alerts.map((alert, index) => ({
    id: `weatherapi-${index}-${alert.event}`,
    title: alert.event || alert.headline || 'Weather alert',
    description: alert.desc || alert.note || alert.headline,
    severity: severityMap[alert.severity?.toLowerCase()] ?? 'moderate',
    source: 'WeatherAPI.com',
    startsAt: alert.effective,
    endsAt: alert.expires,
  }))
}

function normalizeWeatherApi(
  response: WeatherApiResponse,
  requestedLocation: Location,
): WeatherData {
  const fetchedAt = new Date().toISOString()
  const source: WeatherSource = 'WeatherAPI.com'
  const currentTime = isoFromWeatherApiDateTime(response.current.last_updated)
  const currentHourKey = currentTime.slice(0, 13)

  const allHours = response.forecast.forecastday.flatMap((day) => day.hour)
  let startIndex = allHours.findIndex((hour) => isoFromWeatherApiDateTime(hour.time).slice(0, 13) >= currentHourKey)
  if (startIndex < 0) startIndex = 0

  const hourly: HourlyForecastPoint[] = allHours.slice(startIndex, startIndex + 24).map((hour) => ({
    time: isoFromWeatherApiDateTime(hour.time),
    temperatureC: hour.temp_c,
    feelsLikeC: hour.feelslike_c,
    precipitationProbability: hour.chance_of_rain ?? 0,
    precipitationMm: hour.precip_mm ?? 0,
    weatherCode: weatherApiCodeToWmo(hour.condition.code, hour.condition.text),
    windSpeedKmh: hour.wind_kph,
    humidity: hour.humidity,
    uvIndex: hour.uv ?? null,
    visibilityKm: hour.vis_km ?? null,
    isDay: hour.is_day === 1,
  }))

  const todayIndex = Math.max(
    0,
    response.forecast.forecastday.findIndex((day) => day.date === currentTime.slice(0, 10)),
  )

  const daily: DailyForecastDay[] = response.forecast.forecastday
    .slice(todayIndex, todayIndex + 7)
    .map((day) => ({
      date: day.date,
      weatherCode: weatherApiCodeToWmo(day.day.condition.code, day.day.condition.text),
      temperatureMaxC: day.day.maxtemp_c,
      temperatureMinC: day.day.mintemp_c,
      feelsLikeMaxC: null,
      feelsLikeMinC: null,
      precipitationProbability: day.day.daily_chance_of_rain ?? 0,
      precipitationMm: day.day.totalprecip_mm ?? 0,
      uvIndexMax: day.day.uv ?? null,
      windMaxKmh: day.day.maxwind_kph,
      windDirectionDeg: null,
      sunrise: astroToIso(day.date, day.astro.sunrise),
      sunset: astroToIso(day.date, day.astro.sunset),
    }))

  const airQuality = normalizeWeatherApiAirQuality(response.current.air_quality)
  const today = daily[0]

  const current = {
    time: currentTime,
    temperatureC: response.current.temp_c,
    feelsLikeC: response.current.feelslike_c,
    humidity: response.current.humidity,
    dewPointC: response.current.dewpoint_c ?? null,
    pressureHpa: response.current.pressure_mb,
    visibilityKm: response.current.vis_km ?? null,
    windSpeedKmh: response.current.wind_kph,
    windGustKmh: response.current.gust_kph ?? null,
    windDirectionDeg: response.current.wind_degree,
    weatherCode: weatherApiCodeToWmo(response.current.condition.code, response.current.condition.text),
    cloudCover: response.current.cloud ?? 0,
    precipitationMm: response.current.precip_mm ?? 0,
    uvIndex: response.current.uv ?? null,
    isDay: response.current.is_day === 1,
    sunrise: today?.sunrise ?? null,
    sunset: today?.sunset ?? null,
  }

  const location: Location = {
    ...requestedLocation,
    name: requestedLocation.name || response.location.name,
    country: requestedLocation.country || response.location.country,
    admin1: requestedLocation.admin1 || response.location.region,
    timezone: response.location.tz_id,
  }

  const calculatedAlerts = buildAdvisories(current, daily, airQuality)
  const alerts = [...normalizeWeatherApiAlerts(response), ...calculatedAlerts].slice(0, 3)

  return {
    location,
    current,
    hourly,
    daily,
    airQuality,
    alerts,
    source,
    confidence: getConfidence(source, fetchedAt),
    timezone: response.location.tz_id,
    timezoneAbbreviation: getTimezoneAbbreviation(response.location.tz_id),
    utcOffsetSeconds: 0,
    fetchedAt,
  }
}

async function fetchWeatherApiBundle(location: Location, key: string, signal?: AbortSignal): Promise<WeatherData> {
  const params = new URLSearchParams({
    key,
    q: `${location.latitude},${location.longitude}`,
    days: '8',
    aqi: 'yes',
    alerts: 'yes',
    lang: 'en',
  })

  const response = await requestJson<WeatherApiResponse | WeatherApiErrorResponse>(
    `https://api.weatherapi.com/v1/forecast.json?${params}`,
    signal,
  )

  if ('error' in response && response.error) {
    throw new WeatherError(response.error.message ?? 'WeatherAPI rejected the request.', 'NETWORK')
  }

  const weatherResponse = response as WeatherApiResponse
  if (!weatherResponse.current || !weatherResponse.forecast?.forecastday?.length) {
    throw new WeatherError('The fallback forecast response was incomplete.', 'INVALID_RESPONSE')
  }

  return normalizeWeatherApi(weatherResponse, location)
}

/**
 * Fetch a complete weather bundle. Open-Meteo is primary; WeatherAPI.com is a
 * transparent fallback when a key is configured.
 */
export async function fetchWeatherBundle(location: Location, signal?: AbortSignal): Promise<WeatherData> {
  try {
    return await fetchOpenMeteoBundle(location, signal)
  } catch (primaryError) {
    if (signal?.aborted) throw primaryError

    const fallbackKey = import.meta.env.VITE_WEATHERAPI_KEY?.trim()
    if (!fallbackKey) {
      throw new WeatherError(
        'We could not reach the forecast service. Check your connection and try again.',
        'ALL_PROVIDERS_FAILED',
        { cause: primaryError },
      )
    }

    try {
      return await fetchWeatherApiBundle(location, fallbackKey, signal)
    } catch (fallbackError) {
      throw new WeatherError(
        'Both weather providers are unavailable right now. Please try again in a moment.',
        'ALL_PROVIDERS_FAILED',
        { cause: fallbackError },
      )
    }
  }
}

/* ── Geocoding ────────────────────────────────────────────────────────── */

function normalizeOpenMeteoGeocoding(response: OpenMeteoGeocodingResponse): GeocodingResult[] {
  return (response.results ?? []).map((result) => ({
    id: `open-meteo-${result.id}`,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
    countryCode: result.country_code,
    admin1: result.admin1,
    timezone: result.timezone,
    population: result.population,
  }))
}

function fallbackSearch(query: string): GeocodingResult[] {
  const normalized = query.trim().toLowerCase()
  return FALLBACK_CITIES.filter((city) => {
    const haystack = `${city.name} ${city.admin1 ?? ''} ${city.country ?? ''}`.toLowerCase()
    return haystack.includes(normalized)
  }).slice(0, 6)
}

export async function searchLocations(query: string, signal?: AbortSignal): Promise<GeocodingResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  try {
    const params = new URLSearchParams({
      name: trimmed,
      count: '6',
      language: 'en',
      format: 'json',
    })
    const response = await requestJson<OpenMeteoGeocodingResponse>(`${GEOCODING_BASE}?${params}`, signal, 8_000)
    const results = normalizeOpenMeteoGeocoding(response)
    if (results.length > 0) return results
  } catch (error) {
    if (signal?.aborted) throw error
  }

  const fallbackKey = import.meta.env.VITE_WEATHERAPI_KEY?.trim()
  if (fallbackKey) {
    try {
      const params = new URLSearchParams({ key: fallbackKey, q: trimmed })
      const response = await requestJson<WeatherApiSearchResponse[]>(
        `https://api.weatherapi.com/v1/search.json?${params}`,
        signal,
        8_000,
      )
      if (Array.isArray(response) && response.length > 0) {
        return response.slice(0, 6).map((item) => ({
          id: `weatherapi-${item.id ?? `${item.lat}-${item.lon}`}`,
          name: item.name,
          latitude: item.lat,
          longitude: item.lon,
          country: item.country,
          admin1: item.region,
        }))
      }
    } catch (error) {
      if (signal?.aborted) throw error
    }
  }

  return fallbackSearch(trimmed)
}

interface BigDataCloudResponse {
  city?: string
  locality?: string
  principalSubdivision?: string
  countryName?: string
  countryCode?: string
}

/** Free, keyless reverse geocoding with a graceful coordinate fallback. */
export async function reverseGeocode(latitude: number, longitude: number): Promise<Location> {
  const fallback: Location = {
    id: `current-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Current location',
    latitude,
    longitude,
    isCurrentLocation: true,
  }

  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'en',
    })
    const response = await requestJson<BigDataCloudResponse>(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
      undefined,
      8_000,
    )

    const name = response.city || response.locality || response.principalSubdivision || 'Current location'
    return {
      id: `current-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name,
      latitude,
      longitude,
      admin1: response.principalSubdivision,
      country: response.countryName,
      countryCode: response.countryCode,
      isCurrentLocation: true,
    }
  } catch {
    return fallback
  }
}
