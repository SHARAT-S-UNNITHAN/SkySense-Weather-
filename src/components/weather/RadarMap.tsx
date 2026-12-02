import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Circle, CircleMarker, MapContainer, TileLayer, useMap } from 'react-leaflet'
import { CloudOff, Loader2, Minus, Pause, Play, Plus } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import { useSettings } from '@/context/SettingsContext'
import { formatEpochTime } from '@/lib/format'
import { cn } from '@/lib/cn'

interface RainViewerFrame {
  time: number
  path: string
}

interface RainViewerResponse {
  host: string
  radar?: {
    past?: RainViewerFrame[]
    nowcast?: RainViewerFrame[]
  }
}

interface RadarMapProps {
  latitude: number
  longitude: number
  timezone: string
}

interface RadarFrame extends RainViewerFrame {
  isForecast: boolean
}

async function fetchRadarFrames(signal: AbortSignal): Promise<RainViewerResponse> {
  const response = await fetch('https://api.rainviewer.com/public/weather-maps.json', { signal })
  if (!response.ok) throw new Error('Radar feed unavailable')
  return (await response.json()) as RainViewerResponse
}

function MapController({ latitude, longitude }: { latitude: number; longitude: number }) {
  const map = useMap()

  useEffect(() => {
    map.flyTo([latitude, longitude], map.getZoom(), { duration: 0.8 })
  }, [latitude, longitude, map])

  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 200)
    return () => window.clearTimeout(timer)
  }, [map])

  return null
}

function ZoomControls() {
  const map = useMap()
  return (
    <div className="absolute right-2.5 top-2.5 z-[800] overflow-hidden rounded-xl border border-white/15 bg-slate-950/60 shadow-lg backdrop-blur-md">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom radar in"
        className="grid h-8 w-8 place-items-center text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <div className="mx-2 h-px bg-white/10" />
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom radar out"
        className="grid h-8 w-8 place-items-center text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}

export default function RadarMap({ latitude, longitude, timezone }: RadarMapProps) {
  const { resolvedTheme } = useSettings()
  const [isPlaying, setIsPlaying] = useState(true)
  const [frameIndex, setFrameIndex] = useState(0)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['radar-frames'],
    queryFn: ({ signal }) => fetchRadarFrames(signal),
    staleTime: 4 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 1,
  })

  const frames = useMemo<RadarFrame[]>(() => {
    if (!data?.radar) return []
    const past = (data.radar.past ?? []).slice(-7).map((frame) => ({ ...frame, isForecast: false }))
    const nowcast = (data.radar.nowcast ?? []).slice(0, 3).map((frame) => ({ ...frame, isForecast: true }))
    return [...past, ...nowcast]
  }, [data])

  useEffect(() => {
    if (!frames.length) return
    setFrameIndex(Math.max(0, frames.length - 1))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setIsPlaying(!reduced)
  }, [frames.length])

  useEffect(() => {
    if (!isPlaying || frames.length < 2) return
    const timer = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % frames.length)
    }, 700)
    return () => window.clearInterval(timer)
  }, [frames.length, isPlaying])

  const activeFrame = frames[Math.min(frameIndex, Math.max(0, frames.length - 1))]
  const host = data?.host ?? 'https://tilecache.rainviewer.com'
  // Esri's canvas basemaps are key-free, retina-friendly and stay legible
  // beneath the semi-transparent RainViewer radar tiles.
  const mapTiles =
    resolvedTheme === 'dark'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'

  return (
    <div className="absolute inset-0 h-full w-full">
      <MapContainer
        center={[latitude, longitude]}
        zoom={7}
        minZoom={3}
        maxZoom={11}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <MapController latitude={latitude} longitude={longitude} />
        <TileLayer
          url={mapTiles}
          maxZoom={16}
          attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a>'
        />
        {frames.map((frame, index) => (
          <TileLayer
            key={frame.path}
            url={`${host}${frame.path}/256/{z}/{x}/{y}/4/1_1.png`}
            opacity={index === frameIndex ? (frame.isForecast ? 0.55 : 0.72) : 0}
            zIndex={index === frameIndex ? 20 : 10}
            tileSize={256}
          />
        ))}
        <Circle
          center={[latitude, longitude]}
          radius={9000}
          pathOptions={{
            color: '#7dd3fc',
            weight: 1,
            opacity: 0.45,
            fillColor: '#38bdf8',
            fillOpacity: 0.06,
          }}
        />
        <CircleMarker
          center={[latitude, longitude]}
          radius={5}
          pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#38bdf8', fillOpacity: 1 }}
        />
        <ZoomControls />
      </MapContainer>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[750] flex items-start justify-between p-3">
        <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/55 px-2.5 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/80 backdrop-blur-md">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
          </span>
          Precipitation
        </div>
        {activeFrame && (
          <div className="rounded-full border border-white/15 bg-slate-950/55 px-2.5 py-1.5 text-[9.5px] font-bold text-white/75 backdrop-blur-md">
            {formatEpochTime(activeFrame.time * 1000, timezone)}
            <span className="ml-1.5 text-cyan-300">{activeFrame.isForecast ? 'forecast' : 'observed'}</span>
          </div>
        )}
      </div>

      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-[800] flex items-center gap-2.5 rounded-[14px] border border-white/12 bg-slate-950/60 p-2 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setIsPlaying((current) => !current)}
          aria-label={isPlaying ? 'Pause radar animation' : 'Play radar animation'}
          disabled={frames.length < 2}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-slate-950 transition hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.12em] text-white/55">
            <span>{isLoading ? 'Loading radar' : `${frames.length} frames`}</span>
            <span>{isPlaying ? 'Playing' : 'Paused'}</span>
          </div>
          <div className="mt-1.5 flex gap-1">
            {frames.map((frame, index) => (
              <button
                key={frame.path}
                type="button"
                onClick={() => {
                  setFrameIndex(index)
                  setIsPlaying(false)
                }}
                aria-label={`Show radar frame ${index + 1} of ${frames.length}`}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300',
                  index === frameIndex
                    ? 'bg-cyan-300'
                    : frame.isForecast
                      ? 'bg-white/20 hover:bg-white/40'
                      : 'bg-white/25 hover:bg-white/45',
                )}
              />
            ))}
            {!frames.length && <span className="h-1.5 flex-1 rounded-full bg-white/10" />}
          </div>
        </div>

        {isLoading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-white/60" aria-hidden="true" />}
      </div>

      {isError && (
        <div className="absolute inset-0 z-[760] grid place-items-center bg-slate-950/35 backdrop-blur-[1px]">
          <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-slate-950/70 px-5 py-4 text-center">
            <CloudOff className="mb-2 h-5 w-5 text-white/60" aria-hidden="true" />
            <p className="text-[12px] font-bold text-white">Radar layer unavailable</p>
            <p className="mt-0.5 text-[10px] text-white/55">The map will return when the feed reconnects.</p>
          </div>
        </div>
      )}
    </div>
  )
}
