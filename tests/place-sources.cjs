'use strict';
// Provider validation, distance limits and cancellation without live requests.
const assert=require('node:assert/strict');
const {search,describe,catalogue,nearest,validPoint,height}=require('../place-sources.js');
const places=require('../vendor/places.json');
const osm='nominatim.openstreetmap.org', names='geocoding-api.open-meteo.com', dem='api.open-meteo.com';
const file='vendor/places.json';
const responses=new Map();
const calls=[];
const ok=body=>({ok:true,json:async()=>body});
const saved={fetch:global.fetch,setTimeout:global.setTimeout,now:Date.now};
let now=Date.UTC(2027,0,1);

async function exercise(){
  Date.now=()=>now;
  global.fetch=async (url,options)=>{
    const host=url===file ? file : new URL(url).hostname;
    calls.push({host,url,options,time:now});
    const body=responses.get(host);
    if(typeof body==='function') return body(options);
    return body===undefined ? {ok:false,status:503} : ok(body);
  };
  global.setTimeout=(fn,ms)=>{
    if(ms<=1100) now+=ms;
    return saved.setTimeout(fn,1);
  };
  const hosts=()=>calls.splice(0).map(call=>call.host);
  assert.equal(height(0),0);
  assert.equal(height(-410),-410);
  for(const n of [undefined,NaN,null,'0',-501,9001,true]) assert.equal(height(n),null);
  for(const point of [[NaN,0],[90,181],[null,0],[-91,45],[0,' ']]) {
    assert(!validPoint(...point));
    assert.equal(await describe({lat:point[0],lon:point[1]},'hu'),null);
  }
  assert.equal(await search('   ','hu'),null);
  assert.equal(await search('London','en',()=>false),null);
  assert.deepEqual(hosts(),[]);

  const hit={lat:'0',lon:'-0.1',address:{town:'Coast',country_code:'gb'}};
  responses.set(osm,[hit]);
  const direct=await search('A & B','en');
  assert.equal(direct.country_code,'GB');
  assert.equal(direct.lat,0);
  assert.equal(new URL(calls[0].url).searchParams.get('q'),'A & B');
  assert.equal((await search('A & B','en')).provider,'osm');
  assert.deepEqual(hosts(),[osm]); // Successful repeat, no probe or backup.
  responses.set(osm,[{lat:'',lon:0,name:'Invalid'}]);
  const city={name:'Gödöllő',country_code:'hu',latitude:47.59657,longitude:19.35515,
    feature_code:'PPLA2',elevation:210,timezone:'Europe/Budapest'};
  responses.set(names,{results:[{...city,latitude:200},{...city,feature_code:'AIRP'},city]});
  const match=await search('Godollo, HU','hu');
  assert.equal(match.provider,'geocoding');
  assert.equal(new URL(calls[1].url).searchParams.get('countryCode'),'HU');
  assert.equal((await describe(match,'hu')).elev,210);
  assert.deepEqual(hosts(),[osm,names]);

  let aborted=false;
  responses.set(osm,({signal})=>new Promise((resolve,reject)=>{
    signal.addEventListener('abort',()=>{aborted=true;reject(new Error('timeout'));});
  }));
  responses.set(names,{results:[{...city,longitude:null}]});
  responses.set(file,places);
  const town=await search('Holloko','hu');
  assert(aborted);
  assert.equal(town.name,'Hollókő');
  assert.equal(town.zone,'Europe/Budapest');
  assert.equal(town.provider,'local');
  assert.deepEqual(hosts(),[osm,names,file]);
  assert.equal((await catalogue()).length,places.places.length);

  // A city on the wrong side of the world must not name this observation.
  responses.set(osm,hit);
  responses.set(dem,{elevation:[null]});
  const pin={lat:47.497123,lon:19.040456};
  const located=await describe(pin,'hu');
  assert.equal(located.name,'Budapest');
  assert.equal(located.approximate,true);
  assert.equal(located.elevSource,'local');
  assert.deepEqual([located.lat,located.lon],[pin.lat,pin.lon]);
  assert.deepEqual(hosts().sort(),[dem,osm]);
  assert.equal(await nearest(0,0),null);
  responses.set(osm,{...hit,lon:'-2'});
  const ocean=await describe({lat:0,lon:0},'hu');
  assert(!ocean.name && ocean.elev===null);
  assert.deepEqual(hosts().sort(),[dem,osm]);
  responses.set(dem,{elevation:[0]});
  const sea=await describe({lat:0,lon:0,name:'Point',country_code:'FR'},'fr');
  assert.equal(sea.elev,0);
  assert.equal(sea.elevSource,'terrain');
  assert.deepEqual(hosts(),[dem]);
  const device=await describe({...pin,elev:0,elevSource:'device'},'hu');
  assert.equal(device.elev,0);
  assert(!hosts().includes(dem));

  // Respect rate limiting, and resume the primary service after its deadline.
  responses.set(osm,()=>({ok:false,status:429,headers:{get:()=>'120'}}));
  assert.equal((await search('Tromso','en')).name,'Tromsø');
  assert.equal(await search('Tromso, HU','hu'),null);
  assert.deepEqual(hosts(),[osm,names,names]);
  now+=121000;
  responses.set(osm,[hit]);
  assert.equal((await search('Tromso','en')).provider,'osm');
  assert.deepEqual(hosts(),[osm]);
}
exercise().finally(()=>{
  global.fetch=saved.fetch;
  global.setTimeout=saved.setTimeout;
  Date.now=saved.now;
}).then(()=>console.log('PASS: independent search, nearest places, elevation, timeout, throttling and recovery'));
