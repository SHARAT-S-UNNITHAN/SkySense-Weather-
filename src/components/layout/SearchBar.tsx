import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  Clock3,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react'
import type { GeocodingResult } from '@/types/weather'
import { useDebouncedValue } from '@/hooks/useTiming'
import { useGeocoding } from '@/hooks/useWeather'
import { useClickOutside } from '@/hooks/useDom'
import { useSettings } from '@/context/SettingsContext'
import { cn } from '@/lib/cn'
import { getCountryFlag, formatPopulation } from '@/lib/format'

interface SearchBarProps {
  onSelect: (location: GeocodingResult) => void
  onLocate: () => Promise<void>
  isLocating: boolean
}

type SearchOption =
  | { type: 'locate'; key: string; label: string }
  | { type: 'result'; key: string; result: GeocodingResult }

export function SearchBar({ onSelect, onLocate, isLocating }: SearchBarProps) {
  const { favorites } = useSettings()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const debouncedQuery = useDebouncedValue(query, 240)
  const { data: results, isFetching, isError } = useGeocoding(debouncedQuery)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  useClickOutside(containerRef, () => setOpen(false), open)

  const showLocateOption = open
  const visibleResults = query.trim().length >= 2 ? (results ?? []) : []
  const showSavedSuggestions = open && query.trim().length < 2 && favorites.length > 0

  const suggestionResults = showSavedSuggestions ? favorites.slice(0, 3) : visibleResults
  const options: SearchOption[] = [
    ...(showLocateOption ? [{ type: 'locate' as const, key: 'locate', label: 'Use my location' }] : []),
    ...(suggestionResults.map((result) => ({ type: 'result' as const, key: result.id, result }))),
  ]

  // Keep the highlighted option in sync when fresh suggestions arrive.
  useEffect(() => {
    setActiveIndex((current) => (current >= options.length ? options.length - 1 : current))
  }, [options.length])

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isTyping = target?.matches('input, textarea, select, [contenteditable="true"]')
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !isTyping)) {
        event.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [])

  const chooseResult = (result: GeocodingResult) => {
    onSelect(result)
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    inputRef.current?.blur()
  }

  const chooseLocation = async () => {
    setOpen(false)
    await onLocate()
  }

  const handleOption = (option: SearchOption) => {
    if (option.type === 'locate') {
      void chooseLocation()
    } else {
      chooseResult(option.result)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((current) => (options.length ? (current + 1) % options.length : -1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((current) => (options.length ? (current - 1 + options.length) % options.length : -1))
    } else if (event.key === 'Enter') {
      if (open && activeIndex >= 0 && options[activeIndex]) {
        event.preventDefault()
        handleOption(options[activeIndex])
      }
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
      inputRef.current?.blur()
    }
  }

  const activeOptionId =
    activeIndex >= 0 && options[activeIndex] ? `${listboxId}-option-${activeIndex}` : undefined

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={cn(
          'search-pill flex h-11 items-center gap-2.5 rounded-full border px-4 transition-all duration-200',
          open ? 'search-pill-open' : '',
        )}
      >
        <Search className="h-[18px] w-[18px] shrink-0 text-[var(--muted)]" strokeWidth={2} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-label="Search for a city"
          aria-keyshortcuts="Meta+K Control+K"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActiveIndex(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search city or postcode"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setActiveIndex(-1)
              inputRef.current?.focus()
            }}
            className="grid h-6 w-6 place-items-center rounded-full text-[var(--muted)] transition hover:bg-white/10 hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-[var(--border)] bg-white/[0.04] px-1.5 py-1 font-sans text-[10px] font-semibold text-[var(--muted)] sm:inline-block">
            Ctrl K
          </kbd>
        )}
      </div>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="City search results"
          className="search-dropdown absolute left-0 right-0 top-[calc(100%+10px)] z-[70] max-h-[420px] overflow-y-auto rounded-[20px] border border-[var(--border-strong)] bg-[var(--popover)] p-2 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
        >
          {showLocateOption && (
            <button
              id={`${listboxId}-option-0`}
              type="button"
              role="option"
              aria-selected={activeIndex === 0}
              onClick={() => void chooseLocation()}
              onMouseEnter={() => setActiveIndex(0)}
              className={cn(
                'flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
                activeIndex === 0 ? 'bg-[var(--hover)]' : 'hover:bg-[var(--hover)]',
              )}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-400/15 text-sky-300">
                {isLocating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-bold text-[var(--text)]">
                  {isLocating ? 'Finding you…' : 'Use my location'}
                </span>
                <span className="block text-[11.5px] text-[var(--muted)]">Accurate local forecast</span>
              </span>
              <Navigation className="ml-auto h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
            </button>
          )}

          {showSavedSuggestions && (
            <div className="px-2 pb-1 pt-3">
              <p className="eyebrow px-1">Saved places</p>
              <div className="mt-1.5">
                {favorites.slice(0, 3).map((favorite, index) => {
                  const optionIndex = (showLocateOption ? 1 : 0) + index
                  return (
                    <button
                      key={favorite.id}
                      id={`${listboxId}-option-${optionIndex}`}
                      type="button"
                      role="option"
                      aria-selected={activeIndex === optionIndex}
                      onClick={() => chooseResult(favorite)}
                      onMouseEnter={() => setActiveIndex(optionIndex)}
                      className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--hover)]"
                    >
                      <Clock3 className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
                      <span className="text-[13px] font-semibold text-[var(--text)]">{favorite.name}</span>
                      <span className="truncate text-[11.5px] text-[var(--muted)]">
                        {favorite.admin1 || favorite.country}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {visibleResults.length > 0 && (
            <div className={cn(showLocateOption && 'mt-1 border-t border-[var(--border)] pt-1')}>
              {visibleResults.map((result, index) => {
                const optionIndex = (showLocateOption ? 1 : 0) + index
                const population = formatPopulation(result.population)
                return (
                  <button
                    key={result.id}
                    id={`${listboxId}-option-${optionIndex}`}
                    type="button"
                    role="option"
                    aria-selected={activeIndex === optionIndex}
                    onClick={() => chooseResult(result)}
                    onMouseEnter={() => setActiveIndex(optionIndex)}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors',
                      activeIndex === optionIndex ? 'bg-[var(--hover)]' : 'hover:bg-[var(--hover)]',
                    )}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-soft)]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-bold text-[var(--text)]">{result.name}</span>
                        {result.countryCode && (
                          <span className="text-[13px]" aria-hidden="true">
                            {getCountryFlag(result.countryCode)}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-[var(--muted)]">
                        {[result.admin1, result.country].filter(Boolean).join(', ')}
                        {population ? ` · ${population}` : ''}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 -translate-x-1 text-[var(--muted)] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          )}

          {query.trim().length >= 2 && isFetching && !visibleResults.length && (
            <div className="flex items-center gap-3 px-4 py-5 text-[13px] text-[var(--muted)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Searching the globe…
            </div>
          )}

          {query.trim().length >= 2 && !isFetching && !visibleResults.length && (
            <div className="px-4 py-6 text-center">
              <p className="text-[13px] font-semibold text-[var(--text)]">No places found</p>
              <p className="mt-1 text-[11.5px] text-[var(--muted)]">
                Try a nearby city, or check the spelling.
              </p>
            </div>
          )}

          {query.trim().length < 2 && !showSavedSuggestions && (
            <div className="px-4 py-4">
              <p className="text-[12px] leading-relaxed text-[var(--muted)]">
                Type at least two letters to search thousands of cities worldwide.
              </p>
            </div>
          )}

          {isError && query.trim().length >= 2 && (
            <p className="px-4 pb-3 text-[11px] text-amber-300/90">
              Live search is unavailable — showing offline suggestions.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
