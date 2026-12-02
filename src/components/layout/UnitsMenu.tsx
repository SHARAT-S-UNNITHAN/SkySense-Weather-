import { useRef, useState } from 'react'
import { Check, ChevronDown, Droplets, Palette, Settings2, Thermometer, Wind } from 'lucide-react'
import { useSettings } from '@/context/SettingsContext'
import { useClickOutside } from '@/hooks/useDom'
import { cn } from '@/lib/cn'
import type { PrecipUnit, TemperatureUnit, WindUnit } from '@/types/weather'

type Option<T extends string> = { value: T; label: string }

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">{label}</p>
      <div
        role="radiogroup"
        aria-label={label}
        className={cn(
          'grid gap-1 rounded-[13px] border border-[var(--border)] bg-[var(--surface-2)] p-1',
          options.length === 2 ? 'grid-cols-2' : 'grid-cols-3',
        )}
      >
        {options.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={cn(
                'relative rounded-[9px] px-2 py-1.5 text-[11.5px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                active
                  ? 'bg-[var(--text)] text-[var(--bg-base)] shadow-sm'
                  : 'text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--text)]',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function UnitsMenu() {
  const { units, setUnits, themeMode, setThemeMode } = useSettings()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, () => setOpen(false), open)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Units and appearance"
        className={cn('header-control h-10 px-2.5 sm:px-3', open && 'header-control-active')}
      >
        <Settings2 className="h-[17px] w-[17px]" aria-hidden="true" />
        <span className="hidden text-[11.5px] font-bold tracking-tight text-[var(--text-soft)] sm:inline">
          °{units.temperature.toUpperCase()} · {units.wind === 'mph' ? 'mph' : 'km/h'}
        </span>
        <ChevronDown
          className={cn('hidden h-3 w-3 text-[var(--muted)] transition-transform sm:block', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Units and appearance"
          className="absolute right-0 top-[calc(100%+10px)] z-[80] w-[292px] rounded-[22px] border border-[var(--border-strong)] bg-[var(--popover)] p-4 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-[var(--text)]">Units & appearance</h2>
            <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.13em] text-[var(--muted)]">
              Live
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-orange-400/10 text-orange-300">
                <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <Segmented<TemperatureUnit>
                  label="Temperature"
                  value={units.temperature}
                  options={[
                    { value: 'c', label: '°C' },
                    { value: 'f', label: '°F' },
                  ]}
                  onChange={(temperature) => setUnits({ temperature })}
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="mt-5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-sky-400/10 text-sky-300">
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <Segmented<WindUnit>
                  label="Wind speed"
                  value={units.wind}
                  options={[
                    { value: 'kmh', label: 'km/h' },
                    { value: 'mph', label: 'mph' },
                  ]}
                  onChange={(wind) => setUnits({ wind })}
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="mt-5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300">
                <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <Segmented<PrecipUnit>
                  label="Precipitation"
                  value={units.precipitation}
                  options={[
                    { value: 'mm', label: 'Millimetres' },
                    { value: 'in', label: 'Inches' },
                  ]}
                  onChange={(precipitation) => setUnits({ precipitation })}
                />
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <div className="flex items-start gap-2.5">
                <span className="mt-5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-400/10 text-violet-300">
                  <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <Segmented<'light' | 'dark' | 'system'>
                    label="Appearance"
                    value={themeMode}
                    options={[
                      { value: 'light', label: 'Light' },
                      { value: 'dark', label: 'Dark' },
                      { value: 'system', label: 'Auto' },
                    ]}
                    onChange={setThemeMode}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[10.5px] text-[var(--muted)]">
            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            Preferences save automatically on this device.
          </div>
        </div>
      )}
    </div>
  )
}
