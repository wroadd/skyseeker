'use strict';
// Provider validation, distance limits and cancellation without live requests.
const assert=require('node:assert/strict');
const {search,describe,catalogue,nearest,validPoint,height}=require('../place-sources.js');
const places=require('../vendor/places.json');
const osm='nominatim.openstreetmap.org', names='geocoding-api.open-meteo.com', dem='api.open-meteo.com';
const file='vendor/places.json';
const ncei='gis.ngdc.noaa.gov';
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
  const only=async(q,lang)=>{
    const {state,results}=await search(q,lang);
    assert.equal(state,'ok');
    assert.equal(results.length,1);
    return results[0];
  };
  assert.deepEqual(await search('   ','hu'),{state:'empty',results:[]});
  assert.deepEqual(await search('London','en',()=>false),{state:'cancelled',results:[]});
  assert.deepEqual(hosts(),[]);

  // Distinguish broken feeds (including the local index) from a working
  // provider that just has no town by that name.
  assert.deepEqual(await search('No service','en'),{state:'unavailable',results:[]});
  assert.deepEqual(hosts(),[osm,names,file]);
  responses.set(osm,[{name:'Broken',lat:99,lon:123}]);
  responses.set(names,{results:[null]});
  responses.set(file,{places:[null],zones:[]});
  assert.equal((await search('Damaged data','en')).state,'unavailable');
  assert.deepEqual(hosts(),[osm,names,file]);
  responses.set(osm,[]);
  assert.equal((await search('Missing town','en')).state,'empty');
  assert.deepEqual(hosts(),[osm,names,file]);
  responses.delete(osm);
  responses.set(names,{generationtime_ms:1});
  assert.equal((await search('Missing town 2','en')).state,'empty');
  assert.deepEqual(hosts(),[osm,names,file]);

  const hit={lat:'0',lon:'-0.1',address:{town:'Coast',country_code:'gb'}};
  responses.set(osm,[hit]);
  const direct=await only('A & B','en');
  assert.equal(direct.country_code,'GB');
  assert.equal(direct.lat,0);
  assert.equal(new URL(calls[0].url).searchParams.get('q'),'A & B');
  assert.equal((await only('A & B','en')).provider,'osm');
  assert.deepEqual(hosts(),[osm]); // Successful repeat, no probe or backup.

  const il={name:'Springfield',lat:39.80,lon:-89.64,class:'boundary',address:{state:'Illinois',country_code:'us'}};
  const mo={...il,lat:37.22,lon:-93.30,address:{state:'Missouri',country_code:'US'}};
  responses.set(osm,[null,hit,il,{...il,lat:39.8001},mo,{...mo,lat:37.4,class:'amenity'},
                     {...mo,name:'Springfield Beach',lat:37.7}]);
  const primary=await search('Springfield, us','en');
  assert.equal(primary.state,'ok');
  assert.deepEqual(primary.results.map(p=>[p.region,p.country_code]),[['Illinois','US'],['Missouri','US']]);
  const params=new URL(calls[0].url).searchParams;
  assert.equal(params.get('q'),'Springfield');
  assert.equal(params.get('countrycodes'),'us');
  assert.equal(params.get('featureType'),'settlement');
  assert(+params.get('limit')>1);
  assert.deepEqual(hosts(),[osm]);

  let active=true;
  responses.set(osm,()=>{active=false;return ok([]);});
  assert.equal((await search('Old input','en',()=>active)).state,'cancelled');
  assert.deepEqual(hosts(),[osm]);
  responses.set(osm,[{lat:'',lon:0,name:'Invalid'}]);
  const city={name:'Gödöllő',country_code:'hu',latitude:47.59657,longitude:19.35515,
    feature_code:'PPLA2',elevation:210,timezone:'Europe/Budapest'};
  responses.set(names,{results:[{...city,latitude:200},{...city,feature_code:'AIRP'},city]});
  const match=await only('Godollo, HU','hu');
  assert.equal(match.provider,'geocoding');
  assert.equal(new URL(calls[1].url).searchParams.get('countryCode'),'HU');
  assert.equal((await describe(match,'hu')).elev,210);
  assert.deepEqual(hosts(),[osm,names]);

  const district={...city,name:'Újtelep',feature_code:'PPLX',admin1:'Pest'};
  responses.set(names,{results:[district,{...district,latitude:48,admin1:'Nógrád'},
    {...district,latitude:47,country_code:'at'}]});
  const backup=await search('Ujtelep, HU','hu');
  assert.equal(backup.state,'ok');
  assert.deepEqual(backup.results.map(p=>p.region),['Pest','Nógrád']);
  assert.deepEqual(hosts(),[osm,names]);

  let aborted=false;
  responses.set(osm,({signal})=>new Promise((resolve,reject)=>{
    signal.addEventListener('abort',()=>{aborted=true;reject(new Error('timeout'));});
  }));
  responses.set(names,{results:[{...city,longitude:null}]});
  responses.set(file,places);
  const town=await only('Holloko','hu');
  assert(aborted);
  assert.equal(town.name,'Hollókő');
  assert.equal(town.zone,'Europe/Budapest');
  assert.equal(town.provider,'local');
  assert.deepEqual(hosts(),[osm,names,file]);
  assert.equal((await catalogue()).length,places.places.length);
  responses.delete(osm);
  responses.delete(names);
  const many=await search('Ujtelep, HU','hu');
  assert.equal(many.state,'ok');
  assert.equal(many.localOnly,true);
  assert(many.results.every(p=>p.region));
  assert(new Set(many.results.map(p=>p.region)).size>1);
  assert(many.results.some(p=>p.region==='Békés'));
  const expected=places.places.filter(([name,cc])=>name==='Újtelep' && cc==='HU');
  assert(expected.length>20);
  assert.deepEqual(many.results.map(p=>[p.name,p.country_code,p.lat,p.lon]),expected.map(r=>r.slice(0,4)));
  assert.deepEqual(hosts(),[osm,names]); // All matches, no second catalogue download.

  responses.set(names,{results:[]});
  assert.deepEqual(await search('Nobody, HU','hu'),{state:'empty',results:[]});
  assert.equal((await search('Godollo, HU','hu')).localOnly,undefined);
  assert.deepEqual(hosts(),[osm,names,osm,names]);
  responses.delete(names);

  // A city on the wrong side of the world must not name this observation.
  responses.set(osm,hit);
  responses.set(dem,{elevation:[null]});
  const pin={lat:47.497123,lon:19.040456};
  const located=await describe(pin,'hu');
  assert.equal(located.name,'Budapest');
  assert.equal(located.approximate,true);
  assert.equal(located.elevSource,'local');
  assert.deepEqual([located.lat,located.lon],[pin.lat,pin.lon]);
  assert.deepEqual(hosts().sort(),[dem,ncei,osm]);
  assert.equal(await nearest(0,0),null);
  responses.set(osm,{...hit,lon:'-2'});
  const ocean=await describe({lat:0,lon:0},'hu');
  assert(!ocean.name && ocean.elev===null);
  assert.deepEqual(hosts().sort(),[dem,ncei,osm]);
  responses.set(dem,{elevation:[0]});
  const sea=await describe({lat:0,lon:0,name:'Point',country_code:'FR'},'fr');
  assert.equal(sea.elev,0);
  assert.equal(sea.elevSource,'terrain');
  assert.deepEqual(hosts(),[dem]);
  const device=await describe({...pin,deviceAltitude:45},'hu');
  assert.equal(device.deviceAltitude,45);
  assert.equal(device.elev,0);
  assert.equal(device.elevSource,'terrain');
  assert.deepEqual(hosts(),[dem]);

  // Respect rate limiting, and resume the primary service after its deadline.
  responses.set(osm,()=>({ok:false,status:429,headers:{get:()=>'120'}}));
  assert.equal((await only('Tromso','en')).name,'Tromsø');
  assert.deepEqual(await search('Tromso, HU','hu'),{state:'empty',results:[],localOnly:true});
  assert.deepEqual(hosts(),[osm,names,names]);
  now+=121000;
  responses.set(osm,[hit]);
  assert.equal((await only('Tromso','en')).provider,'osm');
  assert.deepEqual(hosts(),[osm]);
}
exercise().finally(()=>{
  global.fetch=saved.fetch;
  global.setTimeout=saved.setTimeout;
  Date.now=saved.now;
}).then(()=>console.log('PASS: independent search, nearest places, elevation, timeout, throttling and recovery'));
