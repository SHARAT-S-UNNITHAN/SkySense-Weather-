import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Download, Loader2, Share2, X } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { useBodyScrollLock } from '@/hooks/useDom'
import { useToast } from '@/context/ToastContext'
import { useSettings } from '@/context/SettingsContext'
import { getScenePalette } from '@/lib/scene'
import {
  formatLongDate,
  formatLocalClock,
  formatTemperature,
  getCountryFlag,
} from '@/lib/format'
import { getWeatherInfo } from '@/lib/weather'
import { WeatherIcon } from '@/components/weather/WeatherIcon'

interface ShareModalProps {
  open: boolean
  onClose: () => void
  data: WeatherData
}

export function ShareModal({ open, onClose, data }: ShareModalProps) {
  const { units, resolvedTheme } = useSettings()
  const { showToast } = useToast()
  const cardRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return
    setCopied(false)
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 60)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const info = getWeatherInfo(data.current.weatherCode)
  const palette = getScenePalette(info.kind, data.current.isDay, resolvedTheme)
  const temp = formatTemperature(data.current.temperatureC, units.temperature, { withUnit: true })
  const feelsLike = formatTemperature(data.current.feelsLikeC, units.temperature)
  const high = formatTemperature(data.daily[0]?.temperatureMaxC, units.temperature)
  const low = formatTemperature(data.daily[0]?.temperatureMinC, units.temperature)
  const shareText = `${data.location.name}: ${temp}, ${info.label.toLowerCase()}, feels like ${feelsLike}. High ${high} / low ${low}. Forecast by SkySense.`

  const copyText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${window.location.href}`)
      setCopied(true)
      showToast('Forecast copied to clipboard')
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      showToast('Could not copy automatically. Try saving the card instead.', 'error')
    }
  }, [shareText, showToast])

  const share = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${data.location.name} weather · SkySense`,
          text: shareText,
          url: window.location.href,
        })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copyText()
  }, [copyText, data.location.name, shareText])

  const saveImage = useCallback(async () => {
    if (!cardRef.current) return
    setIsSaving(true)
    try {
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2.2,
        cacheBust: true,
        backgroundColor: palette.hero[0],
        style: { borderRadius: '0px' },
      })
      const link = document.createElement('a')
      link.download = `skysense-${data.location.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
      link.href = dataUrl
      link.click()
      showToast('Weather card saved as an image')
    } catch {
      showToast('The image could not be created. Please try again.', 'error')
    } finally {
      setIsSaving(false)
    }
  }, [data.location.name, palette.hero, showToast])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="share-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110] grid place-items-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="my-auto w-full max-w-[420px] rounded-[28px] border border-white/10 bg-[var(--popover)] p-4 shadow-[0_40px_100px_-24px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 id="share-title" className="text-[16px] font-bold tracking-tight text-[var(--text)]">
                  Share this forecast
                </h2>
                <p className="mt-0.5 text-[11px] text-[var(--muted)]">A little slice of sky, ready to send.</p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                aria-label="Close share dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              ref={cardRef}
              className="relative overflow-hidden rounded-[22px] p-5 text-white"
              style={{
                background: `linear-gradient(135deg, ${palette.hero[0]} 0%, ${palette.hero[1]} 52%, ${palette.hero[2]} 100%)`,
                width: '100%',
              }}
            >
              <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full blur-2xl" style={{ backgroundColor: palette.heroGlow }} aria-hidden="true" />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(3,10,21,0.46) 0%, rgba(3,10,21,0.2) 58%, rgba(3,10,21,0.44) 100%)',
                }}
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img src="/favicon.svg" alt="" width={22} height={22} className="rounded-[7px]" />
                  <span className="text-[12px] font-extrabold tracking-[-0.03em]">SkySense</span>
                </div>
                <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-white/85">
                  {data.timezoneAbbreviation}
                </span>
              </div>

              <div className="relative mt-8 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.13em] text-white/80">
                    {getCountryFlag(data.location.countryCode)} {data.location.country || 'Local forecast'}
                  </p>
                  <h3 className="mt-1 truncate text-[25px] font-extrabold tracking-[-0.045em]">{data.location.name}</h3>
                  <p className="mt-0.5 text-[9.5px] font-medium text-white/80">
                    {formatLongDate(data.current.time)} · {formatLocalClock(data.current.time)}
                  </p>
                </div>
                <WeatherIcon code={data.current.weatherCode} isDay={data.current.isDay} size={44} />
              </div>

              <div className="relative mt-5 flex items-end gap-3">
                <p className="text-[64px] font-[260] leading-[0.8] tracking-[-0.09em]">{temp.replace(/[CF]$/, '')}</p>
                <div className="mb-0.5">
                  <p className="text-[13px] font-bold">{info.label}</p>
                  <p className="mt-1 text-[10px] font-medium text-white/80">Feels like {feelsLike}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-white/80">
                    H {high} · L {low}
                  </p>
                </div>
              </div>

              <div className="relative mt-6 flex items-center justify-between border-t border-white/15 pt-3 text-[8.5px] font-semibold text-white/80">
                <span>Data by {data.source}</span>
                <span className="uppercase tracking-[0.13em]">skysense.app</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void share()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--text)] px-3 py-2.5 text-[12px] font-bold text-[var(--bg-base)] transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share
              </button>
              <button
                type="button"
                onClick={() => void copyText()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-[12px] font-bold text-[var(--text)] transition hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy text'}
              </button>
              <button
                type="button"
                onClick={() => void saveImage()}
                disabled={isSaving}
                className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-[12px] font-bold text-[var(--text)] transition hover:border-[var(--border-strong)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Download className="h-3.5 w-3.5" aria-hidden="true" />}
                {isSaving ? 'Creating image…' : 'Save weather card as image'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
