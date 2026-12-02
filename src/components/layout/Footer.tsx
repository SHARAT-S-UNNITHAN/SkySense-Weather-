import { CloudSun, Github, Radio, ShieldCheck } from 'lucide-react'
import type { WeatherData } from '@/types/weather'
import { formatUpdatedAgo } from '@/lib/format'

export function Footer({ data, now }: { data: WeatherData; now: number }) {
  return (
    <footer className="mt-8 border-t border-[var(--border)] pb-8 pt-6 md:mt-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <img src="/favicon.svg" alt="" width={32} height={32} className="mt-0.5 h-8 w-8 rounded-[10px]" />
          <div>
            <p className="text-[14px] font-extrabold tracking-[-0.035em] text-[var(--text)]">
              Sky<span className="text-[var(--accent)]">Sense</span>
            </p>
            <p className="mt-1 max-w-xs text-[10.5px] leading-relaxed text-[var(--muted)]">
              Weather, beautifully clear. Accurate forecasts, live radar and thoughtful recommendations.
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-[var(--muted)]">
              <span className="inline-flex items-center gap-1">
                <Radio className="h-2.5 w-2.5" aria-hidden="true" />
                {data.source}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                {data.confidence.level} confidence
              </span>
              <span>{formatUpdatedAgo(data.fetchedAt, now)}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[10.5px] sm:flex sm:flex-wrap sm:gap-x-6">
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--muted)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            Open-Meteo
          </a>
          <a
            href="https://www.rainviewer.com/"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--muted)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            RainViewer
          </a>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--muted)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            OpenStreetMap
          </a>
          <a
            href="https://www.esri.com/en-us/arcgis/products/arcgis-online/basemaps"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--muted)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            Esri
          </a>
          <a
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[var(--muted)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Github className="h-3 w-3" aria-hidden="true" />
            Source
          </a>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 border-t border-[var(--border)] pt-4 text-[9.5px] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-1.5">
          <CloudSun className="h-3 w-3" aria-hidden="true" />
          Designed & built with care by <span className="font-semibold text-[var(--text-soft)]">Sharat S Unnithan</span>
        </p>
        <p>© 2026 SkySense · Forecasts are guidance, not emergency alerts.</p>
      </div>
    </footer>
  )
}
