<div align="center">

<img src="./public/favicon.svg" width="88" alt="SkySense app icon" />

<h1>SkySense</h1>

**Weather, beautifully clear.**

A premium weather experience with accurate forecasts, live precipitation radar, air quality, smart outdoor planning and a calm, glassy interface that changes with the sky.

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/license-MIT-22C55E?style=flat-square)](./LICENSE)
[![GitHub](https://img.shields.io/badge/SHARAT--S--UNNITHAN%2FSkySense--Weather--181717?style=flat-square&logo=github)](https://github.com/SHARAT-S-UNNITHAN/SkySense-Weather-)

[Features](#features) · [Design](#design-language) · [Motion](#motion-and-animation) · [Architecture](#architecture) · [Getting started](#getting-started) · [Deployment](#deployment)

</div>

![SkySense social preview](./docs/screenshots/social-preview.webp)

> [!NOTE]
> SkySense works **without any API keys** out of the box. Open-Meteo, RainViewer, BigDataCloud and the Esri basemap are used directly. A WeatherAPI.com key is optional and only enables a secondary fallback.

---

## Why SkySense

Most weather apps are either information-dense but visually flat, or beautiful but shallow. SkySense is an attempt to do both: a forecast you can read at a glance, with the numbers and nuance underneath when you want them.

The interface follows one rule — **immerse in the sky, then get out of the way.** The hero is a living illustration of the current condition. Everything below it is quiet, structured and easy to scan.

- No sign-up. No dashboard clutter.
- No layout shift when weather art changes.
- No required API key or backend.
- No tracking scripts.

---

## Screenshots

| Light theme | Dark theme |
| :---: | :---: |
| <img src="./docs/screenshots/desktop-light.webp" alt="SkySense light theme dashboard" width="100%" /> | <img src="./docs/screenshots/desktop-dark.webp" alt="SkySense dark theme dashboard" width="100%" /> |

<p align="center">
  <img src="./docs/screenshots/mobile-light.webp" width="320" alt="SkySense mobile layout" />
</p>

<p align="center">
  <img src="./docs/screenshots/share-card.webp" width="620" alt="SkySense share forecast dialog" />
</p>

<p align="center"><sub>Share a polished forecast card, copy the text, or save it as a PNG.</sub></p>

---

## Features

### Forecast intelligence

- **Current conditions** — temperature, feels-like, daily high/low, condition label, wind, humidity, UV index and air quality.
- **24-hour outlook** — temperature and precipitation tabs, a “feels like” overlay, precipitation-amount tooltips and a scrollable hourly strip.
- **7-day forecast** — high/low range bars, condition icons, rain probability and a warming/cooling trend badge.
- **Air quality** — animated US AQI ring, PM2.5 and PM10 readings, and a plain-language health note.
- **SkySense advisories** — locally derived heat, cold, wind, rain, storm, snow, fog, UV and air-quality advisories. Official provider alerts appear when available.
- **Forecast confidence** — a transparent indicator based on provider agreement, data freshness and model coverage.

### Smart planning

- **Best time outside** — scans the next 14 hours for the strongest mix of comfortable temperature, low rain risk, manageable wind, safe UV and clean air.
- **Outdoor score** — a 0–100 score with a visual hourly strip and the current hour highlighted.
- **Contextual reasons** — short explanations such as “Low rain chance”, “Cooler — layer up” and “Light winds”.

### Live radar

- **RainViewer animation** — past frames plus nowcast, play/pause, frame scrubbing and an observed/forecast label.
- **Adaptive basemap** — key-free Esri light and dark canvas tiles that stay legible beneath radar layers.
- **Location marker and radius** — the active city is always anchored on the map.
- **Reduced-motion aware** — autoplay is disabled when the visitor prefers reduced motion.

### Daily use

- **City search** — debounced autocomplete, keyboard navigation and a curated offline fallback list.
- **Saved places** — pin up to eight cities with one tap.
- **Theme** — light, dark or system, applied before first paint to avoid a flash.
- **Units** — °C/°F, km/h/mph and mm/inches, persisted locally.
- **Share card** — native share, copy text, or download a polished PNG of the current weather.
- **PWA** — installable manifest, maskable icons and an offline app-shell service worker.
- **Accessible** — semantic landmarks, skip link, focus-visible states, ARIA labels, live regions, keyboard support and reduced-motion handling.

---

## Design language

SkySense uses a small set of CSS custom properties as a design contract. Components never hard-code a theme colour, which keeps light mode, dark mode and the immersive hero in sync.

### Palette

| Token | Dark | Light | Role |
| --- | --- | --- | --- |
| `--bg-base` | `#070c18` | `#eaf2fb` | Page canvas |
| `--text` | `#f8fafc` | `#0b1a2f` | Primary copy |
| `--text-soft` | `#cbd6e6` | `#304862` | Secondary copy |
| `--muted` | `#8b9db7` | `#52677e` | Labels and metadata |
| `--accent` | `#7dd3fc` | `#087eb8` | Interactive accent |
| `--accent-strong` | `#38bdf8` | `#0284c7` | Focus and highlights |
| `--card-top` | `rgba(20,31,53,.69)` | `rgba(255,255,255,.77)` | Glass gradient start |
| `--card-bottom` | `rgba(8,15,29,.56)` | `rgba(255,255,255,.58)` | Glass gradient end |

Weather scenes add their own per-condition palettes from `src/lib/scene.ts`, so a clear night, a storm and a snowy morning each feel distinct without changing the rest of the UI.

### Glassmorphism

Cards are built from four layers rather than a single blur:

1. A diagonal gradient from `--card-top` to `--card-bottom`.
2. A 28 px backdrop blur with 140% saturation.
3. A 1 px translucent border.
4. An inset top highlight plus a deep, soft drop shadow.

The result reads as glass in both themes without becoming milky or low-contrast.

```css
.glass-card {
  background: linear-gradient(148deg, var(--card-top) 0%, var(--card-bottom) 100%);
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow), inset 0 1px 0 var(--card-inset);
  backdrop-filter: blur(28px) saturate(140%);
}
```

### Typography

- **Manrope Variable**, bundled locally — no external font request.
- Tight display tracking (`-0.045em` to `-0.095em`) for large numbers and headings.
- Ultralight weight (`260`) for the hero temperature so it feels airy rather than loud.
- Uppercase micro-labels with generous tracking for eyebrows and metrics.
- Tabular numerals for temperatures and scores so values do not jitter.

### Layout

- Max content width: `1480px`.
- Desktop: 12-column grid — hero `8 / 4`, hourly `8 / 4`, daily `7 / 5`.
- Tablet: two-column cards.
- Mobile: single column, with horizontal scroll only inside the hourly strip.
- All grid children declare `min-w-0`, so long content can never widen the page.

---

## Motion and animation

Motion is used for three jobs: **orientation**, **atmosphere** and **feedback** — never decoration for its own sake.

### Entrance choreography

Cards use Framer Motion with a shared easing curve, `[0.22, 1, 0.36, 1]`, and a short stagger:

| Element | Delay | Duration |
| --- | --- | --- |
| Best time outside | `0.08s` | `0.5s` |
| Air quality | `0.13s` | `0.5s` |
| Hourly forecast | `0.16s` | `0.5s` |
| Radar | `0.28s` | `0.5s` |
| Hero | `0s` | `0.6s` |

Everything enters with a subtle `translateY(16px)` and fades in. The result feels sequential without making the visitor wait.

### The weather scene

`WeatherScene` is a layered, CSS-only illustration system. It has no images, no canvas and no animation library — just gradients, masks, pseudo-elements and keyframes.

| Layer | Technique | Timing |
| --- | --- | --- |
| Aurora glow | Blurred radial gradient, breathing scale | `8s` loop |
| Sun | Radial gradient + rotating conic rays + haze | `7s` pulse, `52s` spin |
| Moon | Crescent mask + floating glow | `9s` loop |
| Stars | Tiny dots with staggered twinkle | `4.5s` |
| Meteor | Rotated gradient streak | `9s` cycle |
| Clouds | Layered rounded forms with depth scaling | `21–30s` drift |
| Rain | 12 angled streaks with staggered fall | `1.25–1.6s` |
| Snow | 14 drifting flakes with rotation | `4.5–6s` |
| Fog | Three horizontal bands with drift | `9–13s` |
| Lightning | SVG bolt pulse + full-card flash | `6s` / `13s` |

The scene is positioned behind a responsive scrim. On mobile the scrim deepens so white text remains readable over bright cloud forms; on desktop the art can breathe.

### Interaction feedback

- **Theme switch** — 350 ms colour transition across the document.
- **Share modal** — spring entrance (`stiffness: 300`, `damping: 30`) with backdrop blur.
- **Search** — 160 ms dropdown scale/fade.
- **Radar** — 700 ms frame cadence, with a pulsing “Precipitation” live dot.
- **Hover states** — 200 ms colour, border and lift transitions.
- **Chart** — intentionally renders without an entrance animation so deferred bundles never block interaction.

### Reduced motion

`prefers-reduced-motion: reduce` collapses every animation and transition to near-zero, hides rain/snow/meteor layers, and stops radar autoplay. The experience stays complete without motion.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## Architecture

```mermaid
flowchart LR
  UI[React components] --> Q[TanStack Query]
  Q --> API[lib/api.ts]
  API --> OM[Open-Meteo forecast + air quality]
  API --> WA[WeatherAPI fallback]
  API --> GEO[Open-Meteo geocoding]
  API --> BDC[BigDataCloud reverse geocode]
  OM --> N[Normalise to WeatherData]
  WA --> N
  N --> W[lib/weather.ts]
  W --> D[Derived meaning: alerts, confidence, outdoor score]
  D --> UI
  UI --> RV[RainViewer radar]
  UI --> ESRI[Esri basemap]
```

Components only ever consume the normalised `WeatherData` shape. Providers can fail, change shape or fall back without leaking into the UI.

### Data flow

1. `useWeather` requests the active location from TanStack Query.
2. Forecast and air-quality requests run in parallel; each has a timeout and abort signal.
3. Results are normalised into one stable model.
4. If Open-Meteo fails and `VITE_WEATHERAPI_KEY` is present, WeatherAPI is tried as a fallback.
5. `lib/weather.ts` derives condition labels, UV/AQI categories, advisories, confidence and the outdoor recommendation.
6. The service worker keeps the static shell offline-friendly while always leaving weather and map traffic on the network.

### Rendering strategy

- Charts and the radar map are separate lazy chunks.
- Both are mounted only when they approach the viewport via `IntersectionObserver`.
- Share-image generation imports `html-to-image` on demand.
- Framer Motion, React, charts and map are split into vendor chunks.
- The hero never waits for below-the-fold code.

---

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | React 18 + TypeScript | Predictable composition and strict data contracts |
| Build | Vite 5 | Fast dev server and small modern bundles |
| Styling | Tailwind CSS 3 + CSS tokens | Utility speed with a real design system |
| Motion | Framer Motion + CSS keyframes | Choreographed UI motion without animating everything in JS |
| Data | TanStack Query | Caching, retries, background refresh and request cancellation |
| Charts | Recharts | Accessible SVG charts with a small API surface |
| Map | Leaflet + React Leaflet | Mature tile handling and frame layers |
| Icons | Lucide React | Consistent 1.5–2 px stroke language |
| Fonts | Manrope Variable | Local, variable and characterful |
| Sharing | `html-to-image` | Client-side PNG export with no server |

---

## Project structure

```text
SkySense/
├─ docs/
│  └─ screenshots/             # README screenshots (WebP)
├─ public/
│  ├─ icons/                   # PWA + Apple touch icons + maskable source
│  ├─ favicon.svg
│  ├─ manifest.webmanifest
│  ├─ og-image.png             # 1200×630 social card
│  ├─ robots.txt
│  ├─ sitemap.xml
│  └─ sw.js                    # Dependency-free offline shell
├─ src/
│  ├─ components/
│  │  ├─ layout/               # Header, search, units, theme, favorites, footer
│  │  ├─ ui/                   # Glass card, skeletons, error boundary/state
│  │  └─ weather/              # Hero, charts, forecast, radar, alerts, share
│  ├─ context/                 # Settings + toast providers
│  ├─ hooks/                   # Weather query, geolocation, timers, in-view
│  ├─ lib/
│  │  ├─ api.ts                # Providers, normalisation, fallback, geocoding
│  │  ├─ weather.ts            # WMO codes, AQI/UV, advisories, outdoor score
│  │  ├─ scene.ts              # Sky palettes by condition, day/night, theme
│  │  ├─ format.ts             # Units, dates, times, distance
│  │  ├─ storage.ts            # Safe localStorage helpers
│  │  └─ constants.ts          # Defaults, storage keys, fallback cities
│  ├─ App.tsx                  # Dashboard composition and app-level state
│  ├─ index.css                # Tokens, glass, scenes, motion, print
│  └─ main.tsx                 # Providers, query client, service worker
├─ .env.example
├─ tailwind.config.ts
└─ vite.config.ts
```

---

## Getting started

### Requirements

- Node.js 18+ (20 LTS recommended)
- npm 9+

### Install

```bash
git clone https://github.com/SHARAT-S-UNNITHAN/SkySense-Weather-.git
cd SkySense-Weather-
npm install
```

### Run

```bash
npm run dev
```

Open **http://localhost:5173**.

### Build

```bash
npm run build
npm run preview
```

`npm run build` runs `tsc --noEmit` before Vite bundles. Production output lands in `dist/`.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite on `0.0.0.0` |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | Strict TypeScript check |

---

## Environment variables

All variables are optional. Copy `.env.example` to `.env.local` only if you want to change defaults.

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_WEATHERAPI_KEY` | _(empty)_ | Enables WeatherAPI.com as a fallback provider |
| `VITE_DEFAULT_LOCATION` | `New York\|United States\|40.7128\|-74.006` | First-visit city, formatted as `Name\|Country\|lat\|lon` |
| `VITE_RADAR_ENABLED` | `true` | Set to `false` to remove the radar card |

```dotenv
VITE_WEATHERAPI_KEY=
VITE_DEFAULT_LOCATION=New York|United States|40.7128|-74.006
VITE_RADAR_ENABLED=true
```

<details>
<summary><strong>Enabling WeatherAPI.com (optional)</strong></summary>

1. Create a free account at [weatherapi.com](https://www.weatherapi.com/signup.aspx).
2. Copy the key from the dashboard.
3. Add `VITE_WEATHERAPI_KEY=your_key_here` to `.env.local`.
4. Restart the dev server.

The fallback is only used when Open-Meteo is unavailable, and the UI always shows which source produced the forecast.

</details>

---

## Data sources

| Service | Purpose | Key |
| --- | --- | --- |
| [Open-Meteo](https://open-meteo.com/) | Forecast, hourly/daily data, air quality, geocoding | None |
| [WeatherAPI.com](https://www.weatherapi.com/) | Forecast fallback and official alerts | Optional |
| [RainViewer](https://www.rainviewer.com/) | Precipitation radar frames | None |
| [Esri](https://www.esri.com/) | Light/dark radar basemap | None |
| [BigDataCloud](https://www.bigdatacloud.com/) | Reverse geocoding for browser location | None |

> Forecasts are guidance, not emergency alerts. Always follow official local guidance during severe weather.

---

## PWA and offline behaviour

- `manifest.webmanifest` declares standalone display, theme colours, shortcuts and standard/maskable icons.
- `sw.js` pre-caches the app shell, uses network-first navigation, and stale-while-revalidate for same-origin assets.
- The service worker registers only in production builds.
- Weather, geocoding, radar and map requests are never cached by the app shell.
- Bump `VERSION` in `public/sw.js` when changing cached shell behaviour.

---

## Performance and accessibility

- Heavy chart and map bundles are lazy-loaded **and** deferred until near the viewport.
- The share-image dependency is imported only when the visitor asks for it.
- Fonts are bundled locally and preconnected API origins are declared in `index.html`.
- All imagery has explicit dimensions where layout impact is possible.
- Skip link, landmarks, labelled controls, keyboard search and a focus trap in the share dialog.
- Charts expose descriptive `aria-label` text alternatives.
- Decorative weather scenes are `aria-hidden`.
- Responsive from 320 px; no horizontal page overflow.
- A local Lighthouse audit reported **Accessibility 93 · Best Practices 96 · SEO 100**. Performance varies with network and device; the chart/map chunks are deliberately kept off the critical path.

---

## Deployment

SkySense is a static SPA. Any static host works.

### Vercel

```bash
npm i -g vercel
vercel
```

Preset: **Vite** · Build: `npm run build` · Output: `dist`

### Netlify

Build: `npm run build` · Publish: `dist` · Add an SPA rewrite to `/index.html` if you add client-side routes.

### GitHub Pages

This repository includes `.github/workflows/deploy.yml`, which builds the app with the correct project path and deploys it to GitHub Pages.

1. Remove any manually uploaded `dist/` folder from the repository — it is generated output and can become stale.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually).
4. Your site will be published at:

```text
https://sharat-s-unnithan.github.io/SkySense-Weather-/
```

The workflow runs `npm run build -- --base=/SkySense-Weather-/`, so assets, the manifest and the service worker resolve correctly under the project path.

### Static hosting

Upload the contents of `dist/` and configure `index.html` as the fallback document. Serve over HTTPS — geolocation and service workers require a secure context (localhost is exempt).

If you host on a custom domain, change `base` in the Pages workflow and update the canonical/Open Graph URLs in `index.html`.

---

## Ideas for the next iteration

- Multi-day precipitation timeline with hourly detail on tap.
- Severe-weather push notifications via a small edge worker.
- Historical “this day last year” comparison.
- Location-aware sunrise/sunset photography.
- Saved-location weather comparison view.
- Optional metric/imperial defaults per saved place.

---

## Privacy

- No accounts or analytics.
- Location is requested after a first-visit prompt and can be denied.
- Preferences stay in `localStorage`.
- Weather requests go directly to the providers listed above.

---

## Credits

**Designed and built by Sharat S Unnithan.**

Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, Recharts, Leaflet, Lucide and Manrope.

Weather data by Open-Meteo and WeatherAPI.com. Radar by RainViewer. Basemap by Esri. Reverse geocoding by BigDataCloud.

If SkySense is useful or inspiring, a ⭐ on the repository is appreciated.

---

## License

MIT © 2026 Sharat S Unnithan — see [LICENSE](./LICENSE).
