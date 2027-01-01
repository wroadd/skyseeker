'use strict';
// Compact fixtures follow the instrument-filtered ISWA and I-ALiRT responses.
const assert=require('node:assert/strict');
const {backups}=require('../solar-wind.js');
const {first}=require('../forecast.js');
const now=Date.UTC(2027,0,1,10,58), age=30*60000;
const time=Date.UTC(2027,0,1,10,56,9);
const stamp=ms=>new Date(ms).toISOString().slice(0,19);
const expected=value=>({state:'fresh',time,valid:time+age,value});
const instrument=kind=>kind==='speed'?'swapi':'mag';

function iswa(kind,value,at=time) {
  const speed=kind==='speed';
  return {HAPI:'2.0',status:{code:1200},stopDate:'2027-01-01T10:48:57Z',
    parameters:[{name:'Time',units:'UTC'},{name:speed?'sw_proton_speed':'bz_gsm',units:speed?'km/s':'nT',fill:'null'}],
    data:[[stamp(at)+'Z',value]]};
}
function direct(kind,value,at=time) {
  const id=instrument(kind);
  return {meta:{count:1,type:'science',instrument:id},
    data:[{instrument:id,time_utc:stamp(at),...(kind==='speed'?
      {swapi_pseudo_proton_speed:value}:{mag_B_GSM:[2.45,-2.711,value],mag_B_GSE:[2.45,-3.035,3.406]})}]};
}

assert.deepEqual(backups('unknown',now),[]);
for (const [kind,value] of [['speed',567.861],['field',-3.604]]) {
  const [a,b]=backups(kind,now);
  const id=instrument(kind), param=kind==='speed'?'sw_proton_speed':'bz_gsm';
  assert.equal(a.url,'https://iswa.ccmc.gsfc.nasa.gov/hapi/data?id=imap_'+id+'&parameters='+param+
    '&time.min=2027-01-01T10:28:00Z&time.max=2027-01-01T10:58:00Z&format=json');
  assert.equal(b.url,'https://ialirt.imap-mission.com/space-weather?instrument='+id+
    '&time_utc_start=2027-01-01T10:28:00&time_utc_end=2027-01-01T10:58:00');
  for (const [feed,fixture] of [[a,iswa],[b,direct]]) {
    const read=data=>feed.parse(data,now);
    assert.deepEqual(read(fixture(kind,value)),expected(value));
    assert.deepEqual(read(fixture(kind,value,now-age)),{state:'expired',valid:now});
    assert.equal(read(fixture(kind,value,now+1000)).state,'invalid');
    assert.equal(read(fixture(kind==='field'?'speed':'field',value)).state,'invalid');
    for (const bad of [null,NaN,String(value),Infinity,...(kind==='speed'?[0,-1,9999]:[-9999,9999])]) {
      assert.equal(read(fixture(kind,bad)).state,'invalid');
    }
    // Ordering and missing samples must not overwrite the latest good value.
    const mixed=fixture(kind,value);
    mixed.data.push(fixture(kind,5,time-12000).data[0],fixture(kind,null,time+12000).data[0]);
    if (mixed.meta) mixed.meta.count=mixed.data.length;
    assert.deepEqual(read(mixed),expected(value));
  }
  for (const damage of [
    d=>d.status.code=1201, d=>d.parameters[1].units='m/s', d=>d.parameters[1].name='bz_gse',
    d=>d.parameters[1].fill=String(value), d=>d.data[0].pop(), d=>d.data[0][0]=stamp(time)
  ]) {
    const body=iswa(kind,value);
    damage(body);
    assert.equal(a.parse(body,now).state,'invalid');
  }
  for (const damage of [
    d=>d.meta.count=7, d=>d.meta.type='housekeeping', d=>d.data[0].instrument='swe',
    d=>d.data[0].time_utc+='+01:00', d=>d.data[0].time_utc='2027-02-30T10:56:09'
  ]) {
    const body=direct(kind,value);
    damage(body);
    assert.equal(b.parse(body,now).state,'invalid');
  }
}
const [field,directField]=backups('field',now);
assert.deepEqual(field.parse(iswa('field',0),now),expected(0));
const gse=direct('field',1);
delete gse.data[0].mag_B_GSM;
assert.equal(directField.parse(gse,now).state,'invalid');

async function sequence() {
  const saved={now:Date.now,fetch};
  const feeds=backups('speed',now);
  try {
    Date.now=()=>now;
    for (const state of ['fresh','expired','invalid','unavailable']) {
      const calls=[];
      global.fetch=async url=>{
        calls.push(url);
        if (url===feeds[1].url) return {ok:true,json:async()=>direct('speed',567.861)};
        if (state==='unavailable') return {ok:false,status:503};
        return {ok:true,json:async()=>iswa('speed',state==='invalid'?null:567.861,state==='expired'?now-age:time)};
      };
      const result=await first(feeds);
      assert.equal(result.value,567.861);
      assert.equal(result.time,time);
      assert.equal(result.provider.name,state==='fresh'?'NASA IMAP · ISWA':'NASA IMAP · I-ALiRT');
      assert.deepEqual(calls,feeds.slice(0,state==='fresh'?1:2).map(f=>f.url));
    }
  } finally {
    Date.now=saved.now;
    global.fetch=saved.fetch;
  }
}
sequence().then(()=>console.log('PASS: IMAP speed, GSM Bz, UTC, units, validity and independent delivery paths'));
