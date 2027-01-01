/* wttr.in j1 forecasts use local dates and three-hour wall-clock slots.
   https://github.com/chubin/wttr.in#json-output */
const wttrWeather = (() => {
  'use strict';
  const zones=typeof module!=='undefined' && module.exports ? require('./timezone.js') : zonePicker;
  const day=86400000;
  const invalid={state:'invalid'}, missing={state:'missing'};

  // The service normally encodes both coordinates and percentages as strings.
  function number(value) {
    if (typeof value==='number') return value;
    return typeof value==='string' && /^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : NaN;
  }

  function worldWeatherOnline(site) {
    const link=Array.isArray(site?.weatherUrl) && site.weatherUrl[0]?.value;
    if (typeof link!=='string') return false;
    try {
      const url=new URL(link);
      return url.protocol==='https:' && !url.username && !url.password &&
        (url.host==='www.worldweatheronline.com' || url.host==='worldweatheronline.com');
    } catch { return false; }
  }

  function source(lat,lon,{nearby}) {
    function parse(data,now,modified) {
      if (!data || data.error || data.data?.error) return missing;
      const site=Array.isArray(data.nearest_area) && data.nearest_area[0];
      const y=number(site?.latitude), x=number(site?.longitude);
      if (!worldWeatherOnline(site) || !(Math.abs(y)<=90 && Math.abs(x)<=180) || !nearby(y,x) ||
          !Number.isFinite(now) || !Array.isArray(data.weather) || data.weather.length>3) return invalid;
      if (!data.weather.length) return missing;

      const zone=zones.automatic(y,x);
      const first=data.weather[0]?.date;
      if (typeof first!=='string' || !/^\d{4}-\d\d-\d\d$/.test(first)) return invalid;
      const date=Date.parse(first+'T00:00:00Z');
      if (!Number.isFinite(date) || new Date(date).toISOString().slice(0,10)!==first) return invalid;
      const start=+zones.atHour(first,0,zone), tomorrow=+zones.atHour(first,24,zone);
      if (start>now || modified>now) return invalid;
      // j1 does not normally include an issue time. Do not reuse a response
      // whose first local day has passed, even if it still lists future days.
      const expiry=Math.min(tomorrow-1,Number.isFinite(modified) ? modified+day : Infinity);
      if (expiry<now) return {state:'expired',valid:expiry};

      const rows=[];
      let at=start;
      for (const [i,forecast] of data.weather.entries()) {
        // Use UTC arithmetic for calendar labels only, not for elapsed time.
        const label=new Date(date+i*day).toISOString().slice(0,10);
        if (forecast?.date!==label || !Array.isArray(forecast.hourly) || forecast.hourly.length!==8) return invalid;
        for (const [j,slot] of forecast.hourly.entries()) {
          const cover=number(slot?.cloudcover);
          if (number(slot?.time)!==j*300 || !Number.isFinite(cover) || cover<0 || cover>100) return invalid;
          // A clock change can shorten or lengthen one slot. Keep it intact.
          const until=+zones.atHour(label,(j+1)*3,zone);
          if (!(until>at)) return invalid;
          rows.push({at,until,cover});
          at=until;
        }
      }
      const valid=Math.min(expiry,at-day);
      return valid<now ? invalid : {state:'fresh',valid,rows,interval:3};
    }

    return {name:'World Weather Online · wttr.in',about:'https://wttr.in/:help',
      url:'https://wttr.in/'+lat+','+lon+'?format=j1',parse};
  }
  return {source};
})();
if (typeof module!=='undefined' && module.exports) module.exports=wttrWeather;
