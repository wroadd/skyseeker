'use strict';
// Run with node tests/aurora.cjs. All SWPC responses here are synthetic.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const A = require('../vendor/astronomy.browser.min.js');
const {utc, magneticLatitude, threshold, forecast24, outlook, localOval, localMap, indexGrid, evaluate} = require('../aurora.js');

const hour = 3600000;
const start = Date.parse('2027-01-01T09:00:00Z'), now = start + hour / 2;
const hu = {lat:47.498, lon:19.04};
const row = (n, kp) => ({
  time_tag: new Date(start + n * 3 * hour).toISOString().slice(0,19),
  observed: n < 0 ? 'observed' : n < 5 ? 'estimated' : 'predicted',
  kp
});
const forecast = Array.from({length:11}, (_,i) => row(i-1, i===0 || i===10 ? 9 : 2));
const oval = {
  'Observation Time':'2027-01-01T09:25:00Z',
  'Forecast Time':'2027-01-01T10:13:00Z',
  coordinates:[[19,47,0],[20,47,90],[359,-55,20],[0,-55,30]]
};

assert.equal(utc('2027-01-01T09:00:00'), start);
assert.equal(utc('2027-01-01 09:00:00.000'), start);
assert.equal(utc('2027-01-01T10:00:00+01:00'), start);
assert.equal(utc('2027-01-01T09:00:00Z'), start);
assert.ok(Number.isNaN(utc(null)));

const slots = forecast24([...forecast].reverse(), now);
assert.equal(slots.length,9); // Partial first and final three-hour bins.
assert.equal(slots[0].from, now);
assert.equal(slots.at(-1).to, now + 24 * hour);
assert.equal(Math.max(...slots.map(s=>s.kp)), 2);
assert.equal(forecast24(forecast, start).length,8);
assert.equal(forecast24(forecast.filter(r=>r.time_tag !== row(6).time_tag), now), null);
assert.equal(forecast24(forecast.filter(r=>r.time_tag !== row(8).time_tag), now), null);
assert.equal(forecast24(forecast, now, now - 2*hour), null);
assert.equal(forecast24(forecast.slice(1), now), null);
assert.equal(forecast24(forecast.slice(1), now, now).length,9);
assert.equal(forecast24([...forecast,row(3,8)], now), null);
for (const kp of [null, '', NaN, -1, 10, true]) {
  const damaged = forecast.map((r,i) => i===2 ? {...r,kp} : r);
  assert.equal(forecast24(damaged, now), null);
}

const latitude = magneticLatitude(hu);
assert.equal(threshold(latitude),8);
assert.equal(threshold(-latitude),8);
assert.equal(threshold(10),null);
const opposite = magneticLatitude({lat:-hu.lat,lon:hu.lon-180});
assert.ok(Math.abs(latitude+opposite) < 1e-8);
assert.equal(outlook(slots,8,()=>false),'bright');
assert.equal(outlook(slots,8,null),'unknown');
assert.equal(outlook(slots,8,()=>true),'unlikely');
assert.equal(outlook(slots,3,()=>true),'marginal');
assert.equal(outlook(slots,2,()=>true),'possible');
const high = slots.map((slot,i)=> i===0 ? {...slot,kp:9} : slot);
assert.equal(outlook(high,8,time=>time>=slots[0].to),'unlikely');
assert.equal(outlook(high,8,time=>time<slots[0].to),'possible');

assert.equal(localOval(oval,hu,now).value,0);
assert.equal(localOval(oval,{lat:-55,lon:-1},now).value,20);
assert.equal(localOval(oval,{lat:-55,lon:-0.1},now).value,30);
assert.equal(localOval(oval,{lat:55,lon:-1},now),null);
assert.equal(localOval(oval,hu,now+hour),null);
assert.equal(localOval({...oval,coordinates:[[19,47,null]]},hu,now),null);
assert.equal(localOval({...oval,coordinates:[[19,47,5],[19,47,0]]},hu,now),null);
const pixels=Array.from({length:360*181},(_,i)=>[Math.floor(i/181),i%181-90,i%101]);
const indexed=indexGrid([...pixels].reverse());
assert.equal(localOval(oval,{lat:-90,lon:-1},now,indexed).value,359*181%101);
assert.equal(localOval(oval,{lat:90,lon:0},now,indexed).value,180%101);
for (const pixel of [[0,-90,null],[0,91,2],[0,-90,101],[360,-90,8],pixels[1]]) {
  assert.equal(indexGrid([pixel,...pixels.slice(1)]),null);
}
// The target half hour can cross a UTC boundary. Never fill it from the
// previous three-hour block or assign an OVATION score to a modelled belt.
const switchAt=start+2.5*hour;
const britishMap={bgs:true,modified:switchAt-60000,forecast:[row(0,0),row(1,8)]};
assert.equal(localMap({britishMap},hu,switchAt-1).kp,0);
const next=localMap({britishMap},hu,switchAt);
assert.equal(next.kp,8);
assert.equal(next.time,start+3*hour);
assert.equal(next.point,undefined);
assert.equal(localMap({britishMap:{...britishMap,forecast:[row(0,3)]}},hu,switchAt),null);
assert.equal(localMap({britishMap},hu,switchAt+hour),null);
const data = {forecast, oval, kp:[{time_tag:row(-1).time_tag,Kp:3.33}],
  field:[{time_tag:oval['Observation Time'],bz_gsm:0}],
  speed:[{time_tag:oval['Observation Time'],proton_speed:410}],
  scales:{0:{DateStamp:'2027-01-01',TimeStamp:'09:25:00',G:{Scale:'0'}}}};
