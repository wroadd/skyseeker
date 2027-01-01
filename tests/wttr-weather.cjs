'use strict';
// Synthetic j1 payloads only. None of these tests invoke the network.
const assert=require('node:assert/strict');
const {source}=require('../wttr-weather.js');
const hour=3600000, day=24*hour, now=Date.UTC(2027,0,1,10,20);
const budapest=source('47.4979','19.0402',{nearby:(y,x)=>y===47.5 && x===19.033});
assert.equal(budapest.name,'World Weather Online · wttr.in');
assert.equal(new URL(budapest.about).host,'wttr.in');
assert.equal(budapest.url,'https://wttr.in/47.4979,19.0402?format=j1');

function payload(date='2027-01-01',latitude='47.500',longitude='19.033',count=3) {
  const first=Date.parse(date+'T00:00:00Z');
  return {
    nearest_area:[{latitude,longitude,weatherUrl:[{
      value:'https://www.worldweatheronline.com/v2/weather.aspx?q='+latitude+','+longitude
    }]}],
    weather:Array.from({length:count},(_,i)=>({
      date:new Date(first+i*day).toISOString().slice(0,10),
      hourly:Array.from({length:8},(_,j)=>({time:String(j*300),cloudcover:String(j===7 ? 100 : j*10)}))
    }))
  };
}
const result=budapest.parse(payload(),now,NaN);
assert.equal(result.state,'fresh');
assert.equal(result.interval,3);
assert.equal(result.rows.length,24);
assert.equal(result.valid,Date.UTC(2027,0,1,23)-1);
const start=Date.UTC(2026,11,31,23);
for (const [i,row] of result.rows.entries()) {
  assert.deepEqual(row,{at:start+i*3*hour,until:start+(i+1)*3*hour,cover:i%8===7 ? 100 : i%8*10});
}
assert.equal(budapest.parse(payload('2026-12-31'),now).state,'expired');
assert.equal(budapest.parse(payload('2027-01-02'),now).state,'invalid');
assert.equal(budapest.parse(payload(),now,now+hour).state,'invalid');
assert.equal(budapest.parse(payload(),now,now-day-1).state,'expired');
assert.equal(budapest.parse(payload(),now,now-day+hour).valid,now+hour);
assert.equal(budapest.parse(payload(),start+day).state,'expired');
assert.equal(budapest.parse(payload(),start).state,'fresh');
assert.equal(budapest.parse(payload('2027-01-01',undefined,undefined,1),now).state,'invalid');
assert.equal(budapest.parse(null,now).state,'missing');
assert.equal(budapest.parse({data:{error:[{msg:'Unavailable'}]}},now).state,'missing');

for (const damage of [
  d=>d.nearest_area=[], d=>d.nearest_area[0].latitude='46.500',
  d=>d.nearest_area[0].longitude=null, d=>d.nearest_area[0].weatherUrl=[],
  ...['https://www.worldweatheronline.com.invalid', 'https://worldweatheronline.com@other.invalid/',
    'https://other.invalid/?www.worldweatheronline.com', 'http://www.worldweatheronline.com',
    'https://other.invalid@worldweatheronline.com', 'not a URL', null].map(url=>
    d=>d.nearest_area[0].weatherUrl[0].value=url),
  d=>d.weather[0].date='2027-02-29', d=>d.weather[1].date='2027-01-01',
  d=>d.weather[1].date='2027-01-03', d=>d.weather[1].hourly.pop(),
  d=>d.weather[0].hourly[0].time=null, d=>d.weather[1].hourly[4].time='900',
  d=>d.weather[1].hourly[4].time='1230', d=>d.weather[0].hourly[6]=null,
  ...[null,undefined,'',' ',false,'1e2','21%','NaN',[],{},-1,101,Infinity,'-1','101'].map(v=>
    d=>d.weather[0].hourly[5].cloudcover=v)
]) {
  const data=payload();
  damage(data);
  assert.equal(budapest.parse(data,now).state,'invalid',String(damage));
}

// The provider's civil day can differ from both UTC and the device's day.
for (const [y,x,midnight] of [
  ['35.680','139.770','2026-12-31T15:00:00Z'],
  ['-33.867','151.225','2026-12-31T13:00:00Z'],
  ['27.717','85.324','2026-12-31T18:15:00Z']
]) {
  const at=Date.parse(midnight);
  const local=source(y,x,{nearby:()=>true}).parse(payload('2027-01-01',y,x),at+1000);
  assert.equal(local.state,'fresh');
  assert.equal(local.rows[0].at,at);
  assert.equal(local.valid,at+day-1);
}
const permissive=source('0.0000','0.0000',{nearby:()=>true});
for (const [y,x] of [['91','0'],['0','-181'],[null,'0'],['','0'],['0',false]]) {
  assert.equal(permissive.parse(payload('2027-01-01',y,x),now).state,'invalid');
}

// Local midnight to 03:00 spans two real hours in spring and four in autumn.
for (const [date,first,length] of [
  ['2027-03-28',Date.UTC(2027,2,27,23),2],
  ['2027-10-31',Date.UTC(2027,9,30,22),4]
]) {
  const forecast=budapest.parse(payload(date),first+hour);
  assert.equal(forecast.state,'fresh');
  assert.equal(forecast.rows.length,24);
  assert.deepEqual(forecast.rows[0],{at:first,until:first+length*hour,cover:0});
  assert.equal(forecast.valid,first+(21+length)*hour-1);
  for (let i=1;i<forecast.rows.length;i++) assert.equal(forecast.rows[i-1].until,forecast.rows[i].at);
}
// Two calendar days can have less than 24 hours left near a spring transition.
const short=payload('2027-03-27',undefined,undefined,2);
const deadline=Date.UTC(2027,2,27,22);
assert.equal(budapest.parse(short,deadline).valid,deadline);
assert.equal(budapest.parse(short,deadline+1).state,'invalid');
console.log('PASS: wttr.in source, coordinates, local dates, native three-hour slots, DST and rolling coverage');
