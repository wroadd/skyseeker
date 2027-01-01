'use strict';
// Run with node tests/aurora-oval.cjs. No network or live clock required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {model} = require('../aurora-oval.js');
const winter = Date.parse('2027-01-01T10:30Z');
const summer = Date.parse('2027-06-21T02:25Z');

for (const kp of [NaN, null, true, '4', Infinity, -0.01, 9.01]) assert.equal(model(kp, winter), null);
for (const time of [NaN, null, '2027-01-01', Infinity, 1e17]) assert.equal(model(3, time), null);

// Independent reference calculations with explicit sums from Sigernes et al.
// Table 2, https://aurora.unis.no/doc/Sigernes_Oval.pdf#page=2
// Each pair gives the absolute magnetic latitudes at the two main boundaries.
// Subsolar magnetic longitudes use the USNO approximations for Sun and GMST:
// https://aa.usno.navy.mil/faq/sun_approx and https://aa.usno.navy.mil/faq/GAST
const samples = [
  // date, solar longitude, Kp, magnetic local hour, poleward, equatorward
  [winter,   92.14230, 0,     0, 71.51309, 69.90285],
  [winter,   92.14230, 2.33, 4.2, 73.75208, 66.22684],
  [winter,   92.14230, 5,   18.5, 72.35096, 67.38327],
  [summer, -145.01046, 9,     12, 74.53512, 69.61216],
  [summer, -145.01046, 7,     20, 72.69141, 64.50065],
  [summer, -145.01046, 4,      0, 72.73471, 62.58433]
];

// Apply the paper's forward rotation (eq. 15), then convert the geocentric
// latitude back to geodetic. Production code transforms in the other direction.
function geographic(latitude, longitude) {
  const rad = Math.PI / 180;
  const tilt = 9.21 * rad;
  const x = Math.cos(latitude * rad) * Math.cos(longitude * rad);
  const y = Math.cos(latitude * rad) * Math.sin(longitude * rad);
  const z = Math.sin(latitude * rad);
  const u = x * Math.cos(tilt) + z * Math.sin(tilt);
  const v = z * Math.cos(tilt) - x * Math.sin(tilt);
  return [
    Math.atan2(v, (1 - 0.00669438) * Math.hypot(u, y)) / rad,
    Math.atan2(y, u) / rad - 72.76
  ];
}

for (const [time, solar, kp, hour, pole, equator] of samples) {
  const oval = model(kp, time);
  const longitude = solar + (hour - 12) * 15;
  for (const hemisphere of [-1, 1]) {
    // Sample 0.02 degrees inside and outside each edge in both hemispheres.
    for (const [latitude, inside] of [
      [pole + 0.02, false], [pole - 0.02, true],
      [equator + 0.02, true], [equator - 0.02, false]
    ]) {
      const [lat, lon] = geographic(hemisphere * latitude, longitude);
      assert.equal(oval.contains(lat, lon), inside, `Kp ${kp}, ${hour} h, latitude ${hemisphere * latitude}°`);
      assert.equal(oval.contains(lat, (lon + 360) % 360), inside);
    }
  }
}

const storm = model(9, winter);
for (const point of [[0, 0], [90, 0], [-90, 0], [91, 0], [NaN, 0], [null, 0], [65, Infinity], [65, '19']]) {
  assert.equal(storm.contains(...point), false);
}
// Browser scripts may load the astronomy library after the model script.
const context = vm.createContext({});
context.window = context;
vm.runInContext(fs.readFileSync(require.resolve('../aurora-oval.js'), 'utf8'), context);
assert.equal(vm.runInContext('auroraOval.model(0, 0)', context), null);
vm.runInContext(fs.readFileSync(require.resolve('../vendor/astronomy.browser.min.js'), 'utf8'), context);
context.time = winter;
assert.equal(vm.runInContext('auroraOval.model(0, time).contains(69.221, -135.493)', context), true);
console.log('Auroral oval checks passed for both hemispheres and both longitude conventions.');
