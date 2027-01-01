'use strict';
// Fixed UTC intervals and documented provider formats. No network access.
const assert=require('node:assert/strict');
const {level,feeds,backup}=require('../geomagnetic.js');
const {evaluate}=require('../aurora.js');
const minute=60000, block=180*minute;
const start=Date.UTC(2027,0,1), now=start+45*minute;
const stamp=at=>new Date(at).toISOString().replace('.000Z','Z');
const [gifs,bgs,iswa,knmi]=feeds(now);
const place={lat:47,lon:19};
const row=(time,kp,stage='BGS-nowcast')=>({
  datetime:stamp(time),'3-hourly-Kp':kp,'index-derivation-stage':stage
});
const british=(...data)=>({'global index':'3-hourly-Kp','data derivation stage':'ESA-best-available',data});
const recent=row(start,'9-'), closed=row(start-block,'9o','BGS-estimate');
const report=(fields)=>({type:'FieldCollection',fields});
const actual={year:2027,doy:1,int:1,af:'A',kp:0,ap:400};
const withKp=(magnetic,at=now)=>evaluate({magnetic},place,at);

// All 28 legal grades, including 5- and 9-, at each published precision.
for (let i=0;i<=27;i++) {
  const expected=i<14 ? 0 : i<17 ? 1 : i<20 ? 2 : i<23 ? 3 : i<27 ? 4 : 5;
  const code=Math.round(i/3)+['o','+','-'][i%3];
  const record=gifs.parse(british(row(start,code)),now);
  assert.equal(record.current,true);
  assert.equal(withKp(record).g,expected,code);
  for (const precision of [1,2,3]) assert.equal(level(+((i/3).toFixed(precision))),expected);
}
for (const error of [null,false,'',NaN,Infinity,-1,9.3,4.5,8.99,'9']) assert.equal(level(error),null);
for (const code of ['0-','9+',9,'5','',null,'foo']) assert.equal(gifs.parse(british(row(start,code)),now).state,'invalid');
for (const bad of [british(recent,recent),british(row(start,'9o','forecast')),british(row(start+block,'9o')),
  british(row(start-block,'9o')),british({...recent,datetime:'2026-12-32T00:00:00Z'}),
  {...british(recent),'global index':'3-hourly-ap'}]) assert.equal(gifs.parse(bad,now).state,'invalid');
const pair=british(recent,closed);
const waiting=gifs.parse(pair,start+17*minute);
assert.equal(withKp(waiting,start+17*minute).kp,9);
assert.equal(withKp(waiting,start+17*minute).g,null);
assert.equal(gifs.parse(pair,start+18*minute).current,true);
const end=gifs.parse(pair,start+block-1);
assert.equal(withKp(end,start+block-1).g,4);
assert.equal(withKp(end,start+block).g,null);
assert.equal(withKp(end,start+block).kp,null);
const zero=bgs.parse(report([actual]),now,now-minute);
assert.equal(withKp(zero).g,0);
assert.equal(withKp(zero).kp,0);
assert.equal(withKp(zero,now+10*minute).kp,null);
for (const modified of [NaN,now-30*minute,now+1]) assert.equal(bgs.parse(report([actual]),now,modified).state,'invalid');
for (const overrides of [{af:'F'},{af:'E'},{kp:null},{year:2026,doy:366},{doy:0},{int:0},{int:2}]) {
  assert.equal(bgs.parse(report([{...actual,...overrides}]),now,now).state,'invalid');
}

for (const feed of [iswa,knmi]) {
  const nasa=feed===iswa;
  const names=nasa ? ['Time','Kp_observed','StartTime','EndTime'] : ['time','Kp'];
  const make=at=>({
    HAPI:nasa?'2.0':'3.1',status:{code:1200},parameters:names.map(name=>({name,units:'UTC'})),
    data:[nasa ? [stamp(at),5.667,stamp(at),stamp(at+block)] : [stamp(at).replace('Z','.000000Z'),5.667]]
  });
  assert.equal(withKp(feed.parse(make(start),now)).g,2);
  assert.equal(withKp(feed.parse(make(start-block),now)).g,null);
  for (const at of [start-2*block,start+block,start+minute]) assert.equal(feed.parse(make(at),now).state,'invalid');
  for (const change of [d=>d.status.code=1201,d=>d.parameters[1].name='ap',d=>d.data[0][1]=-9999,
    d=>d.parameters[1].fill='5.667',d=>d.data[0][0]=stamp(start).slice(0,-1),d=>d.data[0][3]=stamp(start)]) {
    const data=make(start);
    change(data);
    assert.equal(feed.parse(data,now).state,'invalid');
  }
}

// An outlook's predicted record must never turn into a live measurement.
const kpRow={time_tag:stamp(start),Kp:9};
const scale={DateStamp:'2027-01-01',TimeStamp:'00:42:00',G:{Scale:'3'}};
for (const kp of [{...kpRow,observed:'predicted'},{...kpRow,station_count:0},{...kpRow,Kp:8.99},
  {...kpRow,time_tag:stamp(start+minute)}]) assert.equal(evaluate({kp:[kp]},place,now).kp,null);
for (const bad of [{G:{Scale:null}},{G:{Scale:1.5}},{TimeStamp:'00:46:00'},{DateStamp:'2026-12-31'}]) {
  const result=evaluate({scales:{0:{...scale,...bad},1:scale},magnetic:zero},place,now);
  assert.equal(result.g,0);
  assert.equal(result.storm.estimated,true);
}
assert.equal(evaluate({scales:{0:scale},magnetic:zero},place,now).g,3);

// Exercise the real abort path and keep looking after a completed interval.
async function fallback() {
  const saved={fetch:global.fetch,setTimeout:global.setTimeout,now:Date.now};
  let aborted=0, calls=0;
  try {
    Date.now=()=>now;
    global.setTimeout=(fn,ms)=>saved.setTimeout(fn,1);
    global.fetch=async (url,{signal})=>{
      calls++;
      if (url===gifs.url) return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>{
        ++aborted;
        reject(new Error('timeout'));
      }));
      if (url===bgs.url) return {ok:true,headers:{get:()=>new Date(now).toUTCString()},
        json:async()=>report([{...actual,year:2026,doy:365,int:8,kp:9}])};
      return {ok:false,status:503};
    };
    const sample=await backup(now);
    assert.equal(aborted,1);
    assert.equal(calls,4);
    assert.equal(sample.value,9);
    assert.equal(withKp(sample).g,null);
  } finally {
    global.fetch=saved.fetch;
    global.setTimeout=saved.setTimeout;
    Date.now=saved.now;
  }
}
fallback().then(()=>console.log('PASS: 28 Kp grades, G0–G5, UTC rollover, BGS and GFZ formats, stale data and timeout'));
