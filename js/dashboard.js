/**
 * Dashboard page rendering — comprehensive weather detail cards
 */

(function () {
  'use strict';

  const bannerEl = document.getElementById('ride-banner');
  const gridEl = document.getElementById('dashboard-grid');
  const updatedEl = document.getElementById('dash-updated');
  const footerEl = document.getElementById('footer-updated');

  function renderBanner(data) {
    const wb = calculateWetBulb(data.air_temperature, data.relative_humidity);
    const ride = getRideStatus(wb);
    const wbF = cToF(wb);

    bannerEl.innerHTML = `
      <div class="ride-banner ride-banner--${ride.status}">
        <svg class="ride-banner-icon"><use href="icons/weather-icons.svg${ride.icon}"></use></svg>
        <span class="ride-banner-text">${ride.label}</span>
        <span class="ride-banner-detail">Wet Bulb: ${wbF.toFixed(0)}°F</span>
      </div>
    `;
  }

  function pressureTrendLabel(trend) {
    if (trend == null) return '';
    if (trend === 'rising' || trend === 'Rising') return 'Rising';
    if (trend === 'falling' || trend === 'Falling') return 'Falling';
    if (typeof trend === 'number') {
      if (trend > 0) return 'Rising';
      if (trend < 0) return 'Falling';
    }
    return 'Steady';
  }

  function pressureTrendArrow(trend) {
    const label = pressureTrendLabel(trend);
    if (label === 'Rising') return '&#8599;';
    if (label === 'Falling') return '&#8600;';
    return '&#8594;';
  }

  function renderGrid(data) {
    const wb = calculateWetBulb(data.air_temperature, data.relative_humidity);
    const wbF = cToF(wb);
    const ride = getRideStatus(wb);
    const windDir = degreesToCardinal(data.wind_direction);
    const windDeg = safeVal(data.wind_direction, 0);
    const humidity = safeVal(data.relative_humidity, 0);
    const uvVal = safeVal(data.uv, 0);

    // Map UV to bar position (0-11+ mapped to 0-100%)
    const uvPct = Math.min((uvVal / 12) * 100, 100);

    // Map wet bulb to threshold bar position
    // Range: 15°C (59°F) to 35°C (95°F) mapped to 0-100%
    const wbPct = Math.max(0, Math.min(100, ((wb - 15) / 20) * 100));

    gridEl.innerHTML = `
      <!-- Temperature -->
      <div class="card fade-in-up delay-1">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-temp"></use></svg>
          <span class="card-label">Temperature</span>
        </div>
        <div class="dashboard-card-value">${formatTemp(data.air_temperature)}</div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Feels Like</span>
            <span class="detail-row-value">${formatTemp(data.feels_like)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Dew Point</span>
            <span class="detail-row-value">${formatTemp(data.dew_point)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Heat Index</span>
            <span class="detail-row-value">${formatTemp(data.heat_index)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Wind Chill</span>
            <span class="detail-row-value">${formatTemp(data.wind_chill)}</span>
          </div>
        </div>
      </div>

      <!-- Humidity -->
      <div class="card fade-in-up delay-2">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-humidity"></use></svg>
          <span class="card-label">Humidity</span>
        </div>
        <div class="humidity-gauge" style="--humidity-pct: ${humidity}%">
          <span class="humidity-gauge-value">${humidity}%</span>
        </div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Relative Humidity</span>
            <span class="detail-row-value">${humidity}%</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Dew Point</span>
            <span class="detail-row-value">${formatTemp(data.dew_point)}</span>
          </div>
        </div>
      </div>

      <!-- Wind -->
      <div class="card fade-in-up delay-3">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-wind"></use></svg>
          <span class="card-label">Wind</span>
        </div>
        <div class="compass">
          <span class="compass-label compass-n">N</span>
          <span class="compass-label compass-s">S</span>
          <span class="compass-label compass-e">E</span>
          <span class="compass-label compass-w">W</span>
          <div class="compass-arrow" style="transform: rotate(${windDeg}deg)"></div>
        </div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Average</span>
            <span class="detail-row-value">${formatWind(data.wind_avg)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Gust</span>
            <span class="detail-row-value">${formatWind(data.wind_gust)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Lull</span>
            <span class="detail-row-value">${formatWind(data.wind_lull)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Direction</span>
            <span class="detail-row-value">${windDir} (${windDeg}°)</span>
          </div>
        </div>
      </div>

      <!-- Pressure -->
      <div class="card fade-in-up delay-4">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-pressure"></use></svg>
          <span class="card-label">Pressure</span>
        </div>
        <div class="dashboard-card-value">
          ${formatPressure(data.sea_level_pressure)}
        </div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Trend</span>
            <span class="detail-row-value">${pressureTrendArrow(data.pressure_trend)} ${pressureTrendLabel(data.pressure_trend)}</span>
          </div>
        </div>
      </div>

      <!-- Rain -->
      <div class="card fade-in-up delay-5">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-rain"></use></svg>
          <span class="card-label">Rain</span>
        </div>
        <div class="dashboard-card-value">${formatRain(data.precip_accum_local_day)}</div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Today</span>
            <span class="detail-row-value">${formatRain(data.precip_accum_local_day)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Current</span>
            <span class="detail-row-value">${data.precip > 0 ? 'Raining' : 'None'}</span>
          </div>
        </div>
      </div>

      <!-- Solar & UV -->
      <div class="card fade-in-up delay-6">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-sun"></use></svg>
          <span class="card-label">Solar &amp; UV</span>
        </div>
        <div class="dashboard-card-value" style="color:${uvColor(data.uv)}">
          UV ${safeVal(data.uv, '--')}
          <span class="unit">${uvLabel(data.uv)}</span>
        </div>
        <div class="uv-bar">
          <div class="uv-bar-marker" style="left:${uvPct}%"></div>
        </div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Solar Radiation</span>
            <span class="detail-row-value">${safeVal(data.solar_radiation, '--')} W/m&sup2;</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Brightness</span>
            <span class="detail-row-value">${data.brightness != null ? data.brightness.toLocaleString() + ' lux' : '--'}</span>
          </div>
        </div>
      </div>

      <!-- Lightning -->
      <div class="card fade-in-up delay-7">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-lightning"></use></svg>
          <span class="card-label">Lightning</span>
        </div>
        <div class="dashboard-card-value">
          ${safeVal(data.lightning_strike_count, 0)}
          <span class="unit">strikes</span>
        </div>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-row-label">Last Strike</span>
            <span class="detail-row-value">${data.lightning_strike_last_distance != null ? data.lightning_strike_last_distance.toFixed(0) + ' mi' : 'None detected'}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Last Detected</span>
            <span class="detail-row-value">${data.lightning_strike_last_epoch ? formatTimeAgo(data.lightning_strike_last_epoch) : '--'}</span>
          </div>
        </div>
      </div>

      <!-- Wet Bulb Detail -->
      <div class="card fade-in-up delay-8">
        <div class="dashboard-card-header">
          <svg class="card-icon"><use href="icons/weather-icons.svg#icon-wetbulb"></use></svg>
          <span class="card-label">Wet Bulb</span>
        </div>
        <div class="dashboard-card-value" style="color: var(--color-${ride.status === 'danger' ? 'danger' : ride.status === 'caution' ? 'caution' : 'safe'})">
          ${wbF.toFixed(1)}°F
        </div>
        <div class="wb-threshold-bar">
          <div class="wb-threshold-bar-marker" style="left:${wbPct}%"></div>
        </div>
        <div class="wb-threshold-labels">
          <span>Safe</span>
          <span>Caution</span>
          <span>Too Hot</span>
        </div>
        <div class="detail-rows" style="margin-top:var(--space-4)">
          <div class="detail-row">
            <span class="detail-row-label">Status</span>
            <span class="detail-row-value" style="color: var(--color-${ride.status === 'danger' ? 'danger' : ride.status === 'caution' ? 'caution' : 'safe'})">${ride.label}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Air Temp</span>
            <span class="detail-row-value">${formatTemp(data.air_temperature)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-row-label">Humidity</span>
            <span class="detail-row-value">${humidity}%</span>
          </div>
        </div>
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
    gridEl.innerHTML = `
      <div class="error-message" style="grid-column: 1/-1">
        <h3>Weather Data Unavailable</h3>
        <p>Unable to reach the weather station. Will retry automatically.</p>
        <button class="btn btn-secondary" onclick="location.reload()">Retry Now</button>
      </div>
    `;
  }

  // Start auto-refresh
  WeatherAPI.startAutoRefresh(
    function onData(data) {
      renderBanner(data);
      renderGrid(data);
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
