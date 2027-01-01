'use strict';
// Exercise the two-step lookup with the real rolling-day validator. No network.
const assert=require('node:assert/strict');
const nwsWeather=require('../nws-weather.js');
const saved={fetch,now:Date.now};
const {clouds}=require('../forecast.js');
const lat='40.7128',lon='-74.0060', hour=3600000;
const start=Date.UTC(2027,0,1,10), now=start+20*60000;
const pointURL='https://api.weather.gov/points/'+lat+','+lon;
const gridURL='https://api.weather.gov/gridpoints/OKX/33,42';
const ids={gridId:'OKX',gridX:33,gridY:42};
const point=()=>({type:'Feature',geometry:{type:'Point',coordinates:[-74.006,40.7128]},
  properties:{...ids,forecastGridData:gridURL}});
const grid=()=>({type:'Feature',id:gridURL,geometry:{type:'Polygon',coordinates:[
  [[-74.001,40.702],[-73.997,40.724],[-74.025,40.727],[-74.03,40.705],[-74.001,40.702]]
]},properties:{...ids,'@id':gridURL,updateTime:'2027-01-01T06:28:07+00:00',
  validTimes:'2027-01-01T00:00:00+00:00/P3D',skyCover:{uom:'wmoUnit:percent',values:[
    {validTime:'2027-01-01T00:00:00+00:00/PT11H',value:0},
    {validTime:'2027-01-01T06:00:00-05:00/PT1H',value:23},
    {validTime:'2027-01-01T12:00:00Z/P2DT12H',value:100}
  ]}}});
const json=(url,body)=>({url,body,ok:true,status:200,json:async()=>body});

async function run() {
  Date.now=()=>now;
  for (const [y,x] of [[47.5,19],[35.7,139.7],[51.5,-.1],[51,-200],[0,0]]) {
    assert.equal(nwsWeather.source(y,x,{}),null);
  }
  for (const [y,x] of [[61,-150],[52,177],[21,-158],[18,-66],[13.4,144.7],[-14.3,-170.7]]) {
    assert.ok(nwsWeather.source(y,x,{}));
  }
  let current,requests;
  async function check(change=()=>{}) {
    current=true;
    requests=[];
    const config={point:json(pointURL,point()),grid:json(gridURL,grid())};
    change(config.point.body,config.grid.body,config);
    global.fetch=async (url,options)=>{
      requests.push({url,...options});
      if (url===pointURL) return config.point;
      if (url===gridURL) return config.grid;
      return {ok:false,status:503};
    };
    return clouds(lat,lon,()=>current);
  }
  const result=await check();
  assert.equal(result.state,'fresh');
  assert.equal(result.provider.name,'National Weather Service · USA');
  assert.deepEqual(result.rows.slice(0,3),[{at:start,cover:0},{at:start+hour,cover:23},{at:start+2*hour,cover:100}]);
  assert.equal(result.rows.length,62);
  assert.equal(result.valid,Date.UTC(2027,0,2,6,28,7));
  const lookup=requests.find(r=>r.url===pointURL),raw=requests.find(r=>r.url===gridURL);
  assert.ok(lookup.signal && lookup.signal===raw.signal);
  assert.equal(raw.redirect,'error');
  assert.equal(raw.credentials,'omit');
  assert.equal(raw.referrerPolicy,'no-referrer');

  for (const damage of [
    p=>p.properties.forecastGridData='https://other.invalid/gridpoints/OKX/33,42',
    p=>p.properties.forecastGridData=gridURL+'?extra=1',
    p=>p.properties.gridId='../offices', p=>p.properties.gridX=34,
    p=>p.geometry.coordinates=[-74.02,40.7128],
    (p,g,c)=>c.point.url='https://other.invalid/points/',
    (p,g,c)=>c.point.json=async()=>{current=false;return p;}
  ]) {
    assert.notEqual((await check(damage)).state,'fresh');
    assert.ok(!requests.some(r=>r.url.includes('/gridpoints/') || r.url.includes('other.invalid')));
  }
  for (const damage of [
    (p,g,c)=>c.grid.url='https://other.invalid/', (p,g,c)=>c.grid={ok:false,status:429},
    (p,g)=>g.id=gridURL+'/forecast', (p,g)=>g.properties.gridY=43,
    (p,g)=>g.geometry.coordinates[0][1]=[-80,40],
    (p,g)=>g.properties.updateTime='2027-01-01T10:21:00Z',
    (p,g)=>g.properties.updateTime='2027-01-01T10:00:00',
    (p,g)=>g.properties.validTimes='2027-01-01T00:00:00Z/P1D',
    (p,g)=>g.properties.skyCover.uom='wmoUnit:degree',
    ...[null,-1,101,'50'].map(v=>(p,g)=>g.properties.skyCover.values[1].value=v),
    ...['2027-01-01T11:00:00Z/PT23H','2027-01-01T12:00:00Z/PT0H',
      '2027-01-01T12:00:00Z/PT10000000H','2027-01-01T12:30:00Z/P1D',
      '2027-01-01T13:00:00Z/P1D','2027-01-01T12:00:00Z/PT22H'].map(time=>
      (p,g)=>g.properties.skyCover.values[2].validTime=time)
  ]) assert.notEqual((await check(damage)).state,'fresh',String(damage));
  assert.equal((await check((p,g)=>g.properties.updateTime='2026-12-31T10:20:00Z')).state,'expired');
  const limited=await check((p,g)=>g.properties.skyCover.values[2].validTime='2027-01-01T12:00:00Z/PT23H');
  assert.equal(limited.valid,start+hour);
}
run().finally(()=>{
  global.fetch=saved.fetch;
  Date.now=saved.now;
}).then(()=>console.log('PASS: NWS grid identity, coverage, UTC intervals, freshness, cancellation and origins'));