const result = evaluate(data,hu,now,A);
assert.equal(result.health.state,'fresh');
assert.equal(result.health.valid,start+4*hour); // Last observed 06:00 UTC + 7 h.
assert.equal(evaluate({...data,modified:now},hu,now,A).health.valid,now+hour);
assert.equal(evaluate({forecast:forecast.slice(0,-1)},hu,now,A).health.valid,start+3*hour);
assert.equal(evaluate({forecast:forecast.slice(0,-2)},hu,now,A).health.state,'invalid');
assert.equal(evaluate({checked:now},hu,now,A).health.state,'invalid');
assert.equal(evaluate({},hu,now,A).health.state,'missing');
assert.equal(result.summary,'unlikely');
const delayed = evaluate({...data,kp:[{time_tag:row(-2).time_tag,Kp:8}]},hu,start+5*60000,A);
assert.equal(delayed.kp,9);
assert.equal(delayed.kpTime,start-3*hour);
assert.equal(evaluate({forecast:forecast.slice(1),modified:now},hu,now,A).kp,null);

assert.deepEqual([result.kp,result.peak,result.bz,result.speed,result.g],[3.33,2,0,410,0]);
assert.equal(evaluate({oval},hu,now,A).summary,'unknown');
assert.equal(evaluate({forecast},hu,now,A).summary,'unlikely');
assert.equal(evaluate(data,hu,now,null).summary,'unknown');
const stale = evaluate(data,hu,now+10*hour,A);
assert.equal(stale.health.state,'expired');
assert.deepEqual([stale.kp,stale.peak,stale.oval,stale.bz,stale.speed,stale.g],Array(6).fill(null));
const tromso = {lat:69.65,lon:18.96};
assert.equal(evaluate(data,tromso,now,A).summary,'possible');
const south = {lat:-77.84,lon:166.68};
assert.equal(evaluate(data,south,now,A).summary,'bright');

// Simulate the real browser entry point, including an in-flight location change.
async function panel() {
  const nodes = {};
  const get = id => nodes[id] ??= {setAttribute(){}};
  let calls = 0, offline = false, health;
  const context = {
    freshness:{show:(feed,info)=>{assert.equal(feed,'aurora');health=info;}},
    window:{Astronomy:A}, document:{getElementById:get}, LANG:'hu', LOC:hu,
    TZ:'Europe/Budapest', localeTag:()=>context.LANG, t:key=>key, URL, AbortController, setTimeout, clearTimeout,
    Date: class extends Date { static now() { return now; } },
    cell:(name,value,cls,key)=>'<button data-term="'+key+'">'+name+'</button>'+value,
    fetch:async url=>{
      ++calls;
      if (offline) throw new Error('offline');
      const body = url.endsWith('-forecast.json') ? forecast : null;
      return {ok:!!body, json:async()=>body};
    }
  };
  for (const file of ['forecast','aurora']) {
    vm.runInNewContext(fs.readFileSync(require.resolve('../'+file+'.js'),'utf8'), context);
  }
  offline = true;
  await context.window.renderAurora();
  assert.equal(health.state,'missing');
  assert.equal(health.checked,undefined);
  assert.match(get('aurora-summary').textContent,/nincs elég friss adat/);
  offline = false;
  const first = context.window.renderAurora();
  context.LOC = tromso;
  context.LANG = 'de';
  await Promise.all([first,context.window.renderAurora()]);
  assert.equal(health.state,'fresh');
  assert.equal(health.checked,now);
  assert.equal(calls,15);
  assert.match(get('aurora-summary').textContent,/könntest du/);
  assert.equal(get('aurora-kv').innerHTML.match(/data-term=/g).length,8);
  assert.match(get('aurora-note').innerHTML,/source-links/);
  context.LANG='en';
  context.LOC=hu;
  await context.window.renderAurora();
  assert.match(get('aurora-summary').textContent,/unlikely/);
  assert.equal(calls,15);
}
panel().then(()=>console.log('PASS: UTC, 24-hour coverage, stale data, brightness, both hemispheres, OVATION, offline and language/location changes'));
