'use strict';
// Run with node tests/lab-events.cjs. No remote ephemeris or network needed.
const assert=require('node:assert/strict');
const A=require('../vendor/astronomy.browser.min.js');
const {catalogue,localView,sample,match}=require('../lab-events.js');
const {showers,nights,rank,duration}=require('../lab-meteors.js');
const minute=60000, hour=60*minute;
function near(actual,expected,tol){
  assert(Math.abs(actual-expected)<tol,`${actual} outside tolerance of ${expected}`);
}
const budapest=new A.Observer(47.4979,19.0402,104);
const tokyo=new A.Observer(35.6762,139.6503,0);
const year=catalogue(2027);
assert.equal(year.filter(e=>e.type==='solar').length,2);
assert.equal(year.filter(e=>e.type==='lunar').length,3);
assert(year.every((e,i)=>!i || year[i-1].at<e.at));
const august=year.find(e=>match(e,'2027-08-02T10:06Z'));
const partial=localView(august,budapest);
assert.equal(partial.kind,'partial');
assert.equal(partial.peak,partial.best.at);
assert.equal(partial.windows.length,1);
assert.deepEqual(partial.contacts.map(c=>c[0]),['start','peak','end']);
assert.equal(localView(august,tokyo).best,null);
assert.equal(localView(august,budapest,()=>90).windows.length,0);
assert.equal(localView(august,new A.Observer(25.6872,32.6396,0)).kind,'total');

// https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2027Aug02Tpath.html
// Point on the central line at greatest eclipse. The models differ by seconds.
const centre=localView(august,new A.Observer(25+30.3/60,33+11/60,0));
assert.equal(centre.kind,'total');
near(centre.peak,Date.parse('2027-08-02T10:06:37.7Z'),15000);
near(centre.best.points[0].alt,81.7,.3);
near(centre.best.points[0].az,202,.6);
near(centre.contacts[3][1]-centre.contacts[1][1],382600,7000);

// https://eclipse.gsfc.nasa.gov/LEcat5/LE2001-2100.html
// 23:14:06 TD - 76 seconds. Moonset in Tokyo precedes global peak.
const february=year.find(e=>e.type==='lunar');
const lunar=localView(february,tokyo);
near(lunar.peak,Date.parse('2027-02-20T23:12:50Z'),15000);
near(lunar.end-lunar.start,241*minute,minute);
assert.equal(lunar.kind,'penumbral');
assert(!sample(lunar,lunar.peak,tokyo).visible);
assert.equal(lunar.windows.length,1);
near(lunar.windows[0].end-lunar.windows[0].start,5*minute,minute);
assert.equal(localView(february,tokyo,()=>2).best,null);

const pair=year.find(e=>match(e,'2027-05-07T18:44Z'));
assert.deepEqual(pair.bodies,['Saturn','Venus']);
near(pair.at,Date.parse('2027-05-07T18:44Z'),minute);
const planets=localView(pair,tokyo);
assert(planets.windows.length>0);
for(const w of planets.windows){
  const mid=sample(planets,(w.start+w.end)/2,tokyo);
  assert(mid.dark && mid.points.every(p=>p.alt>0));
}
assert.equal(localView(pair,tokyo,()=>90).best,null);

// https://www.imo.net/files/meteor-shower/cal2027.pdf
assert.equal(showers.length,9);
assert.equal(showers[0].peak,Date.parse('2027-01-04T03:25Z'));
const per=showers.find(s=>s.code==='PER');
assert.equal(per.peak,Date.parse('2027-08-13T09:00Z'));
assert.equal(per.ra,48);
assert.equal(per.dec,58);
const three=nights(per,budapest,'Europe/Budapest');
assert.deepEqual(three.map(n=>n.ymd),['2027-08-11','2027-08-12','2027-08-13']);
assert.equal(nights(per,tokyo,'Asia/Tokyo')[1].ymd,'2027-08-13');
for(const n of rank(three)){
  assert.equal(n.rows.length,24);
  assert(n.best.score>0 && n.best.score<=1 && n.best.sun<=-12 && n.best.radiant.alt>0);
  assert(n.rows.every(p=>p.cloud===null));
  assert(n.rows.filter(p=>p.sun>-12).every(p=>p.score===0));
  assert(n.rows.every((p,i)=>!i || p.at-n.rows[i-1].at===hour));
}
assert(rank(three,()=>({cover:100})).every(n=>!n.best));
assert(rank(three,()=>({cover:0})).every(n=>n.best.cloud.cover===0));
assert(rank(nights(per,budapest,'Europe/Budapest',()=>90)).every(n=>!n.best));
assert.equal(duration(2*hour+12*minute+9500),'02:12:09');
console.log('Local eclipses, conjunctions, meteor geometry and weather ranking OK');
