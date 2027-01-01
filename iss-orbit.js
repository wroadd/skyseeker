/* All feeds describe the same station. Never send observer coordinates to them.
   Only the two orbital element lines and their provenance are cached. */
const issOrbit = (() => {
  'use strict';
  const minute=60000, hour=60*minute, refresh=2*hour, retry=10*minute;
  const feeds=[
    {id:'ariss', name:'ARISS', url:'https://live.ariss.org/iss.txt', about:'https://live.ariss.org/tle/'},
    {id:'wtia', name:'Where the ISS at?', url:'https://api.wheretheiss.at/v1/satellites/25544/tles', jsonId:'id'},
    {id:'celestrak', name:'CelesTrak', url:'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE',
      about:'https://celestrak.org/NORAD/documentation/gp-data-formats.php', interval:refresh},
    {id:'tle', name:'tle.ivanstanojevic.me', url:'https://tle.ivanstanojevic.me/api/tle/25544', jsonId:'satelliteId'}
  ];
  const key='skyseeker.iss.v1';
  const validUntil=epoch=>+epoch+72*hour;
  const usable=(epoch,now)=>Number.isFinite(+epoch) && now<=validUntil(epoch) && +epoch<=now+6*hour;
  let memory, pending, last;
  const pauses=new Map();

  function read(name){
    try { return JSON.parse(localStorage.getItem(name)); } catch { return null; }
  }
  function save(name,value){
    try { localStorage.setItem(name,JSON.stringify(value)); } catch { /* Memory still works. */ }
  }

  function validLine(line){
    if(typeof line!=='string' || line.length!==69) return false;
    // The final digit checks the 68 preceding columns. Each minus counts as 1.
    let sum=0;
    for(const c of line.slice(0,68)) sum+=c==='-'?1:Number(c)||0;
    return String(sum%10)===line[68];
  }

  function decode(record,now){
    const {line1,line2}=record;
    const feed=feeds.find(item=>item.id===record.id);
    // NORAD 25544 and international designator 1998-067A. Never trust a
    // display name, the last two lines of an arbitrary list or a cached URL.
    if(!feed || !validLine(line1) || !validLine(line2) ||
       !/^1 25544[A-Z] 98067A   \d{5}\.\d{8} /.test(line1) || !/^2 25544 /.test(line2)) return;
    const year=2000+Number(line1.slice(18,20));
    const dayOfYear=Number(line1.slice(20,23));
    if(dayOfYear<1 || dayOfYear>(year%4===0?366:365)) return;
    const sat=satellite.twoline2satrec(line1,line2);
    const epoch=new Date((sat.jdsatepoch-2440587.5)*86400000);
    if(!Number.isFinite(+epoch) || sat.error || !(sat.no>0 && sat.ecco>=0 && sat.ecco<1)) return;
    if(!usable(epoch,now)) return {epoch};
    // Reject malformed numeric fields even if the TLE checksum happens to fit.
    for(const ms of [now,now+240*hour]){
      const pos=satellite.propagate(sat,new Date(ms))?.position;
      const radius=pos && Math.hypot(pos.x,pos.y,pos.z);
      if(sat.error || !(radius>6371 && radius<7400)) return;
    }
    return {feed,sat,epoch,loaded:record.loaded};
  }

  function fromCache(now){
    const record=read(key) || memory;
    if(!Number.isFinite(record?.loaded) || record.loaded>now) return;
    try {
      const data=decode(record,now);
      if(data?.sat && usable(data.epoch,data.loaded)) return data;
    } catch { /* Invalid storage must never block a network update. */ }
  }

  async function getLines(feed,response){
    if(feed.jsonId){
      const body=await response.json();
      if(body[feed.jsonId]!=null && String(body[feed.jsonId])!=='25544') return {};
      return {line1:body.line1,line2:body.line2};
    }
    const lines=(await response.text()).split(/\r?\n/).map(line=>line.trim());
    const i=lines.findIndex((line,i)=>line.startsWith('1 25544') && lines[i+1]?.startsWith('2 25544 '));
    return i<0 ? {} : {line1:lines[i],line2:lines[i+1]};
  }

  function pause(feed,until){
    pauses.set(feed.id,until);
    save(key+'.'+feed.id,until);
  }

  async function update(){
    const now=Date.now();
    const cache=fromCache(now);
    if(cache && now<cache.loaded+refresh) return {...cache,next:cache.loaded+refresh};
    let failure={state:'missing'};
    for(const feed of feeds){
      const start=Date.now();
      const savedPause=read(key+'.'+feed.id);
      const until=Math.max(pauses.get(feed.id)||0,Number.isFinite(savedPause)?savedPause:0);
      if(until>start && until<=start+24*hour) continue;
      // CelesTrak asks for at most one GP query per update, even after errors.
      if(feed.interval) pause(feed,start+feed.interval);
      try {
        const response=await fetch(feed.url,{signal:AbortSignal.timeout(4000),credentials:'omit',referrerPolicy:'no-referrer'});
        if(response.status!==200){
          const wait=response.headers.get('Retry-After');
          if(wait){
            const ms=/^\d+$/.test(wait) ? Number(wait)*1000 : Date.parse(wait)-start;
            if(ms>0) pause(feed,start+Math.max(feed.interval||0,Math.min(ms,24*hour)));
          }
          continue;
        }
        if(failure.state==='missing') failure={state:'invalid'};
        const lines=await getLines(feed,response);
        const checked=Date.now();
        const record={id:feed.id,loaded:checked,...lines};
        const data=decode(record,checked);
        if(!data?.sat){
          const epoch=data?.epoch;
          if(epoch && validUntil(epoch)<checked && (!failure.epoch || +epoch>failure.epoch))
            failure={state:'expired',checked,epoch:+epoch,valid:validUntil(epoch)};
          continue;
        }
        // A lagging mirror should not replace a more recent, still valid orbit.
        if(cache && data.epoch<cache.epoch) continue;
        memory=record;
        save(key,record);
        return {...data,next:checked+refresh};
      }catch{ /* Network, timeout, malformed body or invalid orbital elements. */ }
    }
    const next=Date.now()+retry;
    if(cache && usable(cache.epoch,Date.now())) return {...cache,saved:true,next};
    return {health:failure,next};
  }

  async function coordinatedUpdate(){
    // Sandboxed/embedded browsers can expose Web Locks but refuse access.
    try {
      const locks=globalThis.navigator?.locks;
      if(locks) return await locks.request(key,update);
    } catch(error) {
      if(error.name!=='SecurityError' && error.name!=='NotAllowedError') throw error;
    }
    return update();
  }

  async function get(){
    const now=Date.now();
    if(last && now<last.next && (!last.sat || usable(last.epoch,now))) return last;
    if(!pending){
      // Sharing the request also prevents a language/location change from
      // racing the initial load. Re-read storage under the lock in other tabs.
      pending=coordinatedUpdate().then(data=>last=data).finally(()=>pending=null);
    }
    return pending;
  }
  return {get,usable,validUntil};
})();
