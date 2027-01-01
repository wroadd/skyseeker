/* Locationforecast 2.0. Use a simple browser GET so the origin identifies
   SkySeeker without a CORS preflight. https://api.met.no/doc/TermsOfService */
const metWeather = (() => {
  'use strict';
  const hour=3600000, prefix='skyseeker.met.v1.', memory=new Map();
  let storage;
  try { if (typeof window!=='undefined') storage=window.localStorage; } catch {}
  const invalid={state:'invalid'}, missing={state:'missing'};

  // Keep the compact hourly series and original timestamps across reloads.
  // Delete old location entries on the next visit, even if the primary works.
  function prune() {
    try {
      for (let i=storage?.length-1;i>=0;i--) {
        const key=storage.key(i);
        if (!key?.startsWith(prefix)) continue;
        let item;
        try { item=JSON.parse(storage.getItem(key)); } catch {}
        if (!(item?.next>Date.now())) storage.removeItem(key);
      }
    } catch { /* Storage is disabled. */ }
    for (const [key,item] of memory) if (item.next<=Date.now()) memory.delete(key);
  }
  prune();

  function source(lat,lon,{hourly,active=()=>true}) {
    // A hundredth of a degree avoids sending a precise address to this host.
    const y=Number(lat).toFixed(2), x=Number(lon).toFixed(2);
    const key=prefix+y+','+x;

    function validate(rows,updated,now) {
      if (!Number.isFinite(updated) || updated>now+5*60000 || !Array.isArray(rows) || rows.length>73) return invalid;
      const limit=updated+12*hour;
      if (limit<=now) return {state:'expired',valid:limit};
      const result=hourly(rows,now);
      if (result.state!=='fresh') return result;
      return {...result,updated,valid:Math.min(result.valid,limit)};
    }

    function parse(data,now) {
      const coords=data?.geometry?.coordinates, meta=data?.properties?.meta;
      const series=data?.properties?.timeseries;
      if (data?.geometry?.type!=='Point' || !Array.isArray(coords) ||
          coords[0]!==Number(x) || coords[1]!==Number(y) || !Array.isArray(series) ||
          meta?.units?.cloud_area_fraction!=='%' || !meta.updated_at?.endsWith('Z')) return invalid;
      const rows=[];
      for (const entry of series) {
        if (!entry?.time?.endsWith('Z')) return invalid;
        const at=Date.parse(entry.time);
        // Long-range data switch to six-hour steps. Stop at that boundary,
        // never interpolate those values into hours for the observing plan.
        if (rows.length && at-rows.at(-1).at===6*hour) break;
        rows.push({at,cover:entry.data?.instant?.details?.cloud_area_fraction});
        if (rows.length===73) break;
      }
      return validate(rows,Date.parse(meta.updated_at),now);
    }

    async function cached(request) {
      async function update() {
        prune();
        let saved=memory.get(key);
        try {
          const stored=storage && JSON.parse(storage.getItem(key));
          if (stored?.next>(saved?.next||0)) saved=stored;
        } catch { /* Use the in-memory copy. */ }
        const now=Date.now();
        if (saved?.next>now) {
          if (!Number.isFinite(saved.checked) || saved.checked>now) return invalid;
          if (!saved.rows) return {state:saved.state==='expired'?'expired':saved.state==='invalid'?'invalid':'missing'};
          return {...validate(saved.rows,saved.updated,now),checked:saved.checked};
        }
        if (!active() || (typeof document!=='undefined' && document.hidden)) return missing;
        const result=await request();
        const checked=result.checked ?? Date.now();
        // Three hours is half the update period outside the Nordic region.
        // Honour a later server expiry even if a response was unusable.
        const next=Math.max(checked+3*hour,result.expires||0);
        const item={checked,next,state:result.state,rows:result.rows,updated:result.updated};
        memory.set(key,item);
        try { storage?.setItem(key,JSON.stringify(item)); } catch {}
        return result;
      }
      const locks=typeof navigator!=='undefined' && navigator.locks;
      return locks ? locks.request(key,update) : update();
    }

    return {name:'MET Norway',about:'https://api.met.no/weatherapi/locationforecast/2.0/documentation',
      url:'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+y+'&lon='+x,
      parse,cached};
  }
  return {source};
})();
if (typeof module!=='undefined' && module.exports) module.exports=metWeather;
