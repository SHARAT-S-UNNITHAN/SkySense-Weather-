/** Shared, normalized weather types used by every component. */

export type WeatherSource = 'Open-Meteo' | 'WeatherAPI.com'

export type WeatherKind = 'clear' | 'cloudy' | 'rain' | 'snow' | 'storm' | 'fog' | 'drizzle'

export type ConfidenceLevel = 'High' | 'Moderate' | 'Low'

export type AlertSeverity = 'minor' | 'moderate' | 'severe' | 'extreme'

export type TemperatureUnit = 'c' | 'f'
export type WindUnit = 'kmh' | 'mph'
export type PrecipUnit = 'mm' | 'in'

export interface UnitPreferences {
  temperature: TemperatureUnit
  wind: WindUnit
  precipitation: PrecipUnit
}

export interface Location {
  id: string
  name: string
  latitude: number
  longitude: number
  country?: string
  countryCode?: string
  admin1?: string
  timezone?: string
  population?: number
  isCurrentLocation?: boolean
}

export interface SavedLocation extends Location {
  savedAt: number
}

export interface CurrentConditions {
  time: string
  temperatureC: number
  feelsLikeC: number
  humidity: number
  dewPointC: number | null
  pressureHpa: number
  visibilityKm: number | null
  windSpeedKmh: number
  windGustKmh: number | null
  windDirectionDeg: number
  weatherCode: number
  cloudCover: number
  precipitationMm: number
  uvIndex: number | null
  isDay: boolean
  sunrise: string | null
  sunset: string | null
}

export interface HourlyForecastPoint {
  time: string
  temperatureC: number
  feelsLikeC: number
  precipitationProbability: number
  precipitationMm: number
  weatherCode: number
  windSpeedKmh: number
  humidity: number
  uvIndex: number | null
  visibilityKm: number | null
  isDay: boolean
}

export interface DailyForecastDay {
  date: string
  weatherCode: number
  temperatureMaxC: number
  temperatureMinC: number
  feelsLikeMaxC: number | null
  feelsLikeMinC: number | null
  precipitationProbability: number
  precipitationMm: number
  uvIndexMax: number | null
  windMaxKmh: number
  windDirectionDeg: number | null
  sunrise: string | null
  sunset: string | null
}

export interface AirQualityData {
  usAqi: number | null
  europeanAqi: number | null
  category: string
  pm25: number | null
  pm10: number | null
  ozone: number | null
  nitrogenDioxide: number | null
  sulphurDioxide: number | null
  carbonMonoxide: number | null
}

export interface WeatherAlert {
  id: string
  title: string
  description: string
  severity: AlertSeverity
  source: 'SkySense' | 'WeatherAPI.com'
  startsAt?: string
  endsAt?: string
}

export interface WeatherConfidence {
  level: ConfidenceLevel
  score: number
  note: string
}

export interface WeatherData {
  location: Location
  current: CurrentConditions
  hourly: HourlyForecastPoint[]
  daily: DailyForecastDay[]
  airQuality: AirQualityData | null
  alerts: WeatherAlert[]
  source: WeatherSource
  confidence: WeatherConfidence
  timezone: string
  timezoneAbbreviation: string
  utcOffsetSeconds: number
  fetchedAt: string
}

/** A small, curated fallback used if both geocoders are unavailable. */
export interface GeocodingResult {
  id: string
  name: string
  latitude: number
  longitude: number
  country?: string
  countryCode?: string
  admin1?: string
  timezone?: string
  population?: number
}

/* ── Open-Meteo raw responses ─────────────────────────────────────────── */

export interface OpenMeteoForecastResponse {
  latitude: number
  longitude: number
  generationtime_ms: number
  utc_offset_seconds: number
  timezone: string
  timezone_abbreviation: string
  elevation: number
  current_units?: Record<string, string>
  current: {
    time: string
    interval: number
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    is_day: number
    precipitation: number
    weather_code: number
    cloud_cover: number
    pressure_msl: number
    wind_speed_10m: number
    wind_direction_10m: number
    wind_gusts_10m: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    apparent_temperature: number[]
    precipitation_probability: number[]
    precipitation: number[]
    weather_code: number[]
    wind_speed_10m: number[]
    relative_humidity_2m: number[]
    uv_index: number[]
    visibility: number[]
    dew_point_2m: number[]
    is_day: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    apparent_temperature_max: number[]
    apparent_temperature_min: number[]
    sunrise: string[]
    sunset: string[]
    uv_index_max: number[]
    precipitation_sum: number[]
    precipitation_probability_max: number[]
    wind_speed_10m_max: number[]
    wind_gusts_10m_max: number[]
    wind_direction_10m_dominant: number[]
  }
}

export interface OpenMeteoAirQualityResponse {
  latitude: number
  longitude: number
  utc_offset_seconds: number
  timezone: string
  current: {
    time: string
    us_aqi: number | null
    european_aqi: number | null
    pm10: number | null
    pm2_5: number | null
    carbon_monoxide: number | null
    nitrogen_dioxide: number | null
    sulphur_dioxide: number | null
    ozone: number | null
  }
}

export interface OpenMeteoGeocodingResponse {
  results?: Array<{
    id: number
    name: string
    latitude: number
    longitude: number
    elevation?: number
    feature_code?: string
    country_code?: string
    timezone?: string
    population?: number
    country?: string
    admin1?: string
    admin2?: string
  }>
}

/* ── WeatherAPI.com raw responses (fallback provider) ─────────────────── */

export interface WeatherApiResponse {
  location: {
    name: string
    region: string
    country: string
    lat: number
    lon: number
    tz_id: string
    localtime_epoch: number
    localtime: string
  }
  current: {
    last_updated: string
    last_updated_epoch: number
    temp_c: number
    feelslike_c: number
    humidity: number
    pressure_mb: number
    vis_km: number
    wind_kph: number
    wind_degree: number
    wind_dir: string
    gust_kph: number
    uv: number
    is_day: number
    precip_mm: number
    cloud: number
    dewpoint_c: number
    condition: { text: string; icon: string; code: number }
    air_quality?: {
      pm2_5?: number
      pm10?: number
      o3?: number
      no2?: number
      so2?: number
      co?: number
      'us-epa-index'?: number
      'gb-defra-index'?: number
    }
  }
  forecast: {
    forecastday: Array<{
      date: string
      date_epoch: number
      day: {
        maxtemp_c: number
        mintemp_c: number
        avgtemp_c: number
        maxwind_kph: number
        totalprecip_mm: number
        daily_will_it_rain: number
        daily_chance_of_rain: number
        uv: number
        condition: { text: string; icon: string; code: number }
      }
      astro: {
        sunrise: string
        sunset: string
      }
      hour: Array<{
        time_epoch: number
        time: string
        temp_c: number
        feelslike_c: number
        humidity: number
        wind_kph: number
        wind_degree: number
        precip_mm: number
        chance_of_rain: number
        condition: { text: string; icon: string; code: number }
        is_day: number
        uv: number
        vis_km: number
        will_it_rain: number
      }>
    }>
  }
  alerts?: {
    alert: Array<{
      headline: string
      msgtype: string
      severity: string
      urgency: string
      areas: string
      category: string
      certainty: string
      event: string
      note: string
      effective: string
      expires: string
      desc: string
      instruction: string
    }>
  }
}

export interface WeatherApiSearchResponse {
  id?: number
  name: string
  region: string
  country: string
  lat: number
  lon: number
  url?: string
}

export interface WeatherApiErrorResponse {
  error?: {
    code: number
    message: string
  }
}
