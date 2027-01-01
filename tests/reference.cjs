'use strict';
// Offline release check: node tests/reference.cjs. See docs/validation.md.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { runInNewContext } = require('node:vm');
const A = require('../vendor/astronomy.browser.min.js');
const { bodyHorizon, starHorizon, twoHourPath } = require('../sky-map.js');
const reference = require('./reference.json');

// Preselected limits in degrees of great-circle separation. The second allows
// for different refraction models near the horizon.
const limits = { vacuum: 0.02, atmosphere: 0.05 };
const names = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Polaris','Acrux'];
const sites = ['Budapest','New York','Kathmandu','Sydney','Quito','Tromsø'];
const times = reference.utc.map(iso => new Date(iso));
assert.equal(times.length, 8);
assert.equal(new Set(times.map(Number)).size, 8);
assert.equal(new Set(Object.values(reference.sites).map(String)).size, sites.length);
assert.deepEqual(reference.degrees, ['altitude','azimuth','altitude_10C_1010mbar']);

const window = {};
runInNewContext(fs.readFileSync(require.resolve('../vendor/sky-stars.js'), 'utf8'), {window});
const vectors = {};
for (const name of ['Polaris','Acrux']) {
  const [ra,dec] = window.skyStars.find(row => row[3] === name);
  vectors[name] = A.VectorFromSphere(new A.Spherical(dec,15*ra,1),new Date('2000-01-01T12:00Z'));
}

// Haversine distance handles both the 0/360° wrap and azimuth near the zenith.
const rad = Math.PI / 180;
function separation({alt,az}, h, a) {
  const q = Math.sin((alt-h)*rad/2)**2 +
    Math.cos(alt*rad)*Math.cos(h*rad)*Math.sin((az-a)*rad/2)**2;
  return 2 * Math.asin(Math.sqrt(Math.min(1, q))) / rad;
}
const stats = {};
const failures = [];
function check(group, mode, point, h, az, label) {
  const delta = separation(point,h,az);
  const bucket = stats[group] ??= {count:0, max:0, sum:0, worst:''};
  assert.ok(Number.isFinite(delta), label);
  bucket.count++;
  bucket.sum += delta;
  if (delta > bucket.max) Object.assign(bucket,{max:delta,worst:label});
  if (delta > limits[mode]) failures.push(group+' '+label+' '+delta+'° > '+limits[mode]+'°');
}

console.log(reference.source, '· maximum angular separation in degrees');
for (const site of sites) {
  const observer = new A.Observer(...reference.sites[site],0);
  const errors = [];
  const refracted = [];
  for (const id of names) {
    const vector = vectors[id];
    const rows = reference.samples[site][id];
    assert.equal(rows.length,times.length);
    let path;
    times.forEach((when,i) => {
      const row = rows[i];
      assert.equal(row.length,3);
      assert.ok(row.every(Number.isFinite));
      const [alt,az,apparent] = row;
      const label = site+' '+id+' '+reference.utc[i];
      const position = refraction => vector
        ? starHorizon(A,vector,A.Rotation_EQJ_HOR(when,observer),refraction)
        : bodyHorizon(A,id,when,observer,refraction);
      const vacuum = position(null);
      const normal = position(); // same default as the interactive map
      check('map without refraction','vacuum',vacuum,alt,az,label);
      errors.push(separation(vacuum,alt,az));

      if (i%2 === 0) {
        assert.equal(times[i+1]-when,7200000);
        path = twoHourPath(A,{id,vector},when,observer);
        assert.equal(path.length,13);
      }
      const endpoint = i%2 === 0 ? path[0] : path.at(-1);
      assert.deepEqual(endpoint,normal,label+' path endpoint');
      // Below the horizon the libraries extend refraction differently. Only
      // test refraction where the independent sky position is above the rim.
      if (apparent >= 0) {
        check('map with refraction','atmosphere',normal,apparent,az,label);
        refracted.push(separation(normal,apparent,az));
      }
    });
  }
  assert.equal(errors.length,72);
  assert.ok(refracted.length>0);
  console.log(site, errors.length, Math.max(...errors).toFixed(6), refracted.length, Math.max(...refracted).toFixed(6));
}
for (const [mode,s] of Object.entries(stats)) {
  console.log(mode, 'n='+s.count, 'mean='+(s.sum/s.count).toFixed(6)+'°',
    'max='+s.max.toFixed(6)+'°', 'at', s.worst);
}
assert.equal(failures.length,0,failures.join('\n'));
console.log('PASS: 6 sites × 8 times × 9 objects, including both ends of 216 two-hour paths.');
