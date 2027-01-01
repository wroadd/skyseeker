'use strict';
// No live data. The mountain sample is over four kilometres from a listed town.
const assert=require('node:assert/strict');
const {describe,nearest}=require('../place-sources.js');
const towns=require('../vendor/places.json');
const peak={name:'Mátra',country_code:'HU',lat:47.87223,lon:20.00885};
const pixel={location:{x:20.009,y:47.872,spatialReference:{wkid:4326}},value:'991.289'};
const original=global.fetch;
let copernicus,backup,calls;
global.fetch=async (url,options)=>{
  if(url==='vendor/places.json') return {ok:true,json:async()=>towns};
  const u=new URL(url);
  assert.equal(options.credentials,'omit');
  assert.equal(options.referrerPolicy,'no-referrer');
  calls.push(u.hostname);
  if(u.hostname==='api.open-meteo.com'){
    assert.equal(u.searchParams.get('latitude'),'47.872');
    assert.equal(u.searchParams.get('longitude'),'20.009');
    return copernicus;
  }
  assert.equal(u.hostname,'gis.ngdc.noaa.gov');
  assert.equal(u.searchParams.get('geometry'),'20.009,47.872');
  return {ok:true,json:async()=>backup};
};
async function test(){
  assert((await nearest(peak.lat,peak.lon)).km>4);
  const primary='api.open-meteo.com', ncei='gis.ngdc.noaa.gov';
  const read=async (point=peak,active=()=>true)=>{
    calls=[];
    return describe(point,'hu',active);
  };
  backup=pixel;
  for(copernicus of [{ok:false,status:503},{ok:true,json:async()=>({elevation:[null]})},
      {ok:true,json:async()=>{throw new Error('truncated');}}]){
    const result=await read({...peak,deviceAltitude:1050});
    assert.deepEqual(calls,[primary,ncei]);
    assert.equal(result.elev,991.289);
    assert.equal(result.elevSource,'ncei');
    assert.equal(result.deviceAltitude,1050);
    assert.equal(result.lat,peak.lat);
  }
  for(const bad of [{error:{}},{value:'NoData'},{value:' '},{value:null},{value:'-21'},{value:'9500'},
      {location:{...pixel.location,y:47}},{location:{...pixel.location,spatialReference:{wkid:3857}}}]){
    backup={...pixel,...bad};
    assert.equal((await read()).elev,null);
  }
  backup={...pixel,value:'0'};
  assert.equal((await read()).elev,0);
  assert.deepEqual(calls,[primary,ncei]);
  assert.equal(await read(peak,()=>!calls.length),null);
  assert.deepEqual(calls,[primary]);
  for(const value of [0,-200,1010]){
    copernicus={ok:true,json:async()=>({elevation:[value]})};
    assert.equal((await read()).elev,value);
    assert.deepEqual(calls,[primary]);
  }
  assert.equal((await read({...peak,elev:0,provider:'local'})).elev,0);
  assert.deepEqual(calls,[]);
}
test().finally(()=>{global.fetch=original;}).then(()=>console.log('PASS: independent terrain, geometry, invalid data, device separation, cancellation and recovery'));
