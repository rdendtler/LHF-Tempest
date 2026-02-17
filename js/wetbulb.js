/**
 * Wet Bulb Temperature Calculator & Ride Safety Assessment
 *
 * Uses the Stull (2011) empirical approximation for wet bulb temperature:
 *   Tw = T*atan(0.151977*sqrt(RH+8.313659)) + atan(T+RH) - atan(RH-1.676331)
 *        + 0.00391838*(RH^1.5)*atan(0.023101*RH) - 4.686035
 *
 * Valid for T in [-20, 50]°C, RH in [5, 99]%
 * Mean absolute error < 0.3°C
 *
 * Reference: Stull, R. (2011). "Wet-Bulb Temperature from Relative Humidity
 * and Air Temperature." J. Appl. Meteor. Climatol., 50, 2267-2269.
 */

const RIDE_STATUS = Object.freeze({
  SAFE: 'safe',
  CAUTION: 'caution',
  DANGER: 'danger',
});

/**
 * Calculate wet bulb temperature using Stull (2011) approximation.
 * @param {number} tempC - Air temperature in degrees Celsius
 * @param {number} rh - Relative humidity in percent (e.g., 65 for 65%)
 * @returns {number} Wet bulb temperature in degrees Celsius
 */
function calculateWetBulb(tempC, rh) {
  const t = Math.max(-20, Math.min(50, tempC));
  const h = Math.max(5, Math.min(99, rh));

  return (
    t * Math.atan(0.151977 * Math.sqrt(h + 8.313659)) +
    Math.atan(t + h) -
    Math.atan(h - 1.676331) +
    0.00391838 * Math.pow(h, 1.5) * Math.atan(0.023101 * h) -
    4.686035
  );
}

/**
 * Determine ride safety status from wet bulb temperature.
 * Uses conservative thresholds safe for horses.
 *
 * @param {number} wetBulbC - Wet bulb temperature in Celsius
 * @returns {{ status: string, label: string, message: string, icon: string }}
 */
function getRideStatus(wetBulbC) {
  const wbF = cToF(wetBulbC);

  if (wetBulbC >= CONFIG.RIDE_CAUTION_MAX) {
    return {
      status: RIDE_STATUS.DANGER,
      label: 'Too Hot to Ride',
      message: `Wet bulb ${wbF.toFixed(0)}°F — dangerous for horses. Postpone riding and ensure shade and water are available.`,
      icon: '#icon-stop',
    };
  }

  if (wetBulbC >= CONFIG.RIDE_SAFE_MAX) {
    return {
      status: RIDE_STATUS.CAUTION,
      label: 'Use Caution',
      message: `Wet bulb ${wbF.toFixed(0)}°F — take frequent breaks and watch for signs of heat stress in horses.`,
      icon: '#icon-warning',
    };
  }

  return {
    status: RIDE_STATUS.SAFE,
    label: 'Safe to Ride',
    message: `Wet bulb ${wbF.toFixed(0)}°F — conditions are comfortable for riding.`,
    icon: '#icon-check',
  };
}
