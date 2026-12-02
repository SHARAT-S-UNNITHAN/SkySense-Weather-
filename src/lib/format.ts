import type { PrecipUnit, TemperatureUnit, WindUnit } from '@/types/weather'

const KM_TO_MILES = 0.621371
const MM_TO_INCHES = 0.0254

const locale = typeof navigator !== 'undefined' ? navigator.language || 'en-US' : 'en-US'
const hour12 = (() => {
  try {
    return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ?? true
  } catch {
    return true
  }
})()

export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  return unit === 'f' ? celsius * 1.8 + 32 : celsius
}

export function formatTemperature(
  celsius: number | null | undefined,
  unit: TemperatureUnit,
  options: { withUnit?: boolean; decimals?: number } = {},
): string {
  if (celsius == null || !Number.isFinite(celsius)) return '—'
  const { withUnit = false, decimals = 0 } = options
  const value = convertTemperature(celsius, unit)
  const rounded = decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value)
  return `${rounded}°${withUnit ? (unit === 'f' ? 'F' : 'C') : ''}`
}

export function formatWind(
  kmh: number | null | undefined,
  unit: WindUnit,
  options: { withUnit?: boolean; decimals?: number } = {},
): string {
  if (kmh == null || !Number.isFinite(kmh)) return '—'
  const { withUnit = true, decimals = 0 } = options
  const value = unit === 'mph' ? kmh * KM_TO_MILES : kmh
  const rounded = decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value)
  return `${rounded}${withUnit ? ` ${unit === 'mph' ? 'mph' : 'km/h'}` : ''}`
}

export function formatVisibility(
  km: number | null | undefined,
  unit: WindUnit,
  withUnit = true,
): string {
  if (km == null || !Number.isFinite(km)) return '—'
  if (unit === 'mph') {
    const miles = km * KM_TO_MILES
    return `${miles < 10 ? miles.toFixed(1) : Math.round(miles)}${withUnit ? ' mi' : ''}`
  }
  return `${km < 10 ? km.toFixed(1) : Math.round(km)}${withUnit ? ' km' : ''}`
}

export function formatPrecipitation(
  mm: number | null | undefined,
  unit: PrecipUnit,
  options: { withUnit?: boolean } = {},
): string {
  if (mm == null || !Number.isFinite(mm)) return '—'
  const { withUnit = true } = options
  if (unit === 'in') {
    const inches = mm * MM_TO_INCHES
    const display = inches > 0 && inches < 0.01 ? '<0.01' : inches.toFixed(inches >= 1 ? 1 : 2)
    return `${display}${withUnit ? ' in' : ''}`
  }
  const display = mm > 0 && mm < 0.1 ? '<0.1' : mm.toFixed(mm >= 10 ? 0 : 1)
  return `${display}${withUnit ? ' mm' : ''}`
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—'
  return `${Math.round(value)}%`
}

export function formatPressure(hpa: number | null | undefined): string {
  if (hpa == null || !Number.isFinite(hpa)) return '—'
  return `${Math.round(hpa)} hPa`
}

export function formatPopulation(population?: number): string | null {
  if (!population) return null
  if (population >= 1_000_000) return `${(population / 1_000_000).toFixed(population >= 10_000_000 ? 0 : 1)}M people`
  if (population >= 1_000) return `${Math.round(population / 1_000)}K people`
  return `${population} people`
}

/* ── Time helpers ─────────────────────────────────────────────────────── */

/**
 * Open-Meteo returns wall-clock times for the target location (no offset).
 * We parse them as UTC and format in UTC so the rendered clock stays in the
 * city's timezone regardless of where the visitor is.
 */
export function wallClockDate(iso: string): Date {
  if (!iso) return new Date(Number.NaN)
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(iso)) return new Date(iso)
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date(`${iso}T00:00:00Z`)
  if (iso.length === 16) return new Date(`${iso}:00Z`)
  if (iso.length === 19) return new Date(`${iso}Z`)
  return new Date(iso)
}

export function formatHour(iso: string, options: { compact?: boolean } = {}): string {
  const date = wallClockDate(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, {
    hour: options.compact ? 'numeric' : '2-digit',
    minute: options.compact ? undefined : '2-digit',
    hour12,
    timeZone: 'UTC',
  }).format(date)
}

export function formatTime(iso: string): string {
  const date = wallClockDate(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12,
    timeZone: 'UTC',
  }).format(date)
}

export function formatWeekdayShort(isoDate: string): string {
  const date = wallClockDate(isoDate)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(date)
}

export function formatMonthDay(isoDate: string): string {
  const date = wallClockDate(isoDate)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date)
}

export function formatLongDate(iso: string): string {
  const date = wallClockDate(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function formatLocalClock(iso: string): string {
  const date = wallClockDate(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12,
    timeZone: 'UTC',
  }).format(date)
}

export function addDaysToDate(isoDate: string, days: number): string {
  const date = wallClockDate(isoDate)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function formatForecastDay(isoDate: string, currentDate: string): string {
  if (isoDate === currentDate) return 'Today'
  if (isoDate === addDaysToDate(currentDate, 1)) return 'Tomorrow'
  return formatWeekdayShort(isoDate)
}

export function formatUpdatedAgo(fetchedAtIso: string, now = Date.now()): string {
  const fetched = new Date(fetchedAtIso).getTime()
  if (!Number.isFinite(fetched)) return 'Updated recently'
  const minutes = Math.max(0, Math.floor((now - fetched) / 60_000))
  if (minutes < 1) return 'Updated just now'
  if (minutes === 1) return 'Updated 1 min ago'
  if (minutes < 60) return `Updated ${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours === 1) return 'Updated 1 hr ago'
  if (hours < 24) return `Updated ${hours} hrs ago`
  return `Updated ${Math.floor(hours / 24)}d ago`
}

export function formatEpochTime(epochMs: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12,
      timeZone,
    }).format(new Date(epochMs))
  } catch {
    return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', hour12 }).format(new Date(epochMs))
  }
}

export function getLocalHour(iso: string): number {
  const match = iso.match(/T(\d{2}):/)
  return match ? Number(match[1]) : 0
}

export function formatHourRange(startIso: string, endIso: string): string {
  return `${formatHour(startIso, { compact: true })} – ${formatHour(endIso, { compact: true })}`
}

export function isSameLocalHour(a: string, b: string): boolean {
  return a.slice(0, 13) === b.slice(0, 13)
}

export function getCountryFlag(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return ''
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}
