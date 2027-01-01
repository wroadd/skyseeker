'use strict';
// Deterministic feed validation and abort tests. No network or real-time waits.
const assert=require('node:assert/strict');
const {clouds}=require('../forecast.js');
const {bulletin,britishForecast,magneticForecast,evaluate,load}=require('../aurora.js');
const hour=3600000, start=Date.UTC(2027,0,1), now=start+20*60000;
const place={lat:47.4979,lon:19.0402};
const forecast=()=>clouds(place.lat,place.lon);
const table=[
  ':Product: 3-Day Forecast',':Issued: 2026 Dec 31 1230 UTC',
  'NOAA Kp index breakdown Dec 31-Jan 02 2027','Dec 31     Jan 01     Jan 02',
  '00-03UT  9.00 (G5)  2.67  5.33 (G1)',
  '03-06UT  1.33  2.00  8.00 (G4)',
  '06-09UT  2.00  4.67  2.00',
  '09-12UT  1.00  2.67  2.00',
  '12-15UT  2.00  3.67  2.00',
  '15-18UT  2.67  4.00  3.33',
  '18-21UT  3.33  4.00  2.33',
  '21-00UT  3.33  0.00  2.00'
].join('\n');

const parsed=bulletin(table);
assert.equal(parsed.issued,Date.UTC(2026,11,31,12,30));
assert.equal(parsed.forecast.length,24);
const outlook=evaluate(parsed,place,now);
assert.equal(outlook.peak,5.33); // Last 20 minutes in the next UTC day count.
assert.equal(outlook.kp,null); // A model value must never stand in for an observation.
assert.equal(outlook.health.valid,start+90*60000);
assert.equal(evaluate(parsed,place,start+2*hour).health.state,'expired');
for (const [part,replacement] of [
  ['Jan 01','Jan 02'],['21-00UT','18-21UT'],['9.00','9.01'],['2.67','null'],
  ['Dec 31 1230','Dec 32 1230'],['Dec 31 1230','Dec 31 2490'],['3-Day Forecast','Other']
]) assert.equal(bulletin(table.replace(part,replacement)),null,part);

// The separate Kp and ap fields have different units. Only Kp belongs in
// the aurora estimate. The forecast crosses the year boundary.
const bgsStart=Date.UTC(2026,11,31,21);
const british={type:'FieldCollection',fields:Array.from({length:25},(_,i)=>({
  year:i?2027:2026, doy:i ? 1+Math.floor((i-1)/8) : 365, int:i?(i-1)%8+1:8,
  af:i?'F':'E', kp:i===8?6.3:i===9?9:2.7, ap:13.9
}))};
const bgsTime=bgsStart+30*60000;
const bgs=britishForecast(british,bgsTime,bgsStart);
assert.equal(bgs.forecast[0].observed,'estimated');
assert.equal(bgs.forecast[1].time_tag,'2027-01-01T00:00:00.000Z');
assert.equal(evaluate(bgs,place,bgsTime).peak,6.3);
assert.equal(evaluate(bgs,place,bgsTime).kp,null);
assert.equal(evaluate(bgs,place,bgsStart+hour+1).health.state,'expired');
assert.equal(britishForecast(british,bgsTime,NaN),null);
for (const damage of [
  {year:2026,doy:366}, {int:9}, {kp:null}, {kp:9.1}, {af:'E'}, {af:'N'}, {int:2}
]) {
  const fields=british.fields.map((r,i)=>i===1?{...r,...damage}:r);
  assert.equal(britishForecast({...british,fields},bgsTime,bgsStart),null);
}
const gap=britishForecast({...british,fields:british.fields.slice(1)},bgsTime,bgsStart);
assert.equal(evaluate(gap,place,bgsTime).health.state,'invalid');

