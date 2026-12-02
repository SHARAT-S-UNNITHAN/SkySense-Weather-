import type {
  AirQualityData,
  ConfidenceLevel,
  CurrentConditions,
  DailyForecastDay,
  HourlyForecastPoint,
  WeatherAlert,
  WeatherConfidence,
  WeatherKind,
  WeatherSource,
} from '@/types/weather'
import { getLocalHour } from '@/lib/format'

export interface WeatherInfo {
  label: string
  shortLabel: string
  kind: WeatherKind
  icon: string
}

const WEATHER_CODE_MAP: Record<number, WeatherInfo> = {
  0: { label: 'Clear sky', shortLabel: 'Clear', kind: 'clear', icon: 'sun' },
  1: { label: 'Mainly clear', shortLabel: 'Mostly clear', kind: 'clear', icon: 'sun' },
  2: { label: 'Partly cloudy', shortLabel: 'Partly cloudy', kind: 'cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', shortLabel: 'Overcast', kind: 'cloudy', icon: 'cloud' },
  45: { label: 'Fog', shortLabel: 'Fog', kind: 'fog', icon: 'fog' },
  48: { label: 'Depositing rime fog', shortLabel: 'Rime fog', kind: 'fog', icon: 'fog' },
  51: { label: 'Light drizzle', shortLabel: 'Drizzle', kind: 'drizzle', icon: 'drizzle' },
  53: { label: 'Moderate drizzle', shortLabel: 'Drizzle', kind: 'drizzle', icon: 'drizzle' },
  55: { label: 'Dense drizzle', shortLabel: 'Heavy drizzle', kind: 'drizzle', icon: 'drizzle' },
  56: { label: 'Light freezing drizzle', shortLabel: 'Freezing drizzle', kind: 'drizzle', icon: 'drizzle' },
  57: { label: 'Dense freezing drizzle', shortLabel: 'Freezing drizzle', kind: 'drizzle', icon: 'drizzle' },
  61: { label: 'Light rain', shortLabel: 'Light rain', kind: 'rain', icon: 'rain' },
  63: { label: 'Moderate rain', shortLabel: 'Rain', kind: 'rain', icon: 'rain' },
  65: { label: 'Heavy rain', shortLabel: 'Heavy rain', kind: 'rain', icon: 'rain' },
  66: { label: 'Light freezing rain', shortLabel: 'Freezing rain', kind: 'rain', icon: 'rain' },
  67: { label: 'Heavy freezing rain', shortLabel: 'Freezing rain', kind: 'rain', icon: 'rain' },
  71: { label: 'Light snowfall', shortLabel: 'Light snow', kind: 'snow', icon: 'snow' },
  73: { label: 'Moderate snowfall', shortLabel: 'Snow', kind: 'snow', icon: 'snow' },
  75: { label: 'Heavy snowfall', shortLabel: 'Heavy snow', kind: 'snow', icon: 'snow' },
  77: { label: 'Snow grains', shortLabel: 'Snow grains', kind: 'snow', icon: 'snow' },
  80: { label: 'Light rain showers', shortLabel: 'Showers', kind: 'rain', icon: 'rain' },
  81: { label: 'Moderate rain showers', shortLabel: 'Showers', kind: 'rain', icon: 'rain' },
  82: { label: 'Violent rain showers', shortLabel: 'Heavy showers', kind: 'rain', icon: 'rain' },
  85: { label: 'Light snow showers', shortLabel: 'Snow showers', kind: 'snow', icon: 'snow' },
  86: { label: 'Heavy snow showers', shortLabel: 'Snow showers', kind: 'snow', icon: 'snow' },
  95: { label: 'Thunderstorm', shortLabel: 'Thunderstorm', kind: 'storm', icon: 'storm' },
  96: { label: 'Thunderstorm with slight hail', shortLabel: 'Storm & hail', kind: 'storm', icon: 'storm' },
  99: { label: 'Thunderstorm with heavy hail', shortLabel: 'Storm & hail', kind: 'storm', icon: 'storm' },
}

export function getWeatherInfo(code: number): WeatherInfo {
  return WEATHER_CODE_MAP[code] ?? { label: 'Changing weather', shortLabel: 'Unsettled', kind: 'cloudy', icon: 'cloud' }
}

/* ── UV ───────────────────────────────────────────────────────────────── */

export interface UvInfo {
  label: string
  color: string
  advice: string
}

