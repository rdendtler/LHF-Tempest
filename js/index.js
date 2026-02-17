/**
 * Main page rendering — fetches weather data, calculates wet bulb,
 * renders ride indicator and condition summary cards.
 */

(function () {
  'use strict';

  const rideEl = document.getElementById('ride-indicator');
  const gridEl = document.getElementById('conditions-grid');
  const updatedEl = document.getElementById('last-updated');
  const footerEl = document.getElementById('footer-updated');

  function renderRideIndicator(data) {
    const wb = calculateWetBulb(data.air_temperature, data.relative_humidity);
    const ride = getRideStatus(wb);
    const wbF = cToF(wb);

    rideEl.innerHTML = `
      <div class="ride-indicator ride-indicator--${ride.status}">
        <svg class="ride-indicator-icon"><use href="icons/weather-icons.svg${ride.icon}"></use></svg>
        <div class="ride-indicator-content">
          <div class="ride-indicator-label">${ride.label}</div>
          <div class="ride-indicator-message">${ride.message}</div>
        </div>
        <div class="ride-indicator-temp">
          <div class="ride-indicator-temp-value">${wbF.toFixed(0)}°</div>
          <div class="ride-indicator-temp-label">Wet Bulb °F</div>
        </div>
      </div>
    `;
  }

  function renderConditions(data) {
    const windDir = degreesToCardinal(data.wind_direction);

    gridEl.innerHTML = `
      <!-- Temperature -->
      <div class="card fade-in-up delay-1">
        <svg class="card-icon"><use href="icons/weather-icons.svg#icon-temp"></use></svg>
        <div class="card-label">Temperature</div>
        <div class="card-value">${formatTemp(data.air_temperature)}</div>
        <div class="card-detail">Feels like ${formatTemp(data.feels_like)}</div>
      </div>

      <!-- Humidity -->
      <div class="card fade-in-up delay-2">
        <svg class="card-icon"><use href="icons/weather-icons.svg#icon-humidity"></use></svg>
        <div class="card-label">Humidity</div>
        <div class="card-value">${safeVal(data.relative_humidity, '--')}<span class="unit">%</span></div>
        <div class="card-detail">Dew point ${formatTemp(data.dew_point)}</div>
      </div>

      <!-- Wind -->
      <div class="card fade-in-up delay-3">
        <svg class="card-icon"><use href="icons/weather-icons.svg#icon-wind"></use></svg>
        <div class="card-label">Wind</div>
        <div class="card-value">${formatWind(data.wind_avg)}</div>
        <div class="card-detail">${windDir} &middot; Gusts ${formatWind(data.wind_gust)}</div>
      </div>

      <!-- Rain -->
      <div class="card fade-in-up delay-4">
        <svg class="card-icon"><use href="icons/weather-icons.svg#icon-rain"></use></svg>
        <div class="card-label">Rain Today</div>
        <div class="card-value">${formatRain(data.precip_accum_local_day)}</div>
        <div class="card-detail">${data.precip > 0 ? 'Currently raining' : 'No current rain'}</div>
      </div>
    `;
  }

  function renderUpdated(data) {
    const timeAgo = formatTimeAgo(data.timestamp);
    const isStale = data.stale;

    const dotClass = isStale ? 'status-dot--stale' : 'status-dot--live';
    const label = isStale
      ? `Updated ${timeAgo} (connection issue)`
      : `Updated ${timeAgo}`;

    updatedEl.innerHTML = `
      <span class="status-dot ${dotClass}"></span>
      <span>${label}</span>
    `;

    if (footerEl) {
      footerEl.textContent = `Last updated: ${formatTimestamp(data.timestamp)}`;
    }
  }

  function renderError() {
    rideEl.innerHTML = `
      <div class="error-message">
        <h3>Weather Data Unavailable</h3>
        <p>Unable to reach the weather station. Will retry automatically.</p>
        <button class="btn btn-secondary" onclick="location.reload()">Retry Now</button>
      </div>
    `;
  }

  // Start auto-refresh
  WeatherAPI.startAutoRefresh(
    function onData(data) {
      renderRideIndicator(data);
      renderConditions(data);
      renderUpdated(data);
    },
    function onError(err) {
      console.error('Weather fetch error:', err);
      if (!WeatherAPI.getCached()) {
        renderError();
      }
    }
  );
})();
