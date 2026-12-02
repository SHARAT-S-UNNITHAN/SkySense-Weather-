import type { CSSProperties } from 'react'
import type { WeatherKind } from '@/types/weather'
import { getScenePalette } from '@/lib/scene'

interface WeatherBackdropProps {
  kind: WeatherKind
  isDay: boolean
  theme: 'light' | 'dark'
}

const STARS = Array.from({ length: 34 }, (_, index) => ({
  x: (index * 53 + 11) % 100,
  y: (index * 31 + 7) % 78,
  size: index % 4 === 0 ? 2.2 : 1.3,
  delay: (index % 8) * 0.45,
  opacity: 0.25 + (index % 5) * 0.12,
}))

/** Full-viewport atmosphere. It reacts to weather, daylight and colour mode. */
export function WeatherBackdrop({ kind, isDay, theme }: WeatherBackdropProps) {
  const palette = getScenePalette(kind, isDay, theme)
  const isNight = !isDay

  const style = {
    '--sky-a': palette.page[0],
    '--sky-b': palette.page[1],
    '--sky-c': palette.page[2],
  } as CSSProperties

  return (
    <div className="weather-backdrop fixed inset-0 -z-10 overflow-hidden" style={style} aria-hidden="true">
      <div className="backdrop-base absolute inset-0" />
      <div
        className="backdrop-orb backdrop-orb-a absolute -right-[12%] -top-[26%] h-[70vmax] w-[70vmax] rounded-full blur-[130px]"
        style={{ background: palette.glowPrimary }}
      />
      <div
        className="backdrop-orb backdrop-orb-b absolute -bottom-[32%] -left-[18%] h-[62vmax] w-[62vmax] rounded-full blur-[150px]"
        style={{ background: palette.glowSecondary }}
      />
      <div
        className="backdrop-orb backdrop-orb-c absolute -left-[10%] top-[28%] h-[30vmax] w-[30vmax] rounded-full blur-[100px] opacity-50"
        style={{ background: palette.glowPrimary }}
      />

      {isNight && (
        <div className="absolute inset-0">
          {STARS.map((star, index) => (
            <span
              key={index}
              className="backdrop-star absolute rounded-full bg-white"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: star.size,
                height: star.size,
                opacity: star.opacity,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      {(kind === 'rain' || kind === 'drizzle' || kind === 'storm') && (
        <div className="backdrop-rain absolute inset-0 opacity-[0.22]">
          {Array.from({ length: 18 }, (_, index) => (
            <span
              key={index}
              className="backdrop-rain-line absolute"
              style={{
                left: `${(index * 23 + 3) % 100}%`,
                animationDelay: `${(index % 6) * 0.38}s`,
                animationDuration: `${1.2 + (index % 4) * 0.18}s`,
              }}
            />
          ))}
        </div>
      )}

      {(kind === 'snow' || kind === 'fog') && (
        <div className="backdrop-snow absolute inset-0 opacity-30">
          {Array.from({ length: 20 }, (_, index) => (
            <span
              key={index}
              className="backdrop-flake absolute rounded-full bg-white"
              style={{
                left: `${(index * 29 + 7) % 100}%`,
                top: `${(index * 19) % 90}%`,
                width: 2 + (index % 3),
                height: 2 + (index % 3),
                animationDelay: `${(index % 7) * 0.75}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="backdrop-grain absolute inset-0" />
      <div className="backdrop-vignette absolute inset-0" />
    </div>
  )
}
