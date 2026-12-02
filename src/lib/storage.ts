import { STORAGE_KEYS } from '@/lib/constants'

/** Safe localStorage helpers — private browsing and quota errors never crash the app. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Storage can be unavailable in private mode. */
  }
}

export function readThemePreference(): 'light' | 'dark' | 'system' {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.theme)
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch {
    /* ignore */
  }
  return 'system'
}

export function writeThemePreference(theme: 'light' | 'dark' | 'system'): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme)
  } catch {
    /* ignore */
  }
}
