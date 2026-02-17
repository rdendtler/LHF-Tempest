/**
 * Weather utility functions: unit conversions, formatting, labels
 */

// --- Unit Conversions ---

function cToF(c) {
  return (c * 9) / 5 + 32;
}

function msToMph(ms) {
  return ms * 2.23694;
}

function mmToIn(mm) {
  return mm / 25.4;
}

function mbToInHg(mb) {
  return mb * 0.02953;
}

// --- Wind Direction ---

function degreesToCardinal(deg) {
  if (deg == null) return '--';
  const dirs = [
    'N','NNE','NE','ENE','E','ESE','SE','SSE',
    'S','SSW','SW','WSW','W','WNW','NW','NNW',
  ];
  return dirs[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
}

// --- UV Index ---

function uvLabel(uv) {
  if (uv == null) return '--';
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  if (uv < 11) return 'Very High';
  return 'Extreme';
}

function uvColor(uv) {
  if (uv == null) return 'var(--color-wood)';
  if (uv < 3) return 'var(--color-safe)';
  if (uv < 6) return 'var(--color-caution)';
  if (uv < 8) return '#E67E22';
  if (uv < 11) return 'var(--color-danger)';
  return '#8B2252';
}

// --- Formatting ---

function formatTemp(c) {
  if (c == null) return '--';
  return `${cToF(c).toFixed(0)}°F`;
}

function formatWind(ms) {
  if (ms == null) return '--';
  return `${msToMph(ms).toFixed(0)} mph`;
}

function formatRain(mm) {
  if (mm == null) return '--';
  return `${mmToIn(mm).toFixed(2)} in`;
}

function formatPressure(mb) {
  if (mb == null) return '--';
  return `${mbToInHg(mb).toFixed(2)} inHg`;
}

function formatTimestamp(epoch) {
  if (!epoch) return '--';
  const date = new Date(epoch * 1000);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatTimeAgo(epoch) {
  if (!epoch) return '';
  const seconds = Math.floor(Date.now() / 1000) - epoch;
  if (seconds < 60) return 'Just now';
  if (seconds < 120) return '1 min ago';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 7200) return '1 hour ago';
  return `${Math.floor(seconds / 3600)} hours ago`;
}

// --- Safe value access ---

function safeVal(val, fallback) {
  return val != null ? val : fallback;
}