export function getUvInfo(uv: number | null | undefined): UvInfo {
  if (uv == null) return { label: 'Unknown', color: '#94a3b8', advice: 'UV data unavailable.' }
  if (uv < 3) return { label: 'Low', color: '#34d399', advice: 'No protection needed for most people.' }
  if (uv < 6) return { label: 'Moderate', color: '#facc15', advice: 'Seek shade around midday and wear sunscreen.' }
  if (uv < 8) return { label: 'High', color: '#fb923c', advice: 'Sunscreen, a hat and sunglasses are recommended.' }
  if (uv < 11) return { label: 'Very high', color: '#f43f5e', advice: 'Limit direct sun between 10am and 4pm.' }
  return { label: 'Extreme', color: '#c084fc', advice: 'Avoid direct sunlight during peak hours.' }
}

/* ── Air quality ──────────────────────────────────────────────────────── */

export interface AqiInfo {
  label: string
  shortLabel: string
  color: string
  description: string
}

export function getAqiInfo(aqi: number | null | undefined): AqiInfo {
  if (aqi == null) {
    return { label: 'Unavailable', shortLabel: 'No data', color: '#94a3b8', description: 'Air quality data is not available right now.' }
  }
  if (aqi <= 50) {
    return { label: 'Good', shortLabel: 'Good', color: '#34d399', description: 'Air quality is ideal for outdoor activities.' }
  }
  if (aqi <= 100) {
    return { label: 'Moderate', shortLabel: 'Moderate', color: '#facc15', description: 'Acceptable for most people; sensitive groups may notice it.' }
  }
  if (aqi <= 150) {
    return { label: 'Unhealthy for sensitive groups', shortLabel: 'Sensitive', color: '#fb923c', description: 'Sensitive groups should reduce prolonged outdoor exertion.' }
  }
  if (aqi <= 200) {
    return { label: 'Unhealthy', shortLabel: 'Unhealthy', color: '#f87171', description: 'Consider moving strenuous activity indoors.' }
  }
  if (aqi <= 300) {
    return { label: 'Very unhealthy', shortLabel: 'Very unhealthy', color: '#c084fc', description: 'Avoid prolonged outdoor activity.' }
  }
  return { label: 'Hazardous', shortLabel: 'Hazardous', color: '#fb7185', description: 'Stay indoors and keep windows closed.' }
}

/* ── Wind ─────────────────────────────────────────────────────────────── */

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'] as const

export function getWindDirection(degrees: number | null | undefined): string {
  if (degrees == null || !Number.isFinite(degrees)) return '—'
  return COMPASS[Math.round(degrees / 22.5) % 16]
}

export function getWindDescription(kmh: number | null | undefined): string {
  if (kmh == null) return 'Calm'
  if (kmh < 1) return 'Calm'
  if (kmh < 6) return 'Light air'
  if (kmh < 12) return 'Light breeze'
  if (kmh < 20) return 'Gentle breeze'
  if (kmh < 29) return 'Moderate breeze'
  if (kmh < 39) return 'Fresh breeze'
  if (kmh < 50) return 'Strong breeze'
  if (kmh < 62) return 'Near gale'
  if (kmh < 75) return 'Gale'
  return 'Strong gale'
}

export function getPressureDescription(hpa: number | null | undefined): string {
  if (hpa == null) return 'No reading'
  if (hpa < 1000) return 'Low pressure'
  if (hpa <= 1013) return 'Slightly low'
  if (hpa <= 1020) return 'Steady'
  return 'High pressure'
}

export function getHumidityDescription(humidity: number | null | undefined): string {
  if (humidity == null) return 'No reading'
  if (humidity < 30) return 'Dry air'
  if (humidity <= 60) return 'Comfortable'
  if (humidity <= 75) return 'A little humid'
  return 'Muggy'
}

export function getVisibilityDescription(km: number | null | undefined): string {
  if (km == null) return 'No reading'
  if (km >= 20) return 'Excellent'
  if (km >= 10) return 'Clear'
  if (km >= 5) return 'Moderate'
  if (km >= 2) return 'Hazy'
  return 'Poor visibility'
}

/* ── Confidence & advisories ──────────────────────────────────────────── */

export function getConfidence(source: WeatherSource, fetchedAt: string, now = Date.now()): WeatherConfidence {
  const base = source === 'Open-Meteo' ? 96 : 91
  const minutes = Math.max(0, (now - new Date(fetchedAt).getTime()) / 60_000)
  const score = Math.max(52, Math.round(base - Math.min(35, minutes * 0.35)))
  const level: ConfidenceLevel = score >= 85 ? 'High' : score >= 68 ? 'Moderate' : 'Low'
  const note =
    level === 'High'
      ? 'Fresh data from a high-resolution forecast model.'
      : level === 'Moderate'
        ? 'Data is still reliable, but slightly older than usual.'
        : 'This data is older than usual — refresh for the latest forecast.'
  return { level, score, note }
}

