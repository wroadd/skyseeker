/* Feldstein–Starkov empirical oval, Sigernes et al. (2011), equations 1–3,
   table 1 and appendix A. https://doi.org/10.1051/swsc/2011003
   Estimates the overhead belt only. A single three-hour Kp cannot resolve
   short-lived arcs or tell us how bright or visible they will be. */
const auroraOval = (() => {
  'use strict';
  const rad = Math.PI / 180;
  // Use the same WMM2025 centred dipole and ellipsoid as aurora.js.
  const sinPole = Math.sin(80.79 * rad), cosPole = Math.cos(80.79 * rad);

  // Rows b0…b3, columns A0…A3 (degrees), α1…α3 (hours).
  // Use the main oval (m=0,1), excluding the separate diffuse edge (m=2).
  const poleward = [
    [-0.07, -10.06, -4.44, -3.77, -6.61,  6.37, -4.48],
    [24.54,  19.83,  7.47,  7.90, 10.17, -1.10, 10.16],
    [-12.53, -9.33, -3.01, -4.73, -5.80,  0.34, -5.87],
    [ 2.15,   1.24,  0.25,  0.91,  1.19, -0.38,  0.98]
  ];
  const equatorward = [
    [ 1.61, -9.59, -12.07, -6.56, -2.22, -23.98, -20.07],
    [23.21, 17.78,  17.49, 11.44,  1.50,  42.79,  36.67],
    [-10.97,-7.20,  -7.96, -6.73, -0.58, -26.96, -24.20],
    [ 2.03,  0.96,   1.15,  1.31,  0.08,   5.56,   5.11]
  ];

  function boundary(table, x) {
    const [a0, a1, a2, a3, h1, h2, h3] = table[0].map((b, i) =>
      b + x * (table[1][i] + x * (table[2][i] + x * table[3][i])));
    // Both t and the phase shifts are angular here. The harmonic number
    // multiplies t alone. Output is angular distance from the pole in degrees.
    const p1 = 15 * rad * h1, p2 = 15 * rad * h2, p3 = 15 * rad * h3;
    return t => a0 + a1 * Math.cos(t + p1) + a2 * Math.cos(2*t + p2) + a3 * Math.cos(3*t + p3);
  }

  // Transpose of the rotation in eq. 15. Inputs are geocentric, in radians.
  function magnetic(phi, lambda) {
    const offset = lambda + 72.76 * rad;
    const x = Math.cos(phi) * Math.cos(offset), z = Math.sin(phi);
    return {
      x: sinPole * x - cosPole * z,
      y: Math.cos(phi) * Math.sin(offset),
      z: cosPole * x + sinPole * z
    };
  }

  function model(kp, time) {
    if (!Number.isFinite(kp) || kp < 0 || kp > 9 || !Number.isFinite(time)) return null;
    const date = new Date(time);
    const A = typeof module !== 'undefined' && module.exports
      ? require('./vendor/astronomy.browser.min.js') : globalThis.Astronomy;
    if (!Number.isFinite(+date) || !A) return null;

    const al = 18 - 12.3*kp + 27.2*kp**2 - 2*kp**3;
    const x = Math.log10(Math.abs(al));
    const inner = boundary(poleward, x), outer = boundary(equatorward, x);

    // Magnetic noon follows the subsolar meridian (eq. 13). Compute the
    // geocentric Sun in true equatorial coordinates of date before rotating.
    const sun = A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(date), A.GeoVector('Sun', date, true)));
    const direction = magnetic(sun.dec * rad, (sun.ra - A.SiderealTime(date)) * 15 * rad);
    const noon = Math.atan2(direction.y, direction.x);

    function contains(lat, lon) {
      if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon)) return false;
      const phi = Math.atan((1 - 0.00669438) * Math.tan(lat * rad));
      const point = magnetic(phi, lon * rad);
      // Mirror in the magnetic equator at equal local time, not at antipodes.
      const distance = Math.acos(Math.min(1, Math.abs(point.z))) / rad;
      const t = Math.PI + Math.atan2(point.y, point.x) - noon;
      return distance <= outer(t) && distance >= inner(t);
    }
    return {contains};
  }

  return {model};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = auroraOval;
