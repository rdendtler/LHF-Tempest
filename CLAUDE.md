# CLAUDE.md — Little Hill Farm Weather Station

## Project Overview

A **pure static website** for Little Hill Farm, displaying live weather data from a [WeatherFlow Tempest](https://weatherflow.com/tempest-weather-system/) weather station. No build step, no package manager, no server-side code, and zero runtime dependencies.

Deployed via **GitHub Pages** directly from the repository root.

---

## Repository Structure

```
LHF-Tempest/
├── index.html          Landing page: farm branding, ride safety indicator, 4 summary cards
├── dashboard.html      Full dashboard: 8 detail cards with compass, UV bar, humidity gauge, wet bulb bar
├── css/
│   ├── variables.css   Design tokens (colors, typography, spacing, shadows, transitions)
│   ├── base.css        Reset, typography scale, layout utilities, animations, skeleton loader
│   ├── components.css  Shared components: header, cards, ride indicator/banner, buttons, footer, status dots
│   ├── index.css       Main page layout: hero, conditions grid, responsive breakpoints
│   └── dashboard.css   Dashboard layout: grid, compass, UV bar, wet bulb bar, humidity gauge
├── js/
│   ├── config.js       Global CONFIG object: API credentials, station ID, thresholds
│   ├── weather-utils.js Unit conversions, formatting functions, cardinal directions, UV labels
│   ├── wetbulb.js      Stull (2011) wet bulb formula + ride safety status logic
│   ├── api.js          WeatherAPI IIFE: fetch with caching, auto-refresh, stale-data fallback
│   ├── index.js        Main page renderer (IIFE, strict mode)
│   └── dashboard.js    Dashboard renderer (IIFE, strict mode)
└── icons/
    └── weather-icons.svg  SVG sprite sheet (referenced via <use href="...#icon-name">)
```

---

## Architecture

### Data Flow

```
Browser
  → fetch() (every 60s, client-side cache prevents duplicate calls)
  → Tempest REST API (https://swd.weatherflow.com/swd/rest)
  → WeatherAPI.fetchWeather() shapes raw response
  → Page renderer (index.js / dashboard.js)
  → DOM innerHTML update
```

### JavaScript Loading Order (critical — scripts are not modules)

Both HTML files load scripts in this exact order — each script builds on the globals defined by the previous one:

1. `config.js` → defines `CONFIG` (global)
2. `weather-utils.js` → defines utility functions (`cToF`, `formatTemp`, etc.) as globals
3. `wetbulb.js` → defines `calculateWetBulb`, `getRideStatus`, `RIDE_STATUS` as globals; calls `cToF` from weather-utils
4. `api.js` → defines `WeatherAPI` IIFE; reads `CONFIG`
5. `index.js` or `dashboard.js` → page-specific renderer; calls all prior globals

**Do not reorder these script tags.** There is no module bundler.

### No Build System

- No `package.json`, `node_modules`, `webpack`, `vite`, or any transpilation
- Files are served as-is from the repository root
- Changes take effect immediately after saving — just refresh the browser
- To serve locally: `npx serve .` then visit `http://localhost:3000`

---

## Key Modules

### `js/config.js`

Single `CONFIG` object (global). All configurable values live here:

| Key | Value | Description |
|-----|-------|-------------|
| `TEMPEST_TOKEN` | `8bbac51c-...` | Read-only Tempest personal access token |
| `STATION_ID` | `142632` | WeatherFlow station identifier |
| `API_BASE` | `https://swd.weatherflow.com/swd/rest` | Tempest REST API base URL |
| `REFRESH_INTERVAL` | `60000` ms | Auto-refresh cadence |
| `CACHE_TTL` | `60000` ms | Client-side cache duration |
| `RIDE_SAFE_MAX` | `25` °C | Wet bulb below this → Safe |
| `RIDE_CAUTION_MAX` | `28` °C | Wet bulb at/above this → Too Hot; between values → Caution |

### `js/api.js` — `WeatherAPI`

IIFE exposing three methods:

- `WeatherAPI.fetchWeather(forceRefresh?)` — fetches `/observations/station/{STATION_ID}`, caches for `CACHE_TTL` ms, returns a shaped observation object
- `WeatherAPI.getCached()` — returns cached data or `null`
- `WeatherAPI.startAutoRefresh(onData, onError)` — calls `onData(data)` immediately and every `REFRESH_INTERVAL` ms; on error, passes stale data with `{ ...data, stale: true }` if available

The shaped observation object includes: `timestamp`, `air_temperature`, `feels_like`, `dew_point`, `relative_humidity`, `wind_avg`, `wind_gust`, `wind_lull`, `wind_direction`, `sea_level_pressure`, `pressure_trend`, `precip`, `precip_accum_local_day`, `solar_radiation`, `uv`, `brightness`, `lightning_strike_count`, `lightning_strike_last_distance`, `lightning_strike_last_epoch`, `heat_index`, `wind_chill`, `station_name`.

### `js/wetbulb.js`

- `calculateWetBulb(tempC, rh)` — Stull (2011) empirical formula; inputs clamped to valid range `[-20, 50]°C` and `[5, 99]%`
- `getRideStatus(wetBulbC)` — returns `{ status, label, message, icon }` where `status` is one of the `RIDE_STATUS` constants (`'safe'`, `'caution'`, `'danger'`); `icon` is an SVG sprite fragment (`'#icon-check'`, `'#icon-warning'`, `'#icon-stop'`)

**Ride safety thresholds (conservative, horse-safe):**

| Wet Bulb | Status | `RIDE_STATUS` value |
|----------|--------|---------------------|
| < 25°C (77°F) | Safe to Ride | `'safe'` |
| 25–28°C (77–82°F) | Use Caution | `'caution'` |
| ≥ 28°C (82°F) | Too Hot to Ride | `'danger'` |

### `js/weather-utils.js`

All functions are global:

| Function | Purpose |
|----------|---------|
| `cToF(c)` | Celsius → Fahrenheit |
| `msToMph(ms)` | m/s → mph |
| `mmToIn(mm)` | mm → inches |
| `mbToInHg(mb)` | millibars → inHg |
| `degreesToCardinal(deg)` | Wind degrees → 16-point cardinal (N, NNE, …) |
| `uvLabel(uv)` | UV index → text label (Low/Moderate/High/Very High/Extreme) |
| `uvColor(uv)` | UV index → CSS color string |
| `formatTemp(c)` | Celsius → `"72°F"` string, handles `null` → `'--'` |
| `formatWind(ms)` | m/s → `"12 mph"` string |
| `formatRain(mm)` | mm → `"0.25 in"` string |
| `formatPressure(mb)` | mb → `"29.92 inHg"` string |
| `formatTimestamp(epoch)` | Unix timestamp → local time string |
| `formatTimeAgo(epoch)` | Unix timestamp → `"5 min ago"` string |
| `safeVal(val, fallback)` | Returns `val` if not `null`/`undefined`, else `fallback` |

---

## CSS Architecture

CSS files must load in this order (each builds on prior tokens/resets):

1. `variables.css` — all CSS custom properties (`--color-*`, `--space-*`, `--radius-*`, etc.)
2. `base.css` — global reset, typography, animation keyframes, skeleton loader classes
3. `components.css` — shared component styles (header, cards, ride indicator, buttons, footer)
4. `index.css` or `dashboard.css` — page-specific layout

### Design Tokens (from `variables.css`)

**Colors:**
- Warm neutrals: `--color-cream` (#FAF7F2), `--color-linen` (#F0EBE3), `--color-wood` (#8B7355), `--color-bark` (#5C4A32)
- Nature accents: `--color-sage` (#7A8B6F), `--color-forest` (#4A6741), `--color-sky` (#6B98B8)
- Status: `--color-safe` (#5B8C5A), `--color-caution` (#C4882F), `--color-danger` (#C0392B)

**Spacing:** 4px base unit, `--space-1` (0.25rem) through `--space-10` (4rem)

**Typography:** Inter (Google Fonts), `--text-xs` through `--text-hero`

**Shadows:** Warm-toned (brown rgba), `--shadow-sm` / `--shadow-md` / `--shadow-lg` / `--shadow-card` / `--shadow-hover`

### Responsive Breakpoints

| Breakpoint | Layout |
|------------|--------|
| < 640px | 1 column |
| ≥ 640px | 2 columns |
| ≥ 1024px | 4 columns (index), 3 columns (dashboard) |
| ≥ 1280px | 4 columns (dashboard only) |

### Animation Classes

- `.fade-in` — fades in with 12px upward shift
- `.fade-in-up` — fades in with 24px upward shift
- `.delay-1` through `.delay-8` — staggered animation delays (100ms increments)
- `.skeleton`, `.skeleton-text`, `.skeleton-value` — shimmer loading placeholders
- Danger state: `pulseGlow` keyframe on `.ride-indicator--danger` and `.ride-banner--danger`

---

## SVG Icons

All icons are in `icons/weather-icons.svg` as an SVG sprite. Referenced inline with:

```html
<svg class="card-icon"><use href="icons/weather-icons.svg#icon-temp"></use></svg>
```

Known icon IDs: `#icon-farm`, `#icon-temp`, `#icon-humidity`, `#icon-wind`, `#icon-rain`, `#icon-pressure`, `#icon-sun`, `#icon-lightning`, `#icon-wetbulb`, `#icon-arrow-right`, `#icon-arrow-left`, `#icon-check`, `#icon-warning`, `#icon-stop`

---

## Development Workflow

### Local Development

```bash
npx serve .
# Visit http://localhost:3000
```

Any static server works. No installation required.

### Making Changes

1. Edit HTML/CSS/JS files directly
2. Refresh browser — no compilation needed
3. Test on both pages (`index.html` and `dashboard.html`)
4. Test responsive layout at mobile (< 640px), tablet (640–1023px), and desktop (≥ 1024px) widths
5. Verify the ride safety indicator renders in all three states (safe/caution/danger) by temporarily adjusting thresholds in `config.js`

### Testing API Changes

The Tempest API requires a valid token. When working offline or mocking data, you can replace `WeatherAPI.startAutoRefresh(...)` with a direct call passing static test data — but restore it before committing.

### Deployment

Push to the `main` branch (or `master`). GitHub Pages serves from repository root automatically. No build step needed.

---

## Conventions

### JavaScript

- Page scripts (`index.js`, `dashboard.js`) use **IIFEs with `'use strict'`** to avoid polluting global scope
- Utility/library scripts (`config.js`, `weather-utils.js`, `wetbulb.js`, `api.js`) intentionally expose globals
- All units from the API are **SI** (°C, m/s, mm, mb); convert at render time using `weather-utils.js`
- Handle `null` data gracefully — use `safeVal()` or `formatXxx()` helpers which return `'--'` for missing values
- Error handling: show error state only when no cached data exists; otherwise render stale data with `status-dot--stale`
- DOM rendering is done via `innerHTML` string templates (no virtual DOM, no framework)

### CSS

- Use CSS custom properties from `variables.css` — never hardcode colors or spacing
- Status colors are applied via modifier classes: `--safe`, `--caution`, `--danger` (e.g., `.ride-indicator--safe`)
- Cards use `.card` base class from `components.css`; dashboard cards add `.dashboard-card-header` / `.dashboard-card-value`
- The `unit` span class applies subdued styling to unit labels within values

### HTML

- Favicon is an inline SVG data URI (wheat stalk emoji)
- Skeleton loaders appear in HTML before JS runs; JS overwrites them with real data
- Both pages share the same header/footer structure and SVG icon system

---

## Tempest API Reference

- **Endpoint:** `GET https://swd.weatherflow.com/swd/rest/observations/station/{STATION_ID}?token={TOKEN}`
- **Docs:** https://weatherflow.github.io/Tempest/api/
- **Token type:** Read-only personal access token (safe to expose client-side for weather data only)
- **Rate:** Station updates every ~60 seconds; the client cache matches this cadence
- **Response shape:** `raw.obs[0]` contains the observation; `raw.station_name` contains the station name
