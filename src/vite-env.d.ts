/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEATHERAPI_KEY?: string
  readonly VITE_DEFAULT_LOCATION?: string
  readonly VITE_RADAR_ENABLED?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
