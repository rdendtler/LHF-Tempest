/**
 * Tempest Weather API client with client-side caching and auto-refresh
 */

const WeatherAPI = (() => {
  let cache = { data: null, timestamp: 0 };

  /**
   * Fetch weather observations from Tempest API.
   * Returns cached data if less than CACHE_TTL old.
   * @param {boolean} forceRefresh - bypass cache
   * @returns {Promise<Object>} shaped weather data
   */
  async function fetchWeather(forceRefresh = false) {
    const now = Date.now();

    if (!forceRefresh && cache.data && (now - cache.timestamp) < CONFIG.CACHE_TTL) {
      return cache.data;
    }

    const url = `${CONFIG.API_BASE}/observations/station/${CONFIG.STATION_ID}?token=${CONFIG.TEMPEST_TOKEN}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Tempest API error: ${response.status}`);
    }

    const raw = await response.json();
    const obs = raw.obs && raw.obs[0];

    if (!obs) {
      throw new Error('No observation data available');
    }

    const shaped = {
      timestamp: obs.timestamp,
      air_temperature: obs.air_temperature,
      feels_like: obs.feels_like,
      dew_point: obs.dew_point,
      relative_humidity: obs.relative_humidity,
      wind_avg: obs.wind_avg,
      wind_gust: obs.wind_gust,
      wind_lull: obs.wind_lull,
      wind_direction: obs.wind_direction,
      sea_level_pressure: obs.sea_level_pressure,
      pressure_trend: obs.pressure_trend,
      precip: obs.precip,
      precip_accum_local_day: obs.precip_accum_local_day,
      solar_radiation: obs.solar_radiation,
      uv: obs.uv,
      brightness: obs.brightness,
      lightning_strike_count: obs.lightning_strike_count,
      lightning_strike_last_distance: obs.lightning_strike_last_distance,
      lightning_strike_last_epoch: obs.lightning_strike_last_epoch,
      heat_index: obs.heat_index,
      wind_chill: obs.wind_chill,
      station_name: raw.station_name || 'Little Hill Farm',
    };

    cache = { data: shaped, timestamp: now };
    return shaped;
  }

  /**
   * Get cached data (may be null if never fetched)
   */
  function getCached() {
    return cache.data;
  }

  /**
   * Start auto-refreshing. Calls callback immediately, then every interval.
   * @param {Function} callback - async fn(data) called with weather data
   * @param {Function} onError - fn(error) called on fetch failure
   * @returns {number} interval ID (use clearInterval to stop)
   */
  function startAutoRefresh(callback, onError) {
    async function refresh() {
      try {
        const data = await fetchWeather(true);
        callback(data);
      } catch (err) {
        // If we have stale cached data, pass it along with a warning
        if (cache.data) {
          callback({ ...cache.data, stale: true });
        }
        if (onError) onError(err);
      }
    }

    // Initial fetch
    refresh();

    // Schedule recurring fetches
    return setInterval(refresh, CONFIG.REFRESH_INTERVAL);
  }

  return { fetchWeather, getCached, startAutoRefresh };
})();
