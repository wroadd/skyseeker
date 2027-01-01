// All geocoding is triggered by an explicit search or location selection.
// The local gazetteer is lazy. It does not send coordinates to another host.
const placeSources=(()=>{
  'use strict';
  const osm='https://nominatim.openstreetmap.org/';
  const online='https://geocoding-api.open-meteo.com/v1/search';
  const terrain='https://api.open-meteo.com/v1/elevation';
  const mosaic='https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer/identify';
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

  function region(name,...areas) {
    return [...new Set(areas.map(text).filter(a=>a && a!==name))].join(', ');
  }

  function osmPlace(place,searching) {
    const lat=degree(place?.lat), lon=degree(place?.lon);
    if (!validPoint(lat,lon) || place.error) return null;
    if (searching && place.class && !['place','boundary'].includes(place.class)) return null;
    const a=place.address||{};
    const name=[searching && place.name,a.city,a.town,a.village,a.municipality,a.hamlet,
      a.suburb,a.county,a.state,place.name,place.display_name].map(text).find(Boolean);
    if (!name) return null;
    return {lat,lon,name,country_code:country(a.country_code),provider:'osm',
      region:region(name,a.city||a.town||a.municipality,a.county,a.state||a.region)};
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
      let result;
      if (path.startsWith('search?')) {
        if (!Array.isArray(body)) return null;
        result=body.map(item=>osmPlace(item,true)).filter(Boolean);
        // A valid empty response is distinct from a broken feed.
        if (body.length && !result.length) return null;
      } else {
        result=osmPlace(body,false);
        if (!result) return null;
      }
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
    const [name,country_code,lat,lon,elev,zone,admin1]=row;
    return {name,country_code,lat,lon,elev:height(elev),zone:text(zones[zone]),
      region:text(admin1),provider:'local'};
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

  function candidates(places,key,cc) {
    // Keep distinct settlements, dropping duplicate online features for the
    // same centre. Local rows have already been merged by GeoNames ID.
    const unique=[];
    for (const p of places) {
      if (cc && p.country_code!==cc) continue;
      if (unique.some(other=>other.country_code===p.country_code && fold(other.name)===fold(p.name)
          && distance(other.lat,other.lon,p.lat,p.lon)<0.5)) continue;
      unique.push(p);
    }
    // Avoid a list of unrelated fuzzy suggestions after an exact top hit.
    // Otherwise keep the provider's ranking, including translated names.
    return unique.length && fold(unique[0].name)===key
      ? unique.filter(p=>fold(p.name)===key) : unique;
  }

  async function search(query,lang,active=always) {
    const cancelled={state:'cancelled',results:[]};
    if (!active()) return cancelled;
    const q=text(query);
    if (!q) return {state:'empty',results:[]};
    // A trailing ISO country code constrains all three providers.
    const match=q.match(/^(.+),\s*([a-z]{2})$/i);
    const name=match ? match[1].trim() : q;
    const cc=match && country(match[2]);
    const key=fold(name);
    const primary=new URLSearchParams({q:name,format:'json',limit:20,featureType:'settlement',
      addressdetails:1,'accept-language':lang});
    if (cc) primary.set('countrycodes',cc.toLowerCase());
    const hits=await nominatim('search?'+primary,active);
    if (!active()) return cancelled;
    let results=candidates(hits||[],key,cc);
    if (results.length) return {state:'ok',results};

    const params=new URLSearchParams({name,count:20,language:lang.split('-')[0]});
    if (cc) params.set('countryCode',cc);
    const data=await json(online+'?'+params);
    if (!active()) return cancelled;
    // Open-Meteo can omit the results field entirely on a valid miss.
    let answered=hits!==null || (!data?.error && data?.results===undefined && Number.isFinite(data?.generationtime_ms));
    if (!data?.error && Array.isArray(data?.results)) {
      const places=[];
      for (const r of data.results) {
        if (!validPoint(r?.latitude,r?.longitude) || !text(r.name) || !country(r.country_code) ||
            !/^PPL(?:A[2-5]?|C|G|X)?$/.test(r.feature_code)) continue;
        places.push({name:text(r.name),lat:r.latitude,lon:r.longitude,country_code:country(r.country_code),
          provider:'geocoding',elev:height(r.elevation),zone:text(r.timezone),
          population:Number.isSafeInteger(r.population) && r.population>0 ? r.population : null,
          region:region(text(r.name),r.admin2,r.admin1)});
      }
      results=candidates(places,key,cc);
      if (results.length) return {state:'ok',results};
      if (!data.results.length || places.length) answered=true;
    }
    const rows=await catalogue();
    if (!active()) return cancelled;
    results=rows.filter(r=>(!cc || cc===r[1]) && fold(r[0])===key).map(local);
    if (!answered && rows.length) return {state:results.length?'ok':'empty',results,localOnly:true};
    if (results.length) return {state:'ok',results};
    return {state:answered || rows.length ? 'empty' : 'unavailable',results:[]};
  }

  async function reverse(lat,lon,lang,active) {
    const hit=await nominatim('reverse?'+new URLSearchParams({lat:lat.toFixed(5),lon:lon.toFixed(5),
      format:'json',zoom:12,'accept-language':lang}),active);
    // Reject a service returning a cached, unrelated place for this point.
    return hit && distance(lat,lon,hit.lat,hit.lon)<=35 ? hit : null;
  }

  async function elevation(lat,lon,active) {
    const x=lon.toFixed(3), y=lat.toFixed(3);
    const data=await json(terrain+'?latitude='+y+'&longitude='+x);
    const values=data?.elevation;
    const value=!data?.error && Array.isArray(values) && values.length===1 ? height(values[0]) : null;
    if (value!==null) return {elev:value,elevSource:'terrain'};
    if (!active()) return null;
    // The global mosaic also includes seafloor depths. Without a land mask
    // a negative pixel cannot safely be used as the observer's height.
    const pixel=await json(mosaic+'?geometry='+x+','+y+
      '&geometryType=esriGeometryPoint&returnGeometry=false&returnCatalogItems=false&f=json');
    const loc=pixel?.location;
    const z=height(degree(pixel?.value));
    if (pixel?.error || loc?.spatialReference?.wkid!==4326 ||
        loc.x!==Number(x) || loc.y!==Number(y) || z===null || z<0) return null;
    return {elev:z,elevSource:'ncei'};
  }

  function terrainDetails(alt,near) {
    if (alt) return alt;
    const elev=near && near.km<=1 ? near.elev : null;
    return {elev,elevSource:elev!==null ? 'local' : null};
  }

  // Restore only the missing fields. A saved pin never needs a new address.
  async function supplement(point,needZone,active=always) {
    const {lat,lon}=point;
    if (!active() || !validPoint(lat,lon)) return null;
    const missing=height(point.elev)===null;
    const alt=missing ? await elevation(lat,lon,active) : null;
    if (!active()) return null;
    const near=needZone || (missing && !alt) ? await nearest(lat,lon) : null;
    if (!active()) return null;
    const patch=missing ? terrainDetails(alt,near) : {};
    if (needZone && near?.zone) patch.zone=near.zone;
    return patch;
  }

  // Name and height are independent. Never move a selected point to the
  // centre of a nearby town, or use a distant town's elevation in the hills.
  async function describe(point,lang,active=always,zoneHint=null) {
    const {lat,lon}=point;
    if (!validPoint(lat,lon) || !active()) return null;
    // Device altitude is a separate WGS84 reading, never a terrain height.
    const given=height(point.elev);
    const [address,alt]=await Promise.all([
      point.name ? point : reverse(lat,lon,lang,active),
      given!==null ? {elev:given,elevSource:point.elevSource || point.provider} : elevation(lat,lon,active)
    ]);
    if (!active()) return null;
    const zone=zoneHint ? zoneHint(address?.zone) : address?.zone;
    const near=(!address?.country_code || !alt || (zoneHint && !zone)) ? await nearest(lat,lon) : null;
    if (!active()) return null;
    const place=address || near;
    return {...point,name:place?.name,country_code:place?.country_code || near?.country_code || null,provider:place?.provider,
      approximate:!address && !!near,zone:zone || near?.zone,
      ...terrainDetails(alt,near)};
  }

  return {catalogue,search,describe,supplement,nearest,validPoint,height,distance,fold};
})();
if (typeof module!=='undefined' && module.exports) module.exports=placeSources;
