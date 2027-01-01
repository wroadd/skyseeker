/* National Weather Service raw forecast grid, https://weather-gov.github.io/api/gridpoints */
const nwsWeather = (() => {
  'use strict';
  const api='https://api.weather.gov', hour=3600000, day=24*hour;
  const invalid={state:'invalid'};

  // Coarse request filter only. The NWS /points lookup decides actual coverage,
  // including coastal cells, both sides of the Aleutians and island territories.
  function region(y,x) {
    const box=(s,n,w,e)=>y>=s && y<=n && x>=w && x<=e;
    return box(24,49.5,-125,-66.8) || box(51,72,-180,-129.8) || box(51,54,172,180) ||
      box(18.8,22.4,-160.7,-154.7) || box(17.5,18.7,-67.95,-64.5) ||
      box(13,21,144,146.5) || box(-14.6,-14,-171,-168);
  }

  function timestamp(s) {
    // Date.parse alone silently rolls e.g. February 30 into March.
    if (typeof s!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(s)) return NaN;
    const local=s.slice(0,19), date=new Date(local+'Z');
    return Number.isFinite(+date) && date.toISOString().startsWith(local) ? Date.parse(s) : NaN;
  }

  function interval(s) {
    const m=typeof s==='string' && /^([^/]+)\/P(?:(\d{1,2})D)?(?:T(\d{1,3})H)?$/.exec(s);
    if (!m) return null;
    const start=timestamp(m[1]), hours=Number(m[2]||0)*24+Number(m[3]||0);
    if (!Number.isFinite(start) || start%hour || !hours || hours>336) return null;
    return {start,end:start+hours*hour};
  }

  function source(lat,lon,{nearby,hourly,active=()=>true}) {
    const y=Number(lat), x=Number(lon);
    if (!region(y,x)) return null;
    const url=api+'/points/'+y.toFixed(4)+','+x.toFixed(4);
    let grid;

    async function resolve(response,signal) {
      grid=null;
      if (response.url && new URL(response.url).origin!==api) throw Error('NWS point origin');
      const point=await response.json(), p=point?.properties, coords=point?.geometry?.coordinates;
      if (point?.geometry?.type!=='Point' || !Array.isArray(coords) || !nearby(coords[1],coords[0]) ||
          Math.abs(coords[1]-y)>0.0001 || Math.abs(coords[0]-x)>0.0001 ||
          typeof p?.gridId!=='string' || !/^[A-Z]{3}$/.test(p.gridId) ||
          ![p.gridX,p.gridY].every(n=>Number.isInteger(n) && n>=0 && n<=9999)) throw Error('NWS point');
      // Reconstruct rather than follow a remote URL, even on a trusted host.
      const expected=api+'/gridpoints/'+p.gridId+'/'+p.gridX+','+p.gridY;
      if (p.forecastGridData!==expected || signal.aborted || !active()) throw Error('NWS grid request');
      const raw=await fetch(expected,{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
      if (raw.url && raw.url!==expected) throw Error('NWS grid origin');
      if (raw.ok) grid={url:expected,id:p.gridId,x:p.gridX,y:p.gridY};
      return raw;
    }

    function parse(data,now) {
      const p=data?.properties, ring=data?.geometry?.coordinates?.[0], sky=p?.skyCover;
      if (!grid || data?.id!==grid.url || p?.['@id']!==grid.url || p.gridId!==grid.id ||
          p.gridX!==grid.x || p.gridY!==grid.y || data.geometry?.type!=='Polygon' ||
          !Array.isArray(ring) || ring.length<4 || !ring.every(c=>Array.isArray(c) && nearby(c[1],c[0])) ||
          sky?.uom!=='wmoUnit:percent' || !Array.isArray(sky.values) || sky.values.length>336) return invalid;
      const updated=timestamp(p.updateTime), span=interval(p.validTimes);
      if (!Number.isFinite(updated) || updated>now || !span) return invalid;
      const valid=Math.min(updated+day,span.end-day);
      if (updated+day<=now || span.end<=now) return {state:'expired',valid};
      if (span.start>now || valid<now) return invalid;

      // NWS merges identical adjacent hours. Expand each half-open interval in
      // UTC and discard past hours without dropping the current partial hour.
      const rows=[], start=Math.floor(now/hour)*hour;
      for (const entry of sky.values) {
        const period=interval(entry?.validTime);
        if (!period) return invalid;
        const end=Math.min(period.end,span.end);
        for (let at=Math.max(period.start,start);at<end;at+=hour) {
          if (rows.length>=336) return invalid;
          rows.push({at,cover:entry.value});
        }
      }
      const result=hourly(rows,now);
      return result.state==='fresh' ? {...result,valid:Math.min(valid,result.valid)} : result;
    }
    return {name:'National Weather Service · USA',about:'https://weather-gov.github.io/api/gridpoints',url,resolve,parse};
  }
  return {source};
})();
if (typeof module!=='undefined' && module.exports) module.exports=nwsWeather;
