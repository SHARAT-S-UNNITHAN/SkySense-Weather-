import { clsx, type ClassValue } from 'clsx'

/** Tiny class combiner used throughout the UI. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
