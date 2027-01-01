/* Sequential, validated forecast requests. Both panels require a complete
   rolling day. A working HTTP endpoint alone is not enough. */
const forecastFeeds = (() => {
  'use strict';
  const hour = 3600000, day = 24 * hour;
  const maxDistance = 50000; // metres to a forecast point
  const invalid = {state:'invalid'};

  async function request({url,text,parse,resolve,timeoutMs=4000}) {
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),timeoutMs);
    let received=false, expires;
    try {
      let response=await fetch(url,{
        signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:resolve?'error':'follow'
      });
      expires=Date.parse(response.headers?.get?.('Expires'));
      if (!response.ok) return {state:'missing',status:response.status,expires};
      received=true;
      if (resolve) {
        response=await resolve(response,controller.signal);
        if (!response.ok) return {state:'missing',status:response.status};
      }
      const body=await (text ? response.text() : response.json());
      const checked=Date.now();
      const modified=Date.parse(response.headers?.get?.('Last-Modified'));
      return {...parse(body,checked,modified),checked,expires};
    } catch {
      return {state:received && !controller.signal.aborted?'invalid':'missing',expires};
    } finally { clearTimeout(timeout); }
  }

  async function first(feeds, active=()=>true) {
    const blocked=new Set();
    let failure={state:'missing'};
    for (const feed of feeds) {
      if (!active()) break;
      const {name,about,url,cached}=feed;
      const host=new URL(url).host;
      if (blocked.has(host)) continue;
      let result;
      try {
        result=cached ? await cached(()=>request(feed)) : await request(feed);
      } catch { continue; }
      // Never try another model through a host that has denied or throttled us.
      if ([401,403,429].includes(result.status)) blocked.add(host);
      if (result.state==='fresh') return {...result,provider:{name,about}};
      if (failure.state==='missing' && result.state!=='missing') failure=result;
    }
    return failure;
  }

  function hourly(rows, now) {
    if (!rows.length) return invalid;
    for (let i=0; i<rows.length; ++i) {
      const {at, cover} = rows[i];
      if (!Number.isSafeInteger(at) || at<=0 || at%hour ||
          (i && at-rows[i-1].at !== hour) ||
          !Number.isFinite(cover) || cover<0 || cover>100) return invalid;
    }
    const end = rows.at(-1).at + hour;
    // Requests start at the current UTC hour. Bound validity both by the
    // age of the series and by coverage of the whole following day.
    const valid = Math.min(end-day, rows[0].at+day);
    if (end<=now || rows[0].at<now-day) return {state:'expired',valid};
    if (rows[0].at>now || valid<now) return invalid;
    return {state:'fresh',valid,rows};
  }

  function openMeteo(data, now) {
    const times=data?.hourly?.time, covers=data?.hourly?.cloud_cover;
    if (!Array.isArray(times) || !Array.isArray(covers) || times.length!==covers.length ||
        (data.hourly_units && (data.hourly_units.time!=='unixtime' || data.hourly_units.cloud_cover!=='%'))) return invalid;
    return hourly(times.map((sec,i)=>({at:Number.isSafeInteger(sec) ? sec*1000 : NaN,cover:covers[i]})),now);
  }

  function brightSky(data, now, nearby) {
    if (!Array.isArray(data?.sources) || !Array.isArray(data.weather)) return invalid;
    const site = data.sources.find(s=>s.id===data.weather[0]?.source_id);
    if (!Number.isInteger(site?.id) || site.observation_type!=='forecast' ||
        !Number.isFinite(site.distance) || site.distance<0 || site.distance>maxDistance || !nearby(site.lat,site.lon) ||
        data.weather.some(w=>w.source_id!==site.id)) return invalid;
    // Bright Sky timestamps carry a UTC offset. Never apply the device's zone.
    const result = hourly(data.weather.map(w=>({
      at:/(Z|[+-]\d\d:\d\d)$/.test(w.timestamp) ? Date.parse(w.timestamp) : NaN,
      cover:w.cloud_cover
    })),now);
    if (result.state!=='fresh') return result;
    return {...result, distance:site.distance, station:typeof site.station_name==='string' ? site.station_name : ''};
  }

  function clouds(lat, lon, active) {
    // Check coordinates returned by the service as well as the request key.
    // The haversine form works across the date line and near the poles.
    function nearby(y,x) {
      if (!Number.isFinite(y) || !Number.isFinite(x) || Math.abs(y)>90 || Math.abs(x)>180) return false;
      const rad=Math.PI/180;
      const a=Math.sin((y-lat)*rad/2)**2 + Math.cos(lat*rad)*Math.cos(y*rad)*Math.sin((x-lon)*rad/2)**2;
      return a<=Math.sin(maxDistance/(2*6371000))**2;
    }
    function grid(data,now) {
      if ((data?.latitude!==undefined || data?.longitude!==undefined) && !nearby(data.latitude,data.longitude)) return invalid;
      return openMeteo(data,now);
    }
    const commonJS=typeof module!=='undefined' && module.exports;
    // A cached page or a failed optional script must not disable every source.
    const nws=commonJS ? require('./nws-weather.js') : typeof nwsWeather!=='undefined' && nwsWeather;
    const met=commonJS ? require('./met-weather.js') : typeof metWeather!=='undefined' && metWeather;
    const wttr=commonJS ? require('./wttr-weather.js') : typeof wttrWeather!=='undefined' && wttrWeather;
    const start = Math.floor(Date.now()/hour)*hour;
    const iso = at => new Date(at).toISOString().replace('.000Z','Z');
    const query = '?latitude='+lat+'&longitude='+lon+'&hourly=cloud_cover&timeformat=unixtime&forecast_hours=73';
    return first([
      {name:'Open-Meteo', about:'https://open-meteo.com/en/docs#hourly_parameter_definition',
        url:'https://api.open-meteo.com/v1/forecast'+query, parse:grid},
      met && met.source(lat,lon,{hourly,active}),
      {name:'Deutscher Wetterdienst · Bright Sky', about:'https://brightsky.dev/docs/',
        url:'https://api.brightsky.dev/weather?lat='+lat+'&lon='+lon+'&max_dist='+maxDistance+
          '&date='+iso(start)+'&last_date='+iso(start+72*hour), parse:(data,now)=>brightSky(data,now,nearby)},
      nws && nws.source(lat,lon,{nearby,hourly,active}),
      wttr && wttr.source(lat,lon,{nearby}),
      {name:'ECMWF · Open-Meteo', about:'https://open-meteo.com/en/docs/ecmwf-api',
        url:'https://api.open-meteo.com/v1/ecmwf'+query, parse:grid}
    ].filter(Boolean),active);
  }

  return {first,clouds};
})();
if (typeof module!=='undefined' && module.exports) module.exports=forecastFeeds;
