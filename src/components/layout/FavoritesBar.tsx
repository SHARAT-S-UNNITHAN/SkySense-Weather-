import { motion } from 'framer-motion'
import { MapPin, Star, X } from 'lucide-react'
import type { Location } from '@/types/weather'
import { useSettings } from '@/context/SettingsContext'
import { getCountryFlag } from '@/lib/format'
import { cn } from '@/lib/cn'

interface FavoritesBarProps {
  onSelect: (location: Location) => void
}

/** A quick-switch row for the places a person checks most often. */
export function FavoritesBar({ onSelect }: FavoritesBarProps) {
  const { favorites, activeLocation, removeFavorite } = useSettings()

  if (!favorites.length) {
    return (
      <div className="mb-4 flex items-center gap-2.5 px-1 text-[11.5px] text-[var(--muted)] md:mb-5">
        <span className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-amber-300">
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <p>
          <span className="font-semibold text-[var(--text-soft)]">Save your places.</span>{' '}
          Tap the star on a forecast to pin it here.
        </p>
      </div>
    )
  }

  return (
    <div className="mb-4 flex items-center gap-3 md:mb-5">
      <span className="hidden shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)] sm:flex">
        <Star className="h-3 w-3 text-amber-300" aria-hidden="true" />
        Saved
      </span>
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
        {favorites.map((favorite) => {
          const active =
            favorite.id === activeLocation.id ||
            (Math.abs(favorite.latitude - activeLocation.latitude) < 0.01 &&
              Math.abs(favorite.longitude - activeLocation.longitude) < 0.01)

          return (
            <motion.div
              layout
              key={favorite.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                'group flex h-8 shrink-0 items-center rounded-full border pl-3 pr-1 transition-colors',
                active
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--border-strong)]',
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(favorite)}
                aria-label={`Show weather for ${favorite.name}`}
                aria-current={active ? 'true' : undefined}
                className="flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--text-soft)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {favorite.countryCode ? (
                  <span className="text-[11px]" aria-hidden="true">
                    {getCountryFlag(favorite.countryCode)}
                  </span>
                ) : (
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                )}
                {favorite.name}
              </button>
              <button
                type="button"
                onClick={() => removeFavorite(favorite.id)}
                aria-label={`Remove ${favorite.name} from saved places`}
                className="ml-1.5 grid h-5 w-5 place-items-center rounded-full text-[var(--muted)] opacity-60 transition hover:bg-white/10 hover:text-rose-300 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:opacity-0 sm:group-hover:opacity-100"
              >
                <X className="h-2.5 w-2.5" aria-hidden="true" />
              </button>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
