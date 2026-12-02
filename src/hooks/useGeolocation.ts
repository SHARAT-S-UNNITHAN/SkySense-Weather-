import { useCallback, useEffect, useRef, useState } from 'react'
import type { Location } from '@/types/weather'
import { reverseGeocode } from '@/lib/api'

interface GeolocationState {
  isLocating: boolean
  error: string | null
}

function getBrowserCoordinates(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'))
      return
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10_000,
      maximumAge: 10 * 60 * 1000,
    })
  })
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({ isLocating: false, error: null })
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const locate = useCallback(async (): Promise<Location> => {
    setState({ isLocating: true, error: null })
    try {
      const position = await getBrowserCoordinates()
      const location = await reverseGeocode(position.coords.latitude, position.coords.longitude)
      if (mountedRef.current) setState({ isLocating: false, error: null })
      return location
    } catch (error) {
      const message =
        error && typeof error === 'object' && 'code' in error
          ? getGeolocationErrorMessage(error as GeolocationPositionError)
          : 'We could not determine your location. Search for a city instead.'
      if (mountedRef.current) setState({ isLocating: false, error: message })
      throw new Error(message)
    }
  }, [])

  return { ...state, locate }
}

function getGeolocationErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return 'Location access is blocked. You can enable it in your browser settings, or search for a city.'
    case error.POSITION_UNAVAILABLE:
      return 'Your location is unavailable right now. Please search for a city instead.'
    case error.TIMEOUT:
      return 'Finding your location took too long. Please try again or search for a city.'
    default:
      return 'We could not determine your location. Search for a city instead.'
  }
}
