import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import type { WeatherKind } from '@/types/weather'
import { getWeatherInfo } from '@/lib/weather'

interface WeatherIconProps {
  code: number
  isDay?: boolean
  size?: number
  className?: string
  animated?: boolean
  label?: string
}

function pickIcon(kind: WeatherKind, code: number, isDay: boolean): LucideIcon {
  if (kind === 'storm') return CloudLightning
  if (kind === 'snow') return CloudSnow
  if (kind === 'rain') return CloudRain
  if (kind === 'drizzle') return CloudDrizzle
  if (kind === 'fog') return CloudFog
  if (code === 0) return isDay ? Sun : Moon
  if (code === 1 || code === 2) return isDay ? CloudSun : CloudMoon
  return Cloud
}

function iconColor(kind: WeatherKind, isDay: boolean): string {
  switch (kind) {
    case 'clear':
      return isDay ? '#fbbf24' : '#c7d2fe'
    case 'storm':
      return '#c4b5fd'
    case 'rain':
    case 'drizzle':
      return '#7dd3fc'
    case 'snow':
      return '#e0f2fe'
    case 'fog':
      return '#cbd5e1'
    default:
      return isDay ? '#dbe7f4' : '#aebfd6'
  }
}

/** Compact, consistently coloured weather glyph used across cards. */
export function WeatherIcon({
  code,
  isDay = true,
  size = 24,
  className,
  animated = false,
  label,
}: WeatherIconProps) {
  const info = getWeatherInfo(code)
  const Icon = pickIcon(info.kind, code, isDay)
  const color = iconColor(info.kind, isDay)

  return (
    <Icon
      width={size}
      height={size}
      strokeWidth={1.65}
      className={cn('shrink-0', animated && 'animate-float', className)}
      style={{ color }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  )
}
