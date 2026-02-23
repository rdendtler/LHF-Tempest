# CLAUDE.md — Little Hill Farm Website

## Project Overview
Static website for Little Hill Farm, a private boutique hunter/jumper boarding facility. Includes a marketing homepage and live weather dashboard powered by a Tempest weather station.

## Tech Stack
- **Pure static HTML/CSS/JS** — no frameworks, no build step
- **Vanilla JavaScript (ES6+)** with IIFE modules
- **Custom CSS** with design tokens in `css/variables.css` (no Tailwind)
- **Google Fonts** — Inter typeface
- **Tempest Weather API** (WeatherFlow REST) for live weather data
- **Deployed on GitHub Pages**

## File Structure
```
index.html          — Farm marketing homepage
weather.html        — Current Weather page (ride safety + conditions)
dashboard.html      — Detailed weather dashboard (8 cards)
css/
  variables.css     — Design tokens (colors, spacing, typography)
  base.css          — Reset, animations, skeleton loaders
  components.css    — Shared components (header, cards, buttons, ride indicator)
  index.css         — Weather page layout
  homepage.css      — Homepage layout
  dashboard.css     — Dashboard layout
js/
  config.js         — API credentials, thresholds (loaded first)
  weather-utils.js  — Unit conversions, formatting
  wetbulb.js        — Wet bulb calculation & ride safety logic
  api.js            — Tempest API client with caching
  index.js          — Weather page rendering
  homepage.js       — Homepage ride badge + mobile menu
  dashboard.js      — Dashboard rendering
icons/
  weather-icons.svg — SVG sprite sheet
```

## Key Conventions
- **Script load order matters:** config → weather-utils → wetbulb → api → page-specific JS
- **CSS class prefixes:** `hp-` for homepage, no prefix for shared/weather components
- **Color palette:** Warm neutrals + nature accents. Design tokens in `variables.css`
- **Ride safety:** Based on wet bulb temperature (Stull 2011 formula). Thresholds: Safe <25°C, Caution 25-28°C, Danger ≥28°C
- **Images:** Currently using Unsplash stock URLs as placeholders — will be replaced with farm photos

## API Details
- **Tempest Station ID:** 142632
- **API refresh:** Every 60 seconds with client-side caching
- **Token:** Read-only, stored in `js/config.js`

## Development
- No build step — open HTML files directly or use `npx serve .`
- Mobile-first responsive design with breakpoints at 640px, 768px, 1024px, 1280px
