import { motion } from 'framer-motion'
import { AlertTriangle, CloudRain, Snowflake, Sun, Wind } from 'lucide-react'
import type { WeatherAlert } from '@/types/weather'
import { cn } from '@/lib/cn'

interface AlertsBannerProps {
  alerts: WeatherAlert[]
}

const severityStyles: Record<WeatherAlert['severity'], string> = {
  minor: 'border-sky-400/25 bg-sky-400/[0.07] text-sky-300',
  moderate: 'border-amber-400/25 bg-amber-400/[0.07] text-amber-300',
  severe: 'border-rose-400/30 bg-rose-400/[0.08] text-rose-300',
  extreme: 'border-rose-500/40 bg-rose-500/[0.11] text-rose-200',
}

function alertIcon(id: string) {
  if (id.includes('wind')) return Wind
  if (id.includes('rain') || id.includes('thunder')) return CloudRain
  if (id.includes('snow') || id.includes('cold')) return Snowflake
  if (id.includes('heat') || id.includes('uv')) return Sun
  return AlertTriangle
}

export function AlertsBanner({ alerts }: AlertsBannerProps) {
  if (!alerts.length) return null

  return (
    <div className={cn('mb-4 grid gap-2.5 md:mb-5', alerts.length > 1 ? 'lg:grid-cols-2' : '')}>
      {alerts.slice(0, 2).map((alert, index) => {
        const Icon = alertIcon(alert.id)
        const severe = alert.severity === 'severe' || alert.severity === 'extreme'
        return (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            role={severe ? 'alert' : 'status'}
            className={cn(
              'flex items-start gap-3 rounded-[18px] border px-4 py-3 backdrop-blur-xl',
              severityStyles[alert.severity],
            )}
          >
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.06]">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-[12px] font-bold text-[var(--text)]">{alert.title}</p>
                <span className="rounded-full border border-white/20 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.12em]">
                  {alert.source === 'WeatherAPI.com' ? 'Official' : 'SkySense advisory'}
                </span>
              </div>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-[var(--text-soft)] opacity-80">{alert.description}</p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
