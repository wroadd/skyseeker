// All geocoding is triggered by an explicit search or location selection.
// The local gazetteer is lazy. It does not send coordinates to another host.
const placeSources=(()=>{
  'use strict';
  const osm='https://nominatim.openstreetmap.org/';
  const online='https://geocoding-api.open-meteo.com/v1/search';
  const terrain='https://api.open-meteo.com/v1/elevation';
  const validPoint=(lat,lon)=>Number.isFinite(lat) && Math.abs(lat)<=90 &&
    Number.isFinite(lon) && Math.abs(lon)<=180;
  const height=n=>Number.isFinite(n) && n>=-500 && n<=9000 ? n : null;
  const text=s=>typeof s==='string' && s.trim().length<=240 ? s.trim() : '';
  const country=s=>/^[a-z]{2}$/i.test(text(s)) ? text(s).toUpperCase() : null;
  const degree=v=>typeof v==='string' && /^-?\d+(?:\.\d+)?$/.test(v) ? Number(v) : v;
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
    .replaceAll('ø','o').replaceAll('ł','l').replaceAll('ß','ss').replaceAll('đ','d').trim();
  const always=()=>true;

  // Haversine distance, including points on opposite sides of the date line.
  function distance(lat,lon,y,x) {
    const r=Math.PI/180;
    const a=Math.sin((y-lat)*r/2)**2 + Math.cos(lat*r)*Math.cos(y*r)*Math.sin((x-lon)*r/2)**2;
    return 12742*Math.asin(Math.sqrt(Math.min(1,a)));
  }

  const blocked=new Map();
  async function json(url,local=false) {
    const host=local ? '' : new URL(url).hostname;
    if (Date.now()<blocked.get(host)) return null;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),local ? 9000 : 3500);
    try {
      const response=await fetch(url,{headers:{Accept:'application/json'},credentials:'omit',
        signal:controller.signal,referrerPolicy:url.startsWith(osm)?'strict-origin-when-cross-origin':'no-referrer'});
      if (!response.ok) {
        if ([403,429].includes(response.status)) {
          const retry=response.headers?.get?.('Retry-After');
          const until=Number.isFinite(Number(retry)) ? Date.now()+1000*Number(retry) : Date.parse(retry);
          blocked.set(host,Math.max(Date.now()+60000,until||0));
        }
        return null;
      }
      return await response.json();
    } catch { return null; }
    finally { clearTimeout(timer); }
  }

  // One queue for search and reverse. Don't probe a fixed city on every
  // first visit or let a single failed probe turn off search for the session.
  const cache=new Map();
  let queue=Promise.resolve(), last=-Infinity;
  function nominatim(path,active) {
    const run=async()=>{
      if (!active()) return null;
      if (cache.has(path)) return cache.get(path);
      const wait=1100-(Date.now()-last);
      if (wait>0) await new Promise(resolve=>setTimeout(resolve,wait));
      if (!active()) return null;
      last=Date.now();
      const body=await json(osm+path);
      const place=path.startsWith('search?') ? (Array.isArray(body) && body[0]) : body;
      const lat=degree(place?.lat), lon=degree(place?.lon);
      if (!validPoint(lat,lon) || place.error) return null;
      const a=place.address||{};
      const name=[a.city,a.town,a.village,a.municipality,a.hamlet,a.suburb,a.county,
        a.state,place.name,place.display_name].map(text).find(Boolean);
      if (!name) return null;
      const result={lat,lon,name,country_code:country(a.country_code),provider:'osm'};
      if (cache.size>=40) cache.delete(cache.keys().next().value);
      cache.set(path,result);
      return result;
    };
    queue=queue.then(run,run);
    return queue;
  }

  let loading, zones=[];
  async function catalogue() {
    if (!loading) loading=json('vendor/places.json',true).then(data=>{
      if (!Array.isArray(data?.places) || !Array.isArray(data.zones)) return [];
      zones=data.zones;
      return data.places.filter(row=>Array.isArray(row) && text(row[0]) && country(row[1]) &&
        validPoint(row[2],row[3]));
    });
    const records=await loading;
    if (!records.length) loading=null;
    return records;
  }

  function local(row) {
    const [name,country_code,lat,lon,elev,zone]=row;
    return {name,country_code,lat,lon,elev:height(elev),zone:text(zones[zone]),provider:'local'};
  }
  async function nearest(lat,lon) {
    let best=null, km=10;
    for (const row of await catalogue()) {
      if (Math.abs(lat-row[2])>0.1) continue;
      const d=distance(lat,lon,row[2],row[3]);
      if (d<km) { km=d; best=row; }
    }
    return best && {...local(best),km};
  }

  async function search(query,lang,active=always) {
    const q=text(query);
    if (!q) return null;
    const hit=await nominatim('search?'+new URLSearchParams({q,format:'json',limit:1,
      addressdetails:1,'accept-language':lang}),active);
    if (hit || !active()) return hit;
    // A trailing ISO country code also constrains the local fallback.
    const match=q.match(/^(.+),\s*([a-z]{2})$/i);
    const name=match ? match[1].trim() : q;
    const cc=match && country(match[2]);
    const params=new URLSearchParams({name,count:10,language:lang.split('-')[0]});
    if (cc) params.set('countryCode',cc);
    const data=await json(online+'?'+params);
    if (Array.isArray(data?.results)) {
      for (const r of data.results) {
        if (!validPoint(r?.latitude,r?.longitude) || !text(r.name) || !country(r.country_code) ||
            (cc && country(r.country_code)!==cc) || !/^PPL(?:A[2-5]?|C|G)?$/.test(r.feature_code)) continue;
        return {name:text(r.name),lat:r.latitude,lon:r.longitude,country_code:country(r.country_code),
          provider:'geocoding',elev:height(r.elevation),zone:text(r.timezone)};
      }
    }
    if (!active()) return null;
    const key=fold(name);
    const row=(await catalogue()).find(r=>(!cc || cc===r[1]) && fold(r[0])===key);
    return row ? local(row) : null;
  }

  async function reverse(lat,lon,lang,active) {
    const hit=await nominatim('reverse?'+new URLSearchParams({lat:lat.toFixed(5),lon:lon.toFixed(5),
      format:'json',zoom:12,'accept-language':lang}),active);
    // Reject a service returning a cached, unrelated place for this point.
    return hit && distance(lat,lon,hit.lat,hit.lon)<=35 ? hit : null;
  }

  async function elevation(lat,lon) {
    const data=await json(terrain+'?latitude='+lat.toFixed(3)+'&longitude='+lon.toFixed(3));
    const values=data?.elevation;
    return Array.isArray(values) && values.length===1 ? height(values[0]) : null;
  }

  // Name and height are independent. Never move a selected point to the
  // centre of a nearby town, or use a distant town's elevation in the hills.
  async function describe(point,lang,active=always,needZone=false) {
    const {lat,lon}=point;
    if (!validPoint(lat,lon) || !active()) return null;
    const given=height(point.elev);
    const [address,alt]=await Promise.all([
      point.name ? point : reverse(lat,lon,lang,active),
      given!==null ? given : elevation(lat,lon)
    ]);
    if (!active()) return null;
    const near=(!address?.country_code || alt===null || (needZone && !address.zone)) ? await nearest(lat,lon) : null;
    const place=address || near;
    return {...point,name:place?.name,country_code:place?.country_code || near?.country_code || null,provider:place?.provider,
      approximate:!address && !!near,zone:place?.zone || near?.zone,
      elev:alt ?? (near && near.km<=1 ? near.elev : null),
      elevSource:given!==null ? (point.elevSource || point.provider) : alt!==null ? 'terrain' :
        near && near.km<=1 && near.elev!==null ? 'local' : null};
  }

  return {catalogue,search,describe,nearest,validPoint,height};
})();
if (typeof module!=='undefined' && module.exports) module.exports=placeSources;
