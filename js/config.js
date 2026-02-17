// Little Hill Farm - Tempest Weather Station Configuration
const CONFIG = {
  // Tempest API
  TEMPEST_TOKEN: '8bbac51c-64fc-4f20-9000-dea6c4b8e17c',
  STATION_ID: 142632,
  API_BASE: 'https://swd.weatherflow.com/swd/rest',

  // Refresh interval (ms) — matches Tempest update cadence
  REFRESH_INTERVAL: 60000,

  // Client-side cache TTL (ms)
  CACHE_TTL: 60000,

  // Wet bulb ride safety thresholds (°C)
  // Conservative thresholds for horse safety
  RIDE_SAFE_MAX: 25,      // Below 25°C (77°F): Safe
  RIDE_CAUTION_MAX: 28,   // 25-28°C (77-82°F): Caution
                           // ≥28°C (82°F): Too Hot to Ride
};
