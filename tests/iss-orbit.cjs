'use strict';
// Deterministic clock and responses. No calls to real orbit providers.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const satellite=require('../vendor/satellite.min.js');
const code=fs.readFileSync(require.resolve('../iss-orbit.js'),'utf8');
const hour=3600000;
const epoch=Date.parse('2027-01-01T10:00:00Z');
const line1='1 25544U 98067A   26365.95635041  .00007205  00000+0  13367-3 0  9991';
const line2='2 25544  51.6329  41.1918 0006380 189.2133 170.8740 15.50086949602413';
const good={status:200,text:async()=>line1+'\n'+line2,json:async()=>({line1,line2})};
const disabled=()=>{throw Object.assign(new Error('disabled'),{name:'SecurityError'});};

async function run(){
  let now=epoch;
  const calls=[], waits=[];
  const denied={
    navigator:{locks:{request:disabled}},localStorage:{getItem:disabled,setItem:disabled}
  };
  const loader=(fetch,options={})=>vm.runInNewContext(code+'\nissOrbit',{
    satellite, Date:class extends Date {static now(){return now;}},
    // Trigger timeouts in the next microtask rather than sleeping.
    AbortSignal:{timeout(ms){
      waits.push(ms);
      const controller=new AbortController();
      queueMicrotask(()=>controller.abort());
      return controller.signal;
    }},
    fetch:(url,opts)=>{
      calls.push(new URL(url).hostname);
      assert.equal(opts.credentials,'omit');
      return fetch(opts);
    },
    ...options
  });

  // Simultaneous renders from startup, changing language and location must
  // share one request chain, even with no persistent storage or Web Locks.
  const orbit=loader(({signal})=>calls.length===1
    ? new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
    : good,denied);
  const result=await Promise.all([orbit.get(),orbit.get(),orbit.get()]);
  assert(result.every(data=>data.feed.id==='wtia' && data===result[0]));
  assert.deepEqual(calls,['live.ariss.org','api.wheretheiss.at']);
  assert.deepEqual(waits,[4000,4000]);
  now+=2*hour-1;
  await orbit.get();
  assert.equal(calls.length,2);
  now++;
  assert.equal((await orbit.get()).feed.id,'ariss');
  assert.equal(calls.length,3);
  assert(orbit.usable(now+6*hour,now));
  assert(orbit.usable(now-72*hour,now));
  assert(!orbit.usable(now+6*hour+1,now));
  assert(!orbit.usable(now-72*hour-1,now));

  // If two tabs start together, the second checks storage after taking the lock.
  const store=new Map();
  let queue=Promise.resolve();
  const shared={
    navigator:{locks:{request:(_,fn)=>queue=queue.then(fn)}},
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
  };
  calls.length=0;
  const first=loader(()=>good,shared), second=loader(()=>good,shared);
  await Promise.all([first.get(),second.get()]);
  assert.deepEqual(calls,['live.ariss.org']);
  const key='skyseeker.iss.v1';
  const record=JSON.parse(store.get(key));
  record.line2=record.line2.slice(0,-1)+'0';
  store.set(key,JSON.stringify(record));
  assert.equal((await loader(()=>good,shared).get()).feed.id,'ariss');
  assert.equal(calls.length,2,'A damaged cached TLE must be replaced');
  console.log('PASS: request timeout, shared loads, denied storage, two-tab cache, damaged cache and exact age limits');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