export function buildAdvisories(
  current: CurrentConditions,
  daily: DailyForecastDay[],
  airQuality: AirQualityData | null,
): WeatherAlert[] {
  const alerts: WeatherAlert[] = []
  const today = daily[0]

  if (current.weatherCode >= 95) {
    alerts.push({
      id: 'thunderstorm',
      title: 'Thunderstorms in the area',
      description: 'Lightning and sudden downpours are possible. Move indoors if you can hear thunder.',
      severity: 'severe',
      source: 'SkySense',
    })
  }

  if (current.windSpeedKmh >= 75) {
    alerts.push({
      id: 'wind-severe',
      title: 'Damaging winds possible',
      description: `Sustained winds are around ${Math.round(current.windSpeedKmh)} km/h. Secure loose outdoor items and avoid exposed areas.`,
      severity: 'severe',
      source: 'SkySense',
    })
  } else if (current.windSpeedKmh >= 50) {
    alerts.push({
      id: 'wind',
      title: 'Strong winds',
      description: 'Gusty conditions may make cycling or driving high-sided vehicles difficult.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  if ((today?.precipitationMm ?? 0) >= 35 || current.weatherCode === 65 || current.weatherCode === 82) {
    alerts.push({
      id: 'heavy-rain',
      title: 'Heavy rainfall',
      description: 'Localised flooding is possible on low-lying roads. Allow extra travel time.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  if (current.weatherCode >= 71 && current.weatherCode <= 77) {
    alerts.push({
      id: 'snow',
      title: 'Snow is falling',
      description: 'Surfaces may become slippery. Take care on untreated roads and pavements.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  if (current.temperatureC >= 40) {
    alerts.push({
      id: 'heat',
      title: 'Extreme heat',
      description: 'Limit outdoor activity and watch for signs of heat exhaustion.',
      severity: 'severe',
      source: 'SkySense',
    })
  } else if (current.temperatureC >= 35) {
    alerts.push({
      id: 'heat',
      title: 'Hot conditions',
      description: 'Stay hydrated and avoid prolonged sun exposure during the afternoon.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  if (current.temperatureC <= -20) {
    alerts.push({
      id: 'cold',
      title: 'Dangerous cold',
      description: 'Frostbite is possible on exposed skin. Cover up and limit time outdoors.',
      severity: 'severe',
      source: 'SkySense',
    })
  } else if (current.temperatureC <= -8) {
    alerts.push({
      id: 'cold',
      title: 'Very cold conditions',
      description: 'Dress in warm layers and take care on icy surfaces.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  const uvMax = today?.uvIndexMax ?? current.uvIndex
  if ((uvMax ?? 0) >= 8) {
    alerts.push({
      id: 'uv',
      title: 'Very high UV index',
      description: 'Use broad-spectrum sunscreen, a hat and sunglasses. Seek shade around midday.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  if ((airQuality?.usAqi ?? 0) >= 151) {
    alerts.push({
      id: 'aqi',
      title: 'Unhealthy air quality',
      description: 'Reduce outdoor exertion and consider keeping windows closed.',
      severity: 'severe',
      source: 'SkySense',
    })
  } else if ((airQuality?.usAqi ?? 0) >= 101) {
    alerts.push({
      id: 'aqi',
      title: 'Air quality advisory',
      description: 'Sensitive groups should limit prolonged outdoor activity.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  if ((current.visibilityKm ?? 99) < 1) {
    alerts.push({
      id: 'visibility',
      title: 'Low visibility',
      description: 'Fog is reducing visibility. Drive slowly and use fog lights if needed.',
      severity: 'moderate',
      source: 'SkySense',
    })
  }

  const order: Record<WeatherAlert['severity'], number> = { extreme: 4, severe: 3, moderate: 2, minor: 1 }
  return alerts.sort((a, b) => order[b.severity] - order[a.severity]).slice(0, 3)
}

/* ── Current-conditions narrative ─────────────────────────────────────── */

export function getHeadline(current: CurrentConditions, hourly: HourlyForecastPoint[]): string {
  const info = getWeatherInfo(current.weatherCode)
  const nextSix = hourly.slice(0, 6)
  const maxRain = Math.max(0, ...nextSix.map((hour) => hour.precipitationProbability))
  const maxTemp = Math.max(current.temperatureC, ...nextSix.map((hour) => hour.temperatureC))

  if (current.weatherCode >= 95) return 'Thunderstorms are nearby. Keep an eye on the radar and stay weather-aware.'
  if (info.kind === 'snow') return 'Snow is falling in the area. Take it slow on untreated roads and pavements.'
  if (info.kind === 'fog') return 'Visibility is reduced right now. Leave a little extra time if you are heading out.'
  if (maxRain >= 60 || (info.kind === 'rain' && maxRain >= 35)) {
    return 'Rain is likely within the next few hours — an umbrella will earn its keep.'
  }
  if (current.temperatureC >= 32 || maxTemp >= 35) {
    return 'It is a hot one. Stay hydrated and make the most of the shade this afternoon.'
  }
  if (current.temperatureC <= -6) {
    return 'A proper cold snap. Layer up before heading outside — it feels much colder in the wind.'
  }
  if (info.kind === 'clear' && current.isDay) {
    return 'Clear skies and plenty of sunshine. A beautiful day to make the most of being outside.'
  }
  if (info.kind === 'clear' && !current.isDay) {
    return 'Clear skies tonight. Conditions should be lovely for a little stargazing.'
  }
  if (info.kind === 'drizzle') return 'A little drizzle around. Not a washout, but worth keeping something waterproof nearby.'
  if (info.kind === 'cloudy') {
    return current.isDay
      ? 'Cloud cover will linger, but conditions stay mostly settled for everyday plans.'
      : 'A quiet, cloudy night with a gentle breeze. Keep a warm layer close if you are heading out.'
  }
  return 'A settled day ahead with a mix of conditions. Check the hourly view before heading out.'
}

/* ── Best time outdoors ───────────────────────────────────────────────── */

export interface HourScore {
  time: string
  score: number
  temperatureC: number
  precipitationProbability: number
  isDay: boolean
  isCurrentHour?: boolean
}

export interface OutdoorRecommendation {
  kind: 'outdoor' | 'indoor'
  score: number
  startTime: string | null
  endTime: string | null
  title: string
  description: string
  reasons: string[]
  hourly: HourScore[]
}

function scoreHour(hour: HourlyForecastPoint, aqi: number | null): number {
  let score = 74
  const kind = getWeatherInfo(hour.weatherCode).kind

  score -= hour.precipitationProbability * 0.58

  const comfortTemp = hour.feelsLikeC
  if (comfortTemp < 8) score -= (8 - comfortTemp) * 1.7
  else if (comfortTemp > 27) score -= (comfortTemp - 27) * 2.1
  else if (comfortTemp >= 17 && comfortTemp <= 25) score += 7

  if (hour.windSpeedKmh > 35) score -= (hour.windSpeedKmh - 35) * 0.9
  else if (hour.windSpeedKmh > 22) score -= (hour.windSpeedKmh - 22) * 0.6

  if (hour.humidity > 88) score -= 9
  else if (hour.humidity > 78) score -= 4

  if ((hour.uvIndex ?? 0) >= 10) score -= 12
  else if ((hour.uvIndex ?? 0) >= 8) score -= 7

  if (hour.isDay) score += 9
  else score -= 8

  if (kind === 'storm') score -= 45
  else if (kind === 'rain') score -= 20
  else if (kind === 'snow') score -= 17
  else if (kind === 'fog') score -= 13
  else if (kind === 'drizzle') score -= 10
  else if (kind === 'cloudy') score -= 3

  if (aqi != null) {
    if (aqi > 200) score -= 38
    else if (aqi > 150) score -= 26
    else if (aqi > 100) score -= 15
    else if (aqi > 50) score -= 5
  }

  return Math.max(0, Math.min(100, Math.round(score)))
}

export function getOutdoorRecommendation(
  hourly: HourlyForecastPoint[],
  airQuality: AirQualityData | null,
  currentTime: string,
): OutdoorRecommendation | null {
  if (!hourly.length) return null

  const currentHour = Number(currentTime.slice(11, 13))
  const scores: HourScore[] = hourly.map((hour) => ({
    time: hour.time,
    score: scoreHour(hour, airQuality?.usAqi ?? null),
    temperatureC: hour.temperatureC,
    precipitationProbability: hour.precipitationProbability,
    isDay: hour.isDay,
  }))

  let bestStart = 0
  let bestAverage = -1
  const windowSize = 3

  for (let index = 0; index <= Math.max(0, scores.length - windowSize); index += 1) {
    const window = scores.slice(index, index + windowSize)
    const average = window.reduce((sum, item) => sum + item.score, 0) / window.length
    if (average > bestAverage) {
      bestAverage = average
      bestStart = index
    }
  }

  const bestWindow = scores.slice(bestStart, bestStart + windowSize)
  const best = bestWindow[0]
  const end = hourly[bestStart + windowSize] ?? hourly[hourly.length - 1]
  const score = Math.round(bestAverage)
  const reasons: string[] = []

  const avgRain = bestWindow.reduce((sum, item) => sum + item.precipitationProbability, 0) / bestWindow.length
  const avgTemp = bestWindow.reduce((sum, item) => sum + item.temperatureC, 0) / bestWindow.length
  const avgWind = hourly.slice(bestStart, bestStart + windowSize).reduce((sum, item) => sum + item.windSpeedKmh, 0) / bestWindow.length
  const aqi = airQuality?.usAqi ?? null

  if (avgRain <= 15) reasons.push('Low rain chance')
  else if (avgRain <= 40) reasons.push('Mostly dry')
  if (avgTemp >= 17 && avgTemp <= 26) reasons.push('Comfortable temperature')
  else if (avgTemp > 26) reasons.push('Warm — bring water')
  else reasons.push('Cooler — layer up')
  if (avgWind <= 20) reasons.push('Light winds')
  if (aqi != null && aqi <= 50) reasons.push('Clean air')
  if (bestWindow.some((item) => item.isDay)) reasons.push('Daylight hours')

  const kind: OutdoorRecommendation['kind'] = score >= 52 ? 'outdoor' : 'indoor'
  const localHour = getLocalHour(best.time)
  const partsOfDay = localHour < 12 ? 'morning' : localHour < 17 ? 'afternoon' : 'evening'

  return {
    kind,
    score,
    startTime: best.time,
    endTime: end?.time ?? null,
    title: kind === 'outdoor' ? 'A good window to get outside' : 'Better to stay cosy',
    description:
      kind === 'outdoor'
        ? `Conditions look best this ${partsOfDay}, with the strongest mix of comfort and low precipitation risk.`
        : 'Rain, wind or air quality make indoor plans the better call for now. Conditions improve later in the forecast.',
    reasons: reasons.slice(0, 4),
    hourly: scores.map((item) => ({ ...item, isCurrentHour: getLocalHour(item.time) === currentHour })) as HourScore[],
  }
}

/* ── WeatherAPI.com condition mapping ─────────────────────────────────── */

const WEATHER_API_TO_WMO: Record<number, number> = {
  1000: 0,
  1003: 2,
  1006: 3,
  1009: 3,
  1012: 45,
  1015: 45,
  1018: 45,
  1021: 45,
  1024: 45,
  1027: 45,
  1030: 45,
  1033: 45,
  1036: 45,
  1039: 45,
  1042: 45,
  1045: 45,
  1048: 48,
  1063: 61,
  1066: 71,
  1069: 71,
  1072: 66,
  1087: 95,
  1114: 71,
  1117: 75,
  1135: 45,
  1147: 48,
  1150: 51,
  1153: 53,
  1168: 56,
  1171: 57,
  1180: 61,
  1183: 63,
  1186: 65,
  1189: 65,
  1192: 65,
  1195: 65,
  1198: 66,
  1201: 67,
  1204: 71,
  1207: 73,
  1210: 71,
  1213: 73,
  1216: 75,
  1219: 75,
  1222: 75,
  1225: 75,
  1237: 77,
  1240: 80,
  1243: 81,
  1246: 82,
  1249: 85,
  1252: 86,
  1255: 71,
  1258: 73,
  1261: 75,
  1264: 75,
  1267: 95,
  1273: 95,
  1276: 95,
  1279: 95,
  1282: 95,
}

export function weatherApiCodeToWmo(code: number, text = ''): number {
  if (WEATHER_API_TO_WMO[code] != null) return WEATHER_API_TO_WMO[code]
  const normalized = text.toLowerCase()
  if (normalized.includes('thunder')) return 95
  if (normalized.includes('snow') || normalized.includes('blizzard')) return 73
  if (normalized.includes('sleet') || normalized.includes('freezing')) return 66
  if (normalized.includes('heavy rain')) return 65
  if (normalized.includes('rain') || normalized.includes('shower')) return 61
  if (normalized.includes('drizzle')) return 51
  if (normalized.includes('fog') || normalized.includes('mist')) return 45
  if (normalized.includes('overcast')) return 3
  if (normalized.includes('cloud')) return 2
  if (normalized.includes('sun') || normalized.includes('clear')) return 0
  return 3
}

export function severityRank(severity: WeatherAlert['severity']): number {
  return { minor: 1, moderate: 2, severe: 3, extreme: 4 }[severity]
}
