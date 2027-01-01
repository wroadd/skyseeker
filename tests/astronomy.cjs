'use strict';
// Run from the repository root with: node tests/astronomy.cjs
const assert = require('node:assert/strict');
const A = require('../vendor/astronomy.browser.min.js');
const { bodyHorizon, starHorizon, project, twoHourPath } = require('../sky-map.js');

function near(actual, expected, tolerance, label) {
  assert.ok(Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`);
}

// Skyfield reference positions from Stellarium Web Engine, Atlanta, no refraction.
// https://github.com/Stellarium/stellarium-web-engine/blob/68d8ce7f827c0761c958e664dd52bb000ead01ec/src/frames.c#L357-L399
// https://github.com/Stellarium/stellarium-web-engine/blob/68d8ce7f827c0761c958e664dd52bb000ead01ec/src/frames.c#L423-L440
const date = new Date('2018-11-28T00:00:00Z');
const observer = new A.Observer(33.749, -84.388, 0);
for (const [body, altitude, azimuth] of [
  ['Sun', -18.55686, 256.37735],
  ['Moon', -30.68462, 33.64319],
  ['Venus', -43.45539, 290.51172]
]) {
  const { alt, az } = bodyHorizon(A, body, date, observer, null);
  near(alt, altitude, 0.01, body + ' altitude');
  near(az, azimuth, 0.01, body + ' azimuth');
}

// At J2000 the mean north celestial pole is due north at the observer's latitude
// to within a small nutation offset. Handle the azimuth wrap on either side of 0°.
const epoch = new Date('2000-01-01T12:00Z');
const pole = A.VectorFromSphere(new A.Spherical(90, 0, 1), epoch);
const north = starHorizon(A, pole, A.Rotation_EQJ_HOR(epoch, observer), null);
near(north.alt, observer.latitude, 0.01, 'Pole altitude');
near(Math.min(north.az, 360 - north.az), 0, 0.01, 'Pole azimuth');

// An overhead chart has east on the left. The zenith is always the centre.
for (const [alt, az, x, y] of [
  [0, 0, 0, -90], [0, 90, -90, 0], [0, 180, 0, 90], [0, 270, 90, 0],
  [0, 360, 0, -90], [60, 90, -30, 0], [90, 123, 0, 0]
]) {
  const point = project(alt, az, 90);
  near(point.x, x, 1e-10, `x at ${alt}°, ${az}°`);
  near(point.y, y, 1e-10, `y at ${alt}°, ${az}°`);
}

// The illuminated fraction depends on the Sun–Moon–Earth angle at the Moon.
// https://github.com/CelestiaProject/Celestia/blob/6e17cd9e7e64f46e8fb3f15b143d653dcd6c8405/src/celengine/body.cpp#L901-L913
// https://github.com/Stellarium/stellarium-web-engine/blob/68d8ce7f827c0761c958e664dd52bb000ead01ec/src/modules/planets.c#L458-L468
for (const days of [0, 7, 14, 21]) {
  const when = new Date(+date + days * 86400000);
  const { hc, gc, phase_fraction } = A.Illumination(A.Body.Moon, when);
  const cosine = (hc.x * gc.x + hc.y * gc.y + hc.z * gc.z) / (hc.Length() * gc.Length());
  near(phase_fraction, (1 + cosine) / 2, 1e-10, 'Moon ' + when.toISOString());
}

const twoHoursLater = new Date(+date+7200000);
const moonPath = twoHourPath(A,{id:'Moon'},date,observer);
const polePath = twoHourPath(A,{vector:pole},date,observer);
assert.equal(moonPath.length,13);
assert.deepEqual(moonPath[0], bodyHorizon(A,'Moon',date,observer));
assert.deepEqual(moonPath.at(-1), bodyHorizon(A,'Moon',twoHoursLater,observer));
assert.deepEqual(polePath.at(-1), starHorizon(A,pole,A.Rotation_EQJ_HOR(twoHoursLater,observer)));
console.log('PASS: 3 horizon positions, celestial pole, 7 chart projections, 4 Moon illumination checks, 2 sky tracks');
