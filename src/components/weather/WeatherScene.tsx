import { Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { WeatherKind } from '@/types/weather'

interface WeatherSceneProps {
  kind: WeatherKind
  isDay: boolean
  code?: number
  accent?: string
  className?: string
}

const STARS = [
  { x: 8, y: 18, size: 2, delay: 0 },
  { x: 18, y: 6, size: 1.5, delay: 1.2 },
  { x: 30, y: 24, size: 2.5, delay: 2.1 },
  { x: 42, y: 10, size: 1.5, delay: 0.6 },
  { x: 55, y: 22, size: 1.5, delay: 3.2 },
  { x: 68, y: 8, size: 2, delay: 1.7 },
  { x: 78, y: 28, size: 1.5, delay: 2.8 },
  { x: 88, y: 14, size: 2, delay: 0.9 },
  { x: 94, y: 40, size: 1.5, delay: 2.4 },
  { x: 12, y: 42, size: 1.5, delay: 3.6 },
  { x: 24, y: 56, size: 1.5, delay: 1.5 },
  { x: 62, y: 46, size: 1.5, delay: 0.4 },
  { x: 84, y: 56, size: 2, delay: 3.9 },
  { x: 5, y: 68, size: 1.5, delay: 2.3 },
  { x: 72, y: 72, size: 1.5, delay: 1.1 },
]

const RAIN_DROPS = Array.from({ length: 12 }, (_, index) => ({
  left: 18 + ((index * 17) % 68),
  delay: (index % 6) * 0.22,
  duration: 1.25 + (index % 4) * 0.12,
  height: 18 + (index % 3) * 7,
}))

const SNOWFLAKES = Array.from({ length: 14 }, (_, index) => ({
  left: 14 + ((index * 19) % 72),
  delay: (index % 7) * 0.62,
  size: 3 + (index % 3),
  duration: 4.5 + (index % 4) * 0.5,
}))

/**
 * Layered, CSS-animated art that gives each weather condition its own mood.
 * Purely decorative — the parent card always carries the accessible text.
 */
export function WeatherScene({ kind, isDay, code = 0, accent, className }: WeatherSceneProps) {
  const isStorm = kind === 'storm'
  const isRain = kind === 'rain' || kind === 'drizzle'
  const isSnow = kind === 'snow'
  const isFog = kind === 'fog'
  const isCloudy = isRain || isSnow || isFog || isStorm || kind === 'cloudy'
  const showSun = isDay && (kind === 'clear' || code === 1 || code === 2)
  const showMoon = !isDay && (kind === 'clear' || code === 1 || code === 2)
  const isClear = kind === 'clear'

  return (
    <div className={cn('weather-scene pointer-events-none overflow-hidden', className)} aria-hidden="true">
      <div
        className="scene-aurora absolute"
        style={{ background: `radial-gradient(circle, ${accent ?? 'rgba(125,211,252,.4)'} 0%, transparent 68%)` }}
      />

      {!isDay && (
        <div className="absolute inset-0">
          {STARS.map((star, index) => (
            <span
              key={index}
              className="scene-star absolute rounded-full bg-white"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: star.size,
                height: star.size,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
          <span className="scene-meteor absolute" />
        </div>
      )}

      {showSun && (
        <div className="scene-sun-wrap absolute right-[8%] top-[9%]">
          <div className="scene-sun-rays absolute" />
          <div className="scene-sun" />
          <div className="scene-sun-haze absolute" />
        </div>
      )}

      {showMoon && (
        <div className="scene-moon-wrap absolute right-[11%] top-[8%]">
          <div className="scene-moon-glow absolute" />
          <div className="scene-moon" />
        </div>
      )}

      {isCloudy && (
        <div className="scene-cloud-field absolute inset-x-0 bottom-[8%] top-[28%]">
          <div className={cn('scene-cloud scene-cloud-back', isStorm && 'scene-cloud-dark')} />
          <div className={cn('scene-cloud scene-cloud-mid', isStorm && 'scene-cloud-dark')} />
          <div className={cn('scene-cloud scene-cloud-front', isStorm && 'scene-cloud-dark')} />
          {isCloudy && isDay && <div className="scene-cloud-highlight absolute" />}
        </div>
      )}

      {isClear && isDay && (
        <div className="scene-clear-orbits absolute right-[2%] top-[4%]">
          <span className="scene-orbit scene-orbit-one" />
          <span className="scene-orbit scene-orbit-two" />
        </div>
      )}

      {isRain &&
        RAIN_DROPS.map((drop, index) => (
          <span
            key={index}
            className="scene-rain absolute top-[52%] w-[1.5px] rounded-full bg-sky-100/65"
            style={{
              left: `${drop.left}%`,
              height: drop.height,
              animationDelay: `${drop.delay}s`,
              animationDuration: `${drop.duration}s`,
            }}
          />
        ))}

      {isSnow &&
        SNOWFLAKES.map((flake, index) => (
          <span
            key={index}
            className="scene-flake absolute top-[50%] rounded-full bg-white/80"
            style={{
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              animationDelay: `${flake.delay}s`,
              animationDuration: `${flake.duration}s`,
            }}
          />
        ))}

      {isFog && (
        <div className="absolute inset-x-[6%] top-[52%] space-y-5">
          <span className="scene-fog-band block h-[2px] rounded-full bg-white/30" />
          <span className="scene-fog-band scene-fog-band-delay block h-[2px] rounded-full bg-white/20" />
          <span className="scene-fog-band scene-fog-band-slow block h-[2px] rounded-full bg-white/16" />
        </div>
      )}

      {isStorm && (
        <Zap
          className="scene-lightning absolute right-[19%] top-[44%] h-24 w-24 text-amber-200"
          fill="currentColor"
          strokeWidth={1}
          aria-hidden="true"
        />
      )}

      {(isRain || isStorm) && <div className="scene-lightning-flash absolute inset-0 bg-white" />}
    </div>
  )
}
