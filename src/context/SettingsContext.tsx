import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Location, SavedLocation, UnitPreferences } from '@/types/weather'
import { DEFAULT_LOCATION, DEFAULT_UNITS, STORAGE_KEYS } from '@/lib/constants'
import { readStorage, readThemePreference, writeStorage, writeThemePreference } from '@/lib/storage'

type ThemeMode = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

interface SettingsValue {
  themeMode: ThemeMode
  resolvedTheme: ResolvedTheme
  setThemeMode: (mode: ThemeMode) => void
  toggleTheme: () => void
  units: UnitPreferences
  setUnits: (units: Partial<UnitPreferences>) => void
  favorites: SavedLocation[]
  addFavorite: (location: Location) => void
  removeFavorite: (id: string) => void
  toggleFavorite: (location: Location) => boolean
  isFavorite: (location: Location | null | undefined) => boolean
  activeLocation: Location
  setActiveLocation: (location: Location) => void
}

const SettingsContext = createContext<SettingsValue | null>(null)

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function isValidLocation(value: unknown): value is Location {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<Location>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.latitude === 'number' &&
    typeof candidate.longitude === 'number'
  )
}

function readInitialLocation(): Location {
  const stored = readStorage<unknown>(STORAGE_KEYS.lastLocation, null)
  return isValidLocation(stored) ? stored : DEFAULT_LOCATION
}

function sanitizeUnits(value: unknown): UnitPreferences {
  if (!value || typeof value !== 'object') return DEFAULT_UNITS
  const candidate = value as Partial<UnitPreferences>
  return {
    temperature: candidate.temperature === 'f' ? 'f' : 'c',
    wind: candidate.wind === 'mph' ? 'mph' : 'kmh',
    precipitation: candidate.precipitation === 'in' ? 'in' : 'mm',
  }
}

function locationMatches(a: Location | null | undefined, b: Location | null | undefined): boolean {
  if (!a || !b) return false
  return (
    a.id === b.id ||
    (Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01)
  )
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => readThemePreference())
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)
  const [units, setUnitsState] = useState<UnitPreferences>(() =>
    sanitizeUnits(readStorage<unknown>(STORAGE_KEYS.units, DEFAULT_UNITS)),
  )
  const [favorites, setFavorites] = useState<SavedLocation[]>(() => {
    const stored = readStorage<unknown>(STORAGE_KEYS.favorites, [])
    if (!Array.isArray(stored)) return []
    return stored.filter((item) => isValidLocation(item) && typeof (item as SavedLocation).savedAt === 'number') as SavedLocation[]
  })
  const [activeLocation, setActiveLocationState] = useState<Location>(readInitialLocation)

  const resolvedTheme: ResolvedTheme = themeMode === 'system' ? systemTheme : themeMode

  // Keep the OS theme in sync while the user is on "system".
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // Apply the theme to the document and browser chrome.
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.style.colorScheme = resolvedTheme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      resolvedTheme === 'dark' ? '#070c18' : '#eaf2fb',
    )
  }, [resolvedTheme])

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode)
    writeThemePreference(mode)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setThemeMode])

  const setUnits = useCallback((patch: Partial<UnitPreferences>) => {
    setUnitsState((current) => {
      const next = sanitizeUnits({ ...current, ...patch })
      writeStorage(STORAGE_KEYS.units, next)
      return next
    })
  }, [])

  const persistFavorites = useCallback((next: SavedLocation[]) => {
    setFavorites(next)
    writeStorage(STORAGE_KEYS.favorites, next)
  }, [])

  const addFavorite = useCallback(
    (location: Location) => {
      setFavorites((current) => {
        if (locationMatches(current[0], location)) return current
        const filtered = current.filter((item) => !locationMatches(item, location))
        const next = [{ ...location, savedAt: Date.now() }, ...filtered].slice(0, 8)
        writeStorage(STORAGE_KEYS.favorites, next)
        return next
      })
    },
    [],
  )

  const removeFavorite = useCallback(
    (id: string) => {
      setFavorites((current) => {
        const next = current.filter((item) => item.id !== id)
        writeStorage(STORAGE_KEYS.favorites, next)
        return next
      })
    },
    [],
  )

  const isFavorite = useCallback(
    (location: Location | null | undefined) => favorites.some((item) => locationMatches(item, location)),
    [favorites],
  )

  const toggleFavorite = useCallback(
    (location: Location): boolean => {
      const exists = favorites.some((item) => locationMatches(item, location))
      if (exists) {
        persistFavorites(favorites.filter((item) => !locationMatches(item, location)))
        return false
      }
      addFavorite(location)
      return true
    },
    [addFavorite, favorites, persistFavorites],
  )

  const setActiveLocation = useCallback((location: Location) => {
    setActiveLocationState(location)
    writeStorage(STORAGE_KEYS.lastLocation, location)
  }, [])

  const value = useMemo<SettingsValue>(
    () => ({
      themeMode,
      resolvedTheme,
      setThemeMode,
      toggleTheme,
      units,
      setUnits,
      favorites,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
      activeLocation,
      setActiveLocation,
    }),
    [
      themeMode,
      resolvedTheme,
      setThemeMode,
      toggleTheme,
      units,
      setUnits,
      favorites,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
      activeLocation,
      setActiveLocation,
    ],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsValue {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings must be used inside SettingsProvider')
  return context
}
