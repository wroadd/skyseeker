'use strict';
// Fixed time and synthetic Locationforecast data only, including across reloads.
const assert=require('node:assert/strict');
const {clouds}=require('../forecast.js');
const hour=3600000, start=Date.UTC(2027,0,1,9), checked=start+hour/2;
const iso=t=>new Date(t).toISOString();
const unavailable={ok:false,status:503};
const saved=new Map([['unrelated','keep']]);
const storage={
  get length(){return saved.size;},
  key:i=>[...saved.keys()][i],
  getItem:key=>saved.get(key)??null,
  setItem:(key,v)=>saved.set(key,v),
  removeItem:key=>saved.delete(key)
};
const reload=()=>{delete require.cache[require.resolve('../met-weather.js')];};
const place=()=>clouds('47.4979','19.0402');
function forecast() {
  const timeseries=Array.from({length:61},(_,i)=>({
    time:iso(start+(i===60?65:i)*hour),
    data:{instant:{details:{cloud_area_fraction:i===0?0:42.7}}}
  }));
  return {
    geometry:{type:'Point',coordinates:[19.04,47.5,120]},
    properties:{meta:{updated_at:iso(start-hour),units:{cloud_area_fraction:'%'}},timeseries}
  };
}

async function run(){
  const real={now:Date.now,fetch:global.fetch};
  let now=checked, model=forecast(), expires=checked+4*hour;
  const calls=[];
  global.window={localStorage:storage};
  global.document={hidden:false};
  Date.now=()=>now;
  global.fetch=async (url,options)=>{
    if (new URL(url).host!=='api.met.no') return unavailable;
    calls.push({url,options});
    return model ? {ok:true,headers:{get:k=>k==='Expires'?new Date(expires).toUTCString():null},
      json:async()=>model} : unavailable;
  };
  try {
    const result=await place();
    assert.equal(result.provider.name,'MET Norway');
    assert.equal(result.valid,start+11*hour);
    assert.equal(result.rows.length,60); // Keep the hourly part only.
    assert.equal(result.rows[0].cover,0);
    assert.equal(result.rows[1].cover,42.7);
    assert.equal(calls[0].url,'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=47.50&lon=19.04');
    assert.equal(calls[0].options.credentials,'omit');
    assert.equal(calls[0].options.headers,undefined);
    now=expires-1;
    model=null;
    reload();
    assert.equal((await place()).checked,checked); // Server expiry extends the three-hour minimum.
    assert.equal(calls.length,1);
    global.document.hidden=true;
    assert.equal((await clouds(48,20)).state,'missing');
    assert.equal(calls.length,1);
    global.document.hidden=false;
    now=expires;
    assert.equal((await place()).state,'missing');
    now+=3*hour-1;
    reload();
    assert.equal((await place()).state,'missing');
    assert.equal(calls.length,2); // No repeated calls after a failure.
    now++;
    model=forecast();
    assert.equal((await place()).state,'fresh');
    assert.equal(calls.length,3);
    assert.equal((await clouds(48,20)).state,'invalid'); // Different coordinates, no reuse.
    assert.equal(calls.length,4);

    function reset(){
      reload();
      saved.clear();
      now=checked;
      model=forecast();
    }
    for (const damage of [
      d=>d.properties.meta.units.cloud_area_fraction='fraction',
      d=>delete d.properties.meta.updated_at,
      d=>d.properties.meta.updated_at=iso(now+hour),
      d=>d.properties.timeseries.splice(2,1),
      d=>d.properties.timeseries.length=24,
      d=>d.properties.timeseries[0].data.instant.details.cloud_area_fraction=null,
      d=>d.properties.timeseries[1].data.instant.details.cloud_area_fraction=101
    ]) {
      reset();
      damage(model);
      assert.equal((await place()).state,'invalid',String(damage));
    }
    reset();
    model.properties.meta.updated_at=iso(now-11*hour);
    assert.equal((await place()).state,'fresh');
    const before=calls.length;
    now+=hour;
    assert.equal((await place()).state,'expired');
    assert.equal(calls.length,before); // Never show stale cached data.
    global.fetch=async()=>({ok:true,json:async()=>({hourly:{
      time:Array.from({length:72},(_,i)=>(start+i*hour)/1000),cloud_cover:Array(72).fill(16)
    }})});
    assert.equal((await place()).provider.name,'Open-Meteo');
  } finally {
    global.fetch=real.fetch;
    Date.now=real.now;
    delete global.window;
    delete global.document;
    reload();
  }
}
run().then(()=>console.log('PASS: MET Norway coordinates, hours, units, cache, expiry, retry and recovery'));
