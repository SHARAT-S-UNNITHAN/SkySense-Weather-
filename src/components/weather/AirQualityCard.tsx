import { motion } from 'framer-motion'
import { Leaf, Wind } from 'lucide-react'
import type { AirQualityData } from '@/types/weather'
import { getAqiInfo } from '@/lib/weather'
import { GlassCard, CardHeader } from '@/components/ui/GlassCard'

interface AirQualityCardProps {
  airQuality: AirQualityData | null
  source: string
}

const RADIUS = 38
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function AirQualityCard({ airQuality, source }: AirQualityCardProps) {
  const info = getAqiInfo(airQuality?.usAqi)
  const aqi = airQuality?.usAqi ?? 0
  const progress = Math.min(aqi / 300, 1)
  const dashOffset = CIRCUMFERENCE * (1 - progress)
  const hasData = airQuality?.usAqi != null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.13, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <GlassCard className="flex h-full flex-col overflow-hidden p-5">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: `${info.color}22` }}
          aria-hidden="true"
        />
        <CardHeader
          eyebrow="Atmosphere"
          title="Air quality"
          action={
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold"
              style={{
                color: info.color,
                borderColor: `${info.color}33`,
                backgroundColor: `${info.color}14`,
              }}
            >
              <Leaf className="h-3 w-3" aria-hidden="true" />
              {info.shortLabel}
            </span>
          }
        />

        <div className="mt-4 flex flex-1 items-center gap-4">
          <div className="relative grid h-[94px] w-[94px] shrink-0 place-items-center">
            <svg viewBox="0 0 96 96" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="48" cy="48" r={RADIUS} fill="none" stroke="var(--surface-3)" strokeWidth="7" />
              <circle
                cx="48"
                cy="48"
                r={RADIUS}
                fill="none"
                stroke={info.color}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={hasData ? dashOffset : CIRCUMFERENCE}
                className="aqi-ring"
              />
            </svg>
            <div className="text-center">
              <p className="text-[28px] font-extrabold leading-none tracking-[-0.06em] text-[var(--text)] tabular-nums">
                {hasData ? aqi : '—'}
              </p>
              <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">US AQI</p>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold leading-snug text-[var(--text)]">{info.label}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{info.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="air-chip">
                PM2.5 <b>{airQuality?.pm25 != null ? airQuality.pm25.toFixed(1) : '—'}</b>
              </span>
              <span className="air-chip">
                PM10 <b>{airQuality?.pm10 != null ? airQuality.pm10.toFixed(1) : '—'}</b>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[9.5px] font-medium text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Wind className="h-3 w-3" aria-hidden="true" />
            µg/m³ pollutants
          </span>
          <span>{source}</span>
        </div>
      </GlassCard>
    </motion.div>
  )
}