function grid(n=73) {
  return {latitude:47.5,longitude:19.04,hourly:{
    time:Array.from({length:n},(_,i)=>(start+i*hour)/1000),cloud_cover:Array(n).fill(0)
  }};
}
function station() {
  const sources=[{id:1,observation_type:'forecast',distance:2562,lat:47.52,lon:19.03}];
  const weather=grid().hourly.time.map(t=>({source_id:1,cloud_cover:37,timestamp:new Date(t*1000).toISOString()}));
  return {sources,weather};
}
const json=body=>({ok:true,json:async()=>body});
const missing={ok:false,status:503};
const saved={fetch,now:Date.now,setTimeout};
async function run() {
  Date.now=()=>now;
  let calls=[];
  global.fetch=async url=>{
    calls.push(url);
    if (url.includes('api.met.no')) return missing;
    return url.includes('brightsky') ? json(station()) : json(grid(24));
  };
  const partial=await forecast();
  assert.equal(partial.rows[0].cover,37);
  assert.deepEqual(calls.map(url=>new URL(url).host),['api.open-meteo.com','api.met.no','api.brightsky.dev']);
  global.fetch=async ()=>json(grid(25));
  assert.equal((await forecast()).valid,start+hour);
  assert.equal((await forecast()).rows[0].cover,0);
  for(const damage of [
    d=>d.latitude=51, d=>d.hourly.time[1]+=60, d=>d.hourly.time[2]=d.hourly.time[1],
    d=>d.hourly.cloud_cover[0]=null, d=>d.hourly.cloud_cover[3]=101,
    d=>d.hourly_units={time:'unixtime',cloud_cover:'fraction'}
  ]) {
    const data=grid();
    damage(data);
    global.fetch=async url=>url.includes('brightsky') ? missing : json(data);
    assert.equal((await forecast()).state,'invalid');
  }
  for(const damage of [
    d=>d.sources[0].observation_type='current', d=>d.sources[0].distance=50001,
    d=>d.sources[0].lon=-74, d=>d.weather[2].source_id=2,
    d=>d.weather[1].cloud_cover=-1, d=>d.weather[0].timestamp='2027-01-01T00:00:00'
  ]) {
    const data=station();
    damage(data);
    global.fetch=async url=>url.includes('brightsky') ? json(data) : missing;
    assert.equal((await forecast()).state,'invalid');
  }
  for(const status of [403,429]) {
    calls=[];
    global.fetch=async url=>{calls.push(url);return {ok:false,status};};
    assert.equal((await forecast()).state,'missing');
    assert.equal(calls.filter(url=>url.includes('open-meteo')).length,1); // No second call to the blocked host.
  }
  let active=true;
  calls=[];
  global.fetch=async url=>{calls.push(url);active=false;return missing;};
  await clouds(place.lat,place.lon,()=>active);
  assert.equal(calls.length,1); // No further sharing of an abandoned location.
  // A parallel measurement finishes after the primary forecast expires.
  const forecastTime=new Date(now-hour+1000).toUTCString();
  global.fetch=async url=>{
    if (url.endsWith('forecast.json')) return {...json(parsed.forecast),headers:{get:()=>forecastTime}};
    if (url.endsWith('ovation_aurora_latest.json')) {
      await new Promise(resolve=>setImmediate(resolve));
      Date.now=()=>now+2000;
    }
    if (url.includes('api.weather.gov')) return json({productCode:'DAY',issuingOffice:'KWNP',
      wmoCollectiveId:'FXXX10',productText:table});
    return missing;
  };
  const rechecked=await load();
  assert.match(rechecked.provider.name,/NWS/);
  Date.now=()=>now;
  let aborted=0;
  global.setTimeout=(fn,ms)=>{
    assert.equal(ms,4000);
    return saved.setTimeout(fn,1);
  };
  global.fetch=async (url,{signal})=>{
    if (url.includes('brightsky')) return json(station());
    if (url.includes('api.weather.gov')) return json({productCode:'DAY',issuingOffice:'KWNP',
      wmoCollectiveId:'FXXX10',productText:table});
    const stalled=()=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>{
      aborted++;
      reject(signal.reason);
    }));
    return url.includes('open-meteo') ? stalled() : {ok:true,json:stalled};
  };
  const [weather,kp]=await Promise.all([forecast(),magneticForecast()]);
  assert.equal(aborted,3);
  assert.match(weather.provider.name,/Bright Sky/);
  assert.match(kp.provider.name,/NWS/);
  assert.equal(kp.valid,outlook.health.valid);
  const deadlines=[];
  global.setTimeout=(fn,ms)=>{
    deadlines.push(ms);
    return saved.setTimeout(fn,ms);
  };
  global.fetch=async url=>url.includes('iastate.edu') ? {ok:true,text:async()=>table} : missing;
  assert.match((await magneticForecast()).provider.name,/Iowa/);
  assert.deepEqual(deadlines,[4000,4000,4000,10000]);
}
run().finally(()=>{
  global.fetch=saved.fetch;
  global.setTimeout=saved.setTimeout;
  Date.now=saved.now;
}).then(()=>console.log('PASS: year boundary, Kp bulletin age, hourly coverage, coordinates, rate limits and timeouts'));
