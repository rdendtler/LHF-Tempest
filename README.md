# Little Hill Farm — Weather Station Website

A live weather dashboard for Little Hill Farm, powered by a [WeatherFlow Tempest](https://weatherflow.com/tempest-weather-system/) weather station. Built as a pure static site for GitHub Pages — no server, no build step, zero dependencies.

## Features

- **Live Weather Conditions** — Temperature, humidity, wind, rain, pressure, solar/UV, and lightning data updated every 60 seconds
- **"Too Hot to Ride" Indicator** — Prominent ride safety assessment on the main page based on **wet bulb temperature** (not heat index), using conservative thresholds safe for horses
- **Detailed Weather Dashboard** — Click through from the main page for a full dashboard with 8 detail cards, compass wind direction, UV index bar, humidity gauge, and wet bulb threshold visualization
- **Modern Rustic Design** — Warm neutrals, wood tones, clean sans-serif typography, soft shadows, fade-in animations, and a fully responsive layout

## Pages

| Page | Description |
|------|-------------|
| `index.html` | Landing page with farm branding, ride safety indicator, and 4 summary condition cards |
| `dashboard.html` | Full weather dashboard with temperature, humidity, wind, pressure, rain, solar/UV, lightning, and wet bulb detail cards |

## How It Works

### Architecture

```
Browser → fetch() → Tempest REST API → JSON response
                                           ↓
                              Client-side JS parses data,
                              calculates wet bulb temp,
                              renders into DOM
```

The site makes direct client-side `fetch()` calls to the [Tempest REST API](https://weatherflow.github.io/Tempest/api/). The API token is a read-only personal access token that only exposes weather observation data. A 60-second client-side cache prevents redundant API calls (matching the Tempest station's update cadence).

### Wet Bulb Temperature & Ride Safety

The ride safety indicator uses **wet bulb temperature** rather than heat index because wet bulb accounts for evaporative cooling capacity — critical for assessing heat stress risk in horses during exercise.

**Calculation:** The [Stull (2011)](https://journals.ametsoc.org/view/journals/apme/50/11/jamc-d-11-0143.1.xml) empirical approximation:

```
Tw = T·atan(0.151977·√(RH+8.313659)) + atan(T+RH) - atan(RH-1.676331)
     + 0.00391838·RH^1.5·atan(0.023101·RH) - 4.686035
```

Where `T` = air temperature (°C) and `RH` = relative humidity (%).

**Thresholds (conservative, horse-safe):**

| Wet Bulb Temp | Status | Meaning |
|---------------|--------|---------|
| Below 77°F (25°C) | Safe | Comfortable conditions for riding |
| 77–82°F (25–28°C) | Use Caution | Take frequent breaks, watch for heat stress |
| 82°F+ (28°C+) | Too Hot to Ride | Postpone riding, ensure shade and water |

### File Structure

```
├── index.html              Main landing page
├── dashboard.html          Weather dashboard
├── css/
│   ├── variables.css       CSS custom properties (design tokens)
│   ├── base.css            Reset, typography, animations
│   ├── components.css      Cards, badges, indicators, header
│   ├── index.css           Main page layout
│   └── dashboard.css       Dashboard grid layout
├── js/
│   ├── config.js           API token, station ID, thresholds
│   ├── api.js              Tempest API client with caching + auto-refresh
│   ├── wetbulb.js          Stull formula + ride safety logic
│   ├── weather-utils.js    Unit conversions, formatting helpers
│   ├── index.js            Main page rendering
│   └── dashboard.js        Dashboard rendering
└── icons/
    └── weather-icons.svg   SVG sprite sheet
```

### Key JavaScript Modules

| Module | Purpose |
|--------|---------|
| `config.js` | API token, station ID `142632`, refresh interval, wet bulb thresholds |
| `api.js` | `WeatherAPI.fetchWeather()` with 60s cache, `startAutoRefresh()` for periodic updates |
| `wetbulb.js` | `calculateWetBulb(tempC, rh)` returns wet bulb °C; `getRideStatus(wbC)` returns safety status |
| `weather-utils.js` | `cToF()`, `msToMph()`, `mmToIn()`, `degreesToCardinal()`, `uvLabel()`, formatting functions |

## Deployment

### GitHub Pages

1. Go to **Settings → Pages** in this repository
2. Set **Source** to "Deploy from a branch"
3. Select the branch and **root** (`/`) as the folder
4. Save — the site will be live at `https://<username>.github.io/LHF-Tempest/`

No build step is needed. All files are served as-is.

### Local Development

Open `index.html` directly in a browser, or serve with any static file server:

```bash
npx serve .
```

Then visit `http://localhost:3000`.

## Configuration

All configuration lives in `js/config.js`:

| Setting | Default | Description |
|---------|---------|-------------|
| `STATION_ID` | `142632` | Tempest weather station ID |
| `TEMPEST_TOKEN` | *(set)* | Read-only Tempest API personal access token |
| `REFRESH_INTERVAL` | `60000` | Auto-refresh interval in milliseconds |
| `CACHE_TTL` | `60000` | Client-side cache duration in milliseconds |
| `RIDE_SAFE_MAX` | `25` (°C) | Wet bulb below this = Safe to Ride |
| `RIDE_CAUTION_MAX` | `28` (°C) | Wet bulb at or above this = Too Hot to Ride |

## Design

The site uses a **modern rustic** aesthetic — modern farmhouse meets clean tech:

- **Palette:** Cream (#FAF7F2), linen (#F0EBE3), bark (#5C4A32), sage (#7A8B6F), forest (#4A6741)
- **Typography:** Inter (Google Fonts) with system font fallbacks
- **Shadows:** Warm-toned soft shadows using brown-based rgba values
- **Animations:** Fade-in on load with staggered delays, pulsing glow on danger state
- **Responsive:** Mobile-first grid — 1 column → 2 → 3 → 4 columns across breakpoints
- **CSS Variables:** All design tokens in `css/variables.css` for easy theming
