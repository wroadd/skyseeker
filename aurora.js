/* Live space weather. This panel always starts at the current UTC instant,
   independently of the date being explored in the lunar calendar. */
(() => {
  'use strict';
  const minute = 60000, hour = 60 * minute, block = 3 * hour;
  const node = typeof module !== 'undefined' && module.exports;
  const {first} = node ? require('./forecast.js') : forecastFeeds;
  const wind = node ? require('./solar-wind.js') : typeof solarWind !== 'undefined' && solarWind;
  const magnet = node ? require('./geomagnetic.js') : typeof geomagnetic !== 'undefined' && geomagnetic;
  const belt = node ? require('./aurora-oval.js') : typeof auroraOval !== 'undefined' && auroraOval;
  const swpc = 'https://services.swpc.noaa.gov/';
  const feeds = {
    kp: 'products/noaa-planetary-k-index.json',
    oval: 'json/ovation_aurora_latest.json',
    scales: 'products/noaa-scales.json'
  };

  // SWPC time_tag uses UTC even when the JSON string has no suffix.
  function utc(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)?$/i.test(value)) return NaN;
    return Date.parse(value.replace(' ', 'T') + (/Z$|[+-]\d\d:\d\d$/i.test(value) ? '' : 'Z'));
  }

  function numeric(value, min, max) {
    if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= min && n <= max ? n : null;
  }

  function fresh(time, now, maxAge) {
    return time >= now - maxAge && time <= now + 5 * minute;
  }

  // WMM2025 centred dipole. Distinct from the moving magnetic dip pole.
  // https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles
  function magneticLatitude({lat, lon}) {
    const rad = Math.PI / 180;
    const pole = 80.79 * rad;
    const phi = Math.atan((1 - 0.00669438) * Math.tan(lat * rad)); // geocentric
    const sine = Math.sin(phi) * Math.sin(pole) +
      Math.cos(phi) * Math.cos(pole) * Math.cos((lon + 72.76) * rad);
    return Math.asin(Math.max(-1, Math.min(1, sine))) / rad;
  }

  // SWPC's approximate equatorward edge is |latitude| ≈ 66° − 2° × Kp.
  // Allow 5° (~550 km) of distant visibility as a rule of thumb for this app.
  // https://www.swpc.noaa.gov/content/tips-viewing-aurora
  function threshold(latitude) {
    const kp = Math.max(0, Math.ceil((66 - Math.abs(latitude) - 5) / 2));
    return kp > 9 ? null : kp;
  }

  function forecastInfo(rows, now, modified, issued) {
    const invalid = {state:'invalid'};
    if (!Array.isArray(rows)) return invalid;
    const start = Math.floor(now / block) * block;
    const end = now + 24 * hour;
    const values = new Map();
    let lastObserved = -Infinity;
    for (const row of rows) {
      const time = utc(row?.time_tag);
      const kp = numeric(row?.kp ?? row?.Kp, 0, 9);
      if (kp == null || time % block !== 0) continue;
      if (row.observed === 'observed' && time <= now) lastObserved = Math.max(lastObserved, time);
      if (!['estimated', 'predicted'].includes(row.observed)) continue;
      if (values.has(time) && values.get(time) !== kp) return invalid;
      values.set(time, kp);
    }
    // A cached multi-day forecast may cover tomorrow even if yesterday's data
    // are stale. Check the file timestamp or its latest observed three-hour bin.
    const bulletin = Number.isFinite(issued);
    const stamp = bulletin ? issued : modified;
    if (!values.size || (Number.isFinite(stamp) ? stamp > now + 5 * minute : !Number.isFinite(lastObserved))) return invalid;
    // The text bulletin is issued every 12 h. Allow one hour for distribution.
    const limit = bulletin ? issued + 13 * hour : Number.isFinite(modified) ? modified + hour : lastObserved + 7 * hour;
    const lastEnd = Math.max(...values.keys()) + block;
    if (limit < now || lastEnd <= now) return {state:'expired',valid:Math.min(limit, lastEnd - 24 * hour)};
    const slots = [];
    let through = start;
    while (values.has(through)) {
      if (through < end) slots.push({from: Math.max(now, through), to: Math.min(end, through + block), kp: values.get(through)});
      through += block;
    }
    if (through < end) return invalid; // No interpolation across missing bins.
    // The full rolling day must fit in the contiguous forecast, even when
    // several hours remain before the data themselves are considered stale.
    return {state:'fresh',valid:Math.min(limit, through - 24 * hour),slots};
  }

  function forecast24(rows, now, modified) {
    return forecastInfo(rows, now, modified).slots || null;
  }

  // The National Weather Service and Iowa State distribute NOAA's DAYTDF
  // bulletin. Its three columns are UTC days, even across a year boundary.
  function bulletin(text) {
    if (typeof text!=='string' || text.length>32000) return null;
    const lines=text.split(/\r?\n/).map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
    if (!lines.includes(':Product: 3-Day Forecast')) return null;
    const match=lines.find(s=>s.startsWith(':Issued:'))?.match(/^:Issued: (\d{4}) ([A-Z][a-z]{2}) (\d{2}) (\d{2})(\d{2}) UTC$/);
    const heading=lines.findIndex(s=>s.startsWith('NOAA Kp index breakdown '));
    if (!match || heading<0) return null;
    const [,year,month,date,h,m]=match;
    const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
    const zero=Date.UTC(+year,months.indexOf(month),+date);
    const digits=n=>String(n).padStart(2,'0');
    const days=[0,1,2].map(i=>{
      const d=new Date(zero+i*24*hour);
      return months[d.getUTCMonth()]+' '+digits(d.getUTCDate());
    });
    if (days[0]!==month+' '+date || +h>23 || +m>59 || lines[heading+1]!==days.join(' ')) return null;
    const forecast=[];
    for (let i=0;i<8;i++) {
      const row=lines[heading+2+i]?.replace(/ ?\(G[1-5]\)/g,'').split(' ');
      if (row?.length!==4 || row[0]!==digits(3*i)+'-'+digits((3*i+3)%24)+'UT') return null;
      for(let j=0;j<3;j++) {
        const value=row[j+1];
        if (!/^\d(\.\d{1,2})?$/.test(value) || +value>9) return null;
        const time_tag=new Date(zero+j*24*hour+i*block).toISOString();
        forecast.push({time_tag, kp:+value, observed:'predicted'});
      }
    }
    return {forecast, issued:zero+(+h*60 + +m)*minute};
  }

  // British Geological Survey, product G.138. The global three-hour ap
  // forecast supplies its own Kp column. Never substitute ap or regional K.
  function britishForecast(data, now, modified) {
    if (data?.type!=='FieldCollection' || !Array.isArray(data.fields) ||
        !Number.isFinite(modified)) return null;
    const start=Math.floor(now/block)*block;
    const forecast=[];
    const seen=new Set();
    for (const field of data.fields) {
      const {year,doy,int,af,kp}=field || {};
      if (!Number.isInteger(year) || year<2000 || year>2100 ||
          !Number.isInteger(doy) || doy<1 || doy>366 ||
          !Number.isInteger(int) || int<1 || int>8) return null;
      const at=Date.UTC(year,0,doy,(int-1)*3);
      if (new Date(at).getUTCFullYear()!==year || seen.has(at)) return null;
      seen.add(at);
      if (at<start) continue;
      const current=at===start && (af==='E' || af==='N');
      if (!current && af!=='F') return null;
      if (!Number.isFinite(kp) || kp<0 || kp>9) return null;
      forecast.push({time_tag:new Date(at).toISOString(), kp, observed:current?'estimated':'predicted'});
    }
    return {forecast,modified,bgs:true};
  }

  function validate(data, now) {
    if (!data) return {state:'invalid'};
    const {state,valid}=forecastInfo(data.forecast,now,data.modified,data.issued);
    return state==='fresh' ? {...data,state,valid} : {state,valid};
  }

  // The short-term map and the 24-hour outlook can fail independently.
  // Share one BGS request per refresh, including a rejected or slow response.
  function britishFeed() {
    let request, series;
    return {name:'British Geological Survey', about:'https://swe.bgs.ac.uk/bgs/indices.shtml?index=apforecast72hr',
      url:'https://geomag.bgs.ac.uk/data_service/space_weather/current/3hrap_gesc.json',
      cached:load=>request??=load(),
      // A gap tomorrow disqualifies the daily outlook but need not erase
      // a valid three-hour interval for the short-term map.
      get shortTerm() { return series; },
      parse(data,now,modified) {
        series=britishForecast(data,now,modified);
        return validate(series,now);
      }};
  }

  function magneticForecast(british=britishFeed()) {
    return first([
      {name:'NOAA · Space Weather Prediction Center', about:'https://www.swpc.noaa.gov/products/3-day-forecast',
        url:swpc+'products/noaa-planetary-k-index-forecast.json',
        parse:(forecast,now,modified)=>validate({forecast,modified},now)},
      british,
      {name:'NOAA · National Weather Service (NWS)',
        about:'https://forecast.weather.gov/product.php?site=NWS&issuedby=TDF&product=DAY&format=txt&version=1&glossary=0',
        url:'https://api.weather.gov/products/types/DAY/locations/TDF/latest',
        parse:(data,now)=>validate(data?.productCode==='DAY' && data.issuingOffice==='KWNP' &&
          data.wmoCollectiveId==='FXXX10' && bulletin(data.productText),now)},
      {name:'NOAA · Iowa State University', about:'https://mesonet.agron.iastate.edu/wx/afos/p.php?pil=DAYTDF',
        url:'https://mesonet.agron.iastate.edu/cgi-bin/afos/retrieve.py?pil=DAYTDF&fmt=text&limit=1',
        // The last route can take several seconds just to establish a connection.
        timeoutMs:10000, text:true, parse:(text,now)=>validate(bulletin(text),now)}
    ]);
  }

  function sunTest(A, loc) {
    if (!A) return null;
    const observer = new A.Observer(loc.lat, loc.lon, loc.elev || 0);
    return time => {
      const when = new Date(time);
      const eq = A.Equator('Sun', when, observer, true, true);
      // Geometric centre, as in SearchAltitude. Civil dusk is a practical
      // screening threshold, not a guarantee of darkness or visibility.
      return A.Horizon(when, observer, eq.ra, eq.dec).altitude <= -6;
    };
  }

  function outlook(slots, need, isDark) {
    if (!slots || !isDark) return 'unknown';
    let darkMax = -1;
    for (const {from, to, kp} of slots) {
      for (let t = from; t < to; t += 10 * minute) {
        if (isDark((t + Math.min(to, t + 10 * minute)) / 2)) {
          darkMax = Math.max(darkMax, kp);
          break;
        }
      }
    }
    if (darkMax < 0) return 'bright';
    if (need !== null && darkMax >= need) return 'possible';
    if (darkMax >= (need ?? 10) - 1) return 'marginal';
    return 'unlikely';
  }

  // https://www.swpc.noaa.gov/products/aurora-30-minute-forecast
  function ovalTime(data, now) {
    const observation = utc(data?.['Observation Time']);
    const time = utc(data?.['Forecast Time']);
    return fresh(observation,now,30*minute) && time>=observation &&
      time>=now-10*minute && time<=now+90*minute ? time : null;
  }

  // Read only the nearest one-degree grid cell. Never treat missing data as 0.
  function localOval(data, loc, now, grid) {
    const time=ovalTime(data,now);
    if (time===null) return null;
    const longitude = lon => (Math.round(lon) + 360) % 360;
    const x = longitude(loc.lon), y = Math.round(loc.lat);
    if (grid) return {time,value:grid[x*181+y+90]};
    if (!Array.isArray(data.coordinates)) return null;
    const points = data.coordinates.filter(row => Array.isArray(row) &&
      Number.isInteger(row[0]) && row[0]>=0 && row[0]<360 && row[0]===x && row[1]===y);
    if (points.length!==1) return null;
    const value = numeric(points[0][2], 0, 100);
    return value == null ? null : {time, value};
  }

  // A partial response may contain our point. It cannot represent a whole
  // hemisphere. Index the one-degree grid once, without filling holes with 0.
  function indexGrid(rows) {
    if (!Array.isArray(rows) || rows.length!==360*181) return null;
    const grid=new Int16Array(rows.length).fill(-1);
    for (const row of rows) {
      if (!Array.isArray(row)) return null;
      const [x,y,value]=row;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x<0 || x>359 || y< -90 || y>90 ||
          !Number.isInteger(value) || value<0 || value>100) return null;
      const index=x*181+y+90;
      if (grid[index]!==-1) return null;
      grid[index]=value;
    }
    return grid;
  }

  // Only the NOAA grid contains intensity scores. With BGS, locate the
  // observer relative to the statistical oval at the 30-minute target time.
  function localMap(data, loc, now) {
    const point=localOval(data.oval,loc,now,data.grid);
    const primary=point && {source:'OVATION',point,time:point.time,grid:data.grid,
      valid:Math.min(utc(data.oval['Observation Time'])+30*minute,point.time+10*minute)};
    if (primary?.grid) return primary;
    const uk=data.britishMap;
    if (!belt || !uk?.bgs || !fresh(uk.modified,now,hour) || uk.modified+hour<=now) return primary;
    const time=now+30*minute;
    const start=Math.floor(time/block)*block;
    const kp=uk.forecast.find(row=>utc(row.time_tag)===start)?.kp;
    if (!Number.isFinite(kp)) return primary;
    const model=belt.model(kp,time);
    if (!model) return primary;
    return {source:'Starkov',time,kp,model,inside:model.contains(loc.lat,loc.lon),
      valid:Math.min(uk.modified+hour,start+block-30*minute)};
  }

  function noaaWind(rows, now, kind) {
    const speed=kind==='speed';
    const latestRow=latest(rows,now,30*minute);
    const value=speed ? numeric(latestRow?.row.proton_speed,0,5000) : numeric(latestRow?.row.bz_gsm,-1000,1000);
    if (value===null || (speed && !value) || latestRow.time>now || latestRow.time+30*minute<=now) return {state:'invalid'};
    return {state:'fresh',time:latestRow.time,valid:latestRow.time+30*minute,value};
  }

  function loadWind(kind) {
    const file=kind==='speed'?'speed':'mag-field';
    return first([{name:'NOAA',about:'https://www.swpc.noaa.gov/products/real-time-solar-wind',
      url:swpc+'products/summary/solar-wind-'+file+'.json',parse:(rows,now)=>noaaWind(rows,now,kind)},
      ...(wind ? wind.backups(kind,Date.now()) : [])]);
  }

  function reading(data, kind, now) {
    const sample=data.wind?.[kind] ?? noaaWind(data[kind],now,kind);
    return sample.state==='fresh' && sample.time<=now && now<sample.valid ? sample : null;
  }

  function latest(rows, now, maxAge) {
    if (!Array.isArray(rows)) return null;
    let last = null;
    for (const row of rows) {
      const time = utc(row?.time_tag);
      if (fresh(time, now, maxAge) && (!last || time > last.time)) last = {row, time};
    }
    return last;
  }

  const kpSource={name:'NOAA',about:'https://www.swpc.noaa.gov/products/planetary-k-index'};
  const scaleSource={name:'NOAA',about:'https://www.spaceweather.gov/noaa-scales-explanation'};

  function noaaKp(rows,now,observationsOnly=false) {
    if (!Array.isArray(rows)) return null;
    const start=Math.floor(now/block)*block;
    let best=null;
    for (const row of rows) {
      const time=utc(row?.time_tag);
      if (time!==start-block && time!==start) continue;
      if ((observationsOnly || row.observed!==undefined) && row.observed!=='observed') continue;
      if (observationsOnly && time===start) continue;
      if (row.station_count!==undefined && !Number.isInteger(numeric(row.station_count,1,100))) continue;
      const raw=row.Kp ?? row.kp;
      if (typeof raw==='string' && !/^\d(?:\.\d+)?$/.test(raw)) continue;
      const value=numeric(raw,0,9);
      if (value===null || (magnet && magnet.value(value)===null)) continue;
      if (!best || time>best.time) best={time,value,current:time===start,preliminary:time===start,
        valid:start+block,provider:kpSource};
    }
    return best;
  }

  function noaaStorm(scales,now) {
    const row=scales?.[0]; // Other entries include forecasts for later days.
    const time=utc(row?.DateStamp+'T'+row?.TimeStamp);
    if (typeof row?.G?.Scale==='string' && !/^[0-5]$/.test(row.G.Scale)) return null;
    const value=numeric(row?.G?.Scale,0,5);
    if (!Number.isInteger(value) || !(time<=now && now<time+hour) ||
        new Date(time).toISOString().slice(0,10)!==row.DateStamp) return null;
    return {time,value,valid:time+hour,provider:scaleSource};
  }

  function activity(data,now) {
    const direct=noaaKp(data.kp,now);
    const other=data.magnetic;
    const backup=other?.state==='fresh' && other.time<=now && now<other.valid ? other : null;
    // Keep a working primary channel. Only use the outlook's explicitly
    // observed row as a last resort, never its estimated or predicted rows.
    const index=direct || backup || noaaKp(data.forecast,now,true);
    let storm=noaaStorm(data.scales,now);
    const basis=backup?.current ? backup : direct?.current ? direct : null;
    if (!storm && magnet && basis && basis.time+block>now) {
      const value=magnet.level(basis.value);
      if (value!==null) storm={...basis,value,basis:basis.value,estimated:true};
    }
    return {index,storm};
  }

  function evaluate(data, loc, now, A) {
    const lat = magneticLatitude(loc), need = threshold(lat);
    const info = data.forecast === undefined
      ? {state:data.state || (Number.isFinite(data.checked) ? 'invalid' : 'missing'),valid:data.valid}
      : forecastInfo(data.forecast, now, data.modified, data.issued);
    const {slots,state,valid} = info;
    const {index,storm}=activity(data,now);
    const map=localMap(data,loc,now);
    const speed=reading(data,'speed',now), field=reading(data,'field',now);
    return {
      lat, need, kp:index?.value??null, kpTime:index?.time, index, storm,
      bgs:data.bgs, health:{state,valid,checked:data.checked,provider:data.provider},
      peak: slots ? Math.max(...slots.map(slot => slot.kp)) : null,
      summary: outlook(slots, need, sunTest(A, loc)),
      map, oval:map?.point??null, loc, wind:{speed,field},
      speed:speed?.value??null, bz:field?.value??null,
      g:storm?.value??null
    };
  }

  const words = {
    hu: {
      unlikely: 'A következő 24 órában innen valószínűleg nem látszik sarki fény.',
      marginal: 'A következő 24 órában innen kis eséllyel láthatsz sarki fényt a látóhatár közelében.',
      possible: 'A következő 24 órában innen is láthatsz sarki fényt, ha sötét és derült az ég.',
      bright: 'A következő 24 órában itt túl világos lehet a sarki fény megfigyeléséhez.',
      unknown: 'A következő 24 órára nincs elég friss adat a sarki fény helyi esélyének becsléséhez.',
      labels: ['Legutóbbi mágneses aktivitás', 'Várható csúcs 24 órán belül', 'Becsült helyi küszöb', 'Mágneses szélesség',
        'Helyi sarki fény rövid távon', 'Mágneses vihar most', 'A napszél sebessége', 'A mágneses tér észak–déli része'],
      rare: 'Kivételesen ritka', quiet: 'Nincs vihar', north: 'északi', south: 'déli',
      method: 'A helyi becslés a háromórás előrejelzésből csak a sötétebb időszakokat veszi figyelembe, amikor a Nap legalább 6°-kal a látóhatár alatt jár. A küszöb közelítő érték. A felhőzet és a fényszennyezés is számít.',
      short: 'Az OVATION egyetlen időpontra mutatja a sarki fény becsült erősségét a helyszín fölött. A szám nem az észlelés százalékos esélye.',
      missing: 'A gondolatjel hiányzó vagy elavult adatot jelez.',
      sources: ['Előrejelzés', 'Sarkifény-térkép', 'Megfigyelési tanácsok']
    },
    en: {
      unlikely: 'You are unlikely to see the aurora here in the next 24 hours.',
      marginal: 'There is a small chance of spotting the aurora near the horizon here in the next 24 hours.',
      possible: 'You may see the aurora here in the next 24 hours if the sky is dark and clear.',
      bright: 'The sky here may stay too bright to see the aurora in the next 24 hours.',
      unknown: 'There is not enough recent data to estimate local aurora visibility for the next 24 hours.',
      labels: ['Latest magnetic activity', 'Peak in the next 24 hours', 'Approximate local threshold', 'Magnetic latitude',
        'Short-term aurora overhead', 'Magnetic storm now', 'Solar wind speed', 'North–south magnetic field'],
      rare: 'Exceptionally rare', quiet: 'No storm', north: 'northward', south: 'southward',
      method: 'The local estimate uses the darker parts of the three-hour forecasts when the Sun is at least 6° below the horizon. The threshold is approximate. Clouds and light pollution also matter.',
      short: 'OVATION estimates aurora intensity overhead at one point in time. Its value is not a percentage chance of seeing the aurora.',
      missing: 'A dash means missing or outdated data.',
      sources: ['Forecast', 'Aurora map', 'Viewing tips']
    },
    de: {
      unlikely: 'In den nächsten 24 Stunden ist hier wahrscheinlich kein Polarlicht zu sehen.',
      marginal: 'In den nächsten 24 Stunden besteht hier eine geringe Chance auf Polarlicht am Horizont.',
      possible: 'In den nächsten 24 Stunden könntest du hier bei dunklem, klarem Himmel Polarlicht sehen.',
      bright: 'In den nächsten 24 Stunden bleibt es hier womöglich zu hell, um Polarlicht zu sehen.',
      unknown: 'Für eine örtliche Polarlichtprognose für die nächsten 24 Stunden fehlen aktuelle Daten.',
      labels: ['Letzte Magnetaktivität', 'Maximum der nächsten 24 Stunden', 'Örtlicher Richtwert', 'Magnetische Breite',
        'Polarlicht vor Ort in Kürze', 'Magnetsturm jetzt', 'Sonnenwindtempo', 'Magnetfeld in Nord-Süd-Richtung'],
      rare: 'Äußerst selten', quiet: 'Kein Sturm', north: 'nordwärts', south: 'südwärts',
      method: 'Die örtliche Schätzung nutzt nur dunklere Abschnitte der dreistündigen Prognosen mit der Sonne mindestens 6° unter dem Horizont. Der Richtwert ist eine Näherung. Wolken und künstliches Licht spielen ebenfalls eine Rolle.',
      short: 'OVATION schätzt die Polarlichtstärke über dem Standort zu einem Zeitpunkt. Der Wert gibt keine prozentuale Sichtchance an.',
      missing: 'Ein Strich bedeutet fehlende oder veraltete Daten.',
      sources: ['Vorhersage', 'Polarlichtkarte', 'Beobachtungstipps']
    }
  };

  const sources = ['https://services.swpc.noaa.gov/text/3-day-forecast.txt',
    'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast', 'https://www.swpc.noaa.gov/content/tips-viewing-aurora'];

  let expires;
  function display(result) {
    clearTimeout(expires);
    // The global magnetic forecast can remain usable long after a sensor
    // reading has expired. Never extend the life of one using another.
    const deadline=Math.min(...[result.map,result.wind.speed,result.wind.field,result.index,result.storm]
      .filter(Boolean).map(item=>item.valid));
    if (Number.isFinite(deadline)) {
      expires=setTimeout(()=>{cache=null;renderAurora();},Math.max(1000,deadline-Date.now()+1));
      expires.unref?.();
    }
    freshness.show('aurora', result.health, () => { cache = null; renderAurora(); });
    const get = id => document.getElementById(id);
    const l = typeof localized==='function' ? localized('aurora',words) : words[LANG] || words.en;
    const {lat, need, kp, kpTime, peak, oval, speed, bz, g, index, storm} = result;
    const number = n => n.toLocaleString(localeTag(), {maximumFractionDigits: 2});
    const day = date => date.toLocaleDateString('sv-SE',{timeZone:TZ});
    const stamp = time => {
      const date=new Date(time);
      const prefix=day(date)===day(new Date())?'':date.toLocaleDateString(localeTag(),{timeZone:TZ,month:'short',day:'numeric'})+' ';
      return prefix+date.toLocaleTimeString(localeTag(), {timeZone:TZ, hour:'2-digit', minute:'2-digit'});
    };
    const kpText = n => n === null ? '—' : 'Kp ' + number(n);
    const interval = start => '<bdi>'+stamp(start)+'–'+stamp(start+block)+'</bdi>';
    const detail = text => '<br><span class="v-sub">'+text+'</span>';
    const kpDetail = index && [index.preliminary && t('kp_estimate'), !index.current && t('kp_closed'),
      interval(kpTime)].filter(Boolean).join('<br>');
    const strength = g===null ? '' : (g ? t('storm_levels')[g-1] : l.quiet)+' (G'+g+')';
    const fallback=result.map?.source==='Starkov';
    const local=fallback ? t(result.map.inside?'oval_in':'oval_out')+' · '+stamp(result.map.time)
      : oval ? number(oval.value)+' / 100 · '+stamp(oval.time) : '—';
    const measured=sample=>'<br><time class="v-sub" datetime="'+new Date(sample.time).toISOString()+'">'+stamp(sample.time)+'</time>';
    get('aurora-status').hidden = true;
    const summary = get('aurora-summary');
    summary.textContent = l[result.summary];
    summary.hidden = false;
    const values = [
      kp === null ? '—' : kpText(kp)+detail(kpDetail),
      kpText(peak),
      need === null ? l.rare : '≈ ' + kpText(need),
      number(Math.round(lat * 10) / 10) + '°',
      local,
      g === null ? '—' : strength+(storm.estimated ?
        detail(t('storm_estimate')+' · '+kpText(storm.basis)+'<br>'+interval(storm.time)) : measured(storm)),
      speed === null ? '—' : number(speed) + ' km/s'+measured(result.wind.speed),
      bz === null ? '—' : number(bz) + ' nT' + (bz ? ' · ' + (bz < 0 ? l.south : l.north) : '')+measured(result.wind.field)
    ];
    const keys = ['kp', 'kp', 'kp', 'geomag', fallback?'starkov':'ovation', 'gskala', 'napszel', 'bz'];
    const kv = get('aurora-kv');
    kv.innerHTML = values.map((value, i) => cell(l.labels[i], value, i === 1 ? 'em' : '', keys[i])).join('');
    kv.hidden = false;
    const bar = get('kpbar');
    bar.hidden = kp === null;
    bar.setAttribute('aria-hidden', 'true');
    const lit=kp===9 ? 9 : Math.min(8,Math.round(kp));
    bar.innerHTML = kp === null ? '' : Array.from({length: 10}, (_, i) => {
      const cls = i > lit ? '' : i >= 7 ? 'severe' : i >= 5 ? 'storm' : 'on';
      return '<i class="' + cls + '" title="Kp ' + i + '"></i>';
    }).join('');
    if (typeof auroraMap!=='undefined') auroraMap.update(result.map,result.loc,l.sources[1],local,stamp);
    const links = sources.map((url, i) => {
      const feed = i===0 ? result.health.provider : i===1 && fallback ?
        {name:'Starkov · British Geological Survey',about:'https://hdl.handle.net/11250/5122843'} : null;
      return '<a href="' + (feed?.about || url) + '" target="_blank" rel="noopener noreferrer">' +
        l.sources[i] + ' · ' + (feed?.name || 'NOAA') + '</a>';
    });
    for (const [kind,label,feed] of [['kp',l.labels[0],index?.provider],['storm',l.labels[5],storm?.provider]]) {
      if (feed) links.push('<a data-geomag="'+kind+'" href="'+feed.about+'" target="_blank" rel="noopener noreferrer">'+label+' · '+feed.name+'</a>');
    }
    if (storm?.estimated) links.push('<a href="https://geomag.bgs.ac.uk/education/activitylevels.html" target="_blank" rel="noopener noreferrer">Kp → G1–G5</a>');
    for (const [kind,label] of [['speed',l.labels[6]],['field',l.labels[7]]]) {
      const feed=result.wind[kind]?.provider;
      if (feed) links.push('<a data-solar="'+kind+'" href="'+feed.about+'" target="_blank" rel="noopener noreferrer">'+label+' · '+feed.name+'</a>');
    }
    const notes = [l.method, fallback ? t('oval_note') : l.short];
    if (storm?.estimated) notes.unshift(t('storm_note'));
    if (Object.values(result.wind).some(item=>item?.provider?.name.startsWith('NASA IMAP'))) notes.push(t('imap_note'));
    if (result.bgs) notes.unshift(t('bgs_note'));
    if (values.includes('—')) notes.push(l.missing);
    get('aurora-note').innerHTML = notes.join(' ') +
      '<div class="source-links">' + links.join(' ') + '</div>';
  }

  // The feeds are global. Reuse an in-flight request across location and
  // language switches, but let only the most recent invocation update the DOM.
  let pending, cache, revision = 0;
  async function load() {
    const info = {};
    const british=britishFeed();
    const solar=Promise.all([loadWind('speed'),loadWind('field')]);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    // Optional measurements have their own deadline. A stalled map must not
    // use up the time allotted to a backup forecast.
    async function measurement(name) {
      try {
        const response = await fetch(swpc+feeds[name], {signal:controller.signal});
        if (response.ok) info[name] = await response.json();
      } catch { /* Missing live measurements are shown as dashes. */ }
    }
    const magnetic=Promise.all([measurement('kp'),measurement('scales')]);
    const oval=measurement('oval');
    Promise.all([magnetic,oval]).finally(()=>clearTimeout(timeout));
    const geomagnetism=magnetic.then(async()=>{
      const now=Date.now();
      if (magnet && (!noaaKp(info.kp,now) || !noaaStorm(info.scales,now))) {
        info.magnetic=await magnet.backup(now);
      }
    });
    const shortTerm=oval.then(async()=>{
      info.grid=indexGrid(info.oval?.coordinates);
      if (info.grid) delete info.oval.coordinates; // Retain just the compact grid.
      if (belt && (!info.grid || ovalTime(info.oval,Date.now())===null)) {
        await first([british]);
        info.britishMap=british.shortTerm;
      }
    });
    let [prediction,[speed,field]] = await Promise.all([magneticForecast(british), solar, shortTerm, geomagnetism]);
    // The chosen forecast may have expired while the last measurement loaded.
    if (prediction.state==='fresh' && prediction.valid<Date.now()) prediction=await magneticForecast();
    return {...info,...prediction,wind:{speed,field}};
  }

  async function renderAurora() {
    const current = ++revision;
    clearTimeout(expires);
    const loc = {...LOC};
    if (cache && Date.now() <= cache.data.valid && Date.now() - cache.at < minute) {
      display(evaluate(cache.data, loc, Date.now(), window.Astronomy));
      return;
    }
    freshness.show('aurora', {state:'loading'});
    for (const id of ['aurora-summary', 'aurora-kv', 'kpbar', 'aurora-note']) document.getElementById(id).hidden = true;
    document.getElementById('aurora-status').hidden = false;
    if (typeof auroraMap!=='undefined') auroraMap.update(null);
    if (!pending) pending = load().finally(() => { pending = null; });
    const data = await pending;
    if (current !== revision) return;
    if (data.forecast) cache = {data, at: Date.now()};
    document.getElementById('aurora-note').hidden = false;
    display(evaluate(data, loc, Date.now(), window.Astronomy));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {utc, magneticLatitude, threshold, forecast24, outlook, localOval, localMap, indexGrid, evaluate, load, loadWind, bulletin, britishForecast, magneticForecast};
  } else {
    window.renderAurora = renderAurora;
  }
})();
