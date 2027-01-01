/* Live space weather. This panel always starts at the current UTC instant,
   independently of the date being explored in the lunar calendar. */
(() => {
  'use strict';
  const minute = 60000, hour = 60 * minute, block = 3 * hour;
  const feeds = {
    kp: 'products/noaa-planetary-k-index.json',
    forecast: 'products/noaa-planetary-k-index-forecast.json',
    oval: 'json/ovation_aurora_latest.json',
    speed: 'products/summary/solar-wind-speed.json',
    field: 'products/summary/solar-wind-mag-field.json',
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

  function forecastInfo(rows, now, modified) {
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
    const hasStamp = Number.isFinite(modified);
    if (!values.size || (hasStamp ? modified > now + 5 * minute : !Number.isFinite(lastObserved))) return invalid;
    const limit = hasStamp ? modified + hour : lastObserved + 7 * hour;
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

  // Read only the nearest one-degree grid cell. Never treat missing data as 0.
  // https://www.swpc.noaa.gov/products/aurora-30-minute-forecast
  function localOval(data, loc, now) {
    const observation = utc(data?.['Observation Time']);
    const time = utc(data?.['Forecast Time']);
    if (!fresh(observation, now, 30 * minute) || time < observation ||
        !(time >= now - 10 * minute && time <= now + 90 * minute) ||
        !Array.isArray(data.coordinates)) return null;
    const longitude = lon => (Math.round(lon) + 360) % 360;
    const x = longitude(loc.lon), y = Math.round(loc.lat);
    const point = data.coordinates.find(row => Array.isArray(row) &&
      Number.isInteger(row[0]) && longitude(row[0]) === x && row[1] === y);
    const value = numeric(point?.[2], 0, 100);
    return value == null ? null : {time, value};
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

  function evaluate(data, loc, now, A) {
    const lat = magneticLatitude(loc), need = threshold(lat);
    const {slots,state,valid} = data.forecast === undefined && !Number.isFinite(data.checked)
      ? {state:'missing'} : forecastInfo(data.forecast, now, data.modified);
    const observed = latest(data.kp, now, 6 * hour + 15 * minute);
    const kp = numeric(observed?.row.Kp ?? observed?.row.kp, 0, 9);
    const scale = data.scales?.[0];
    const g = fresh(utc(scale?.DateStamp + 'T' + scale?.TimeStamp), now, hour)
      ? numeric(scale.G?.Scale, 0, 5) : null;
    return {
      lat, need, kp, kpTime: observed?.time, health:{state,valid,checked:data.checked},
      peak: slots ? Math.max(...slots.map(slot => slot.kp)) : null,
      summary: outlook(slots, need, sunTest(A, loc)),
      oval: localOval(data.oval, loc, now),
      speed: numeric(latest(data.speed, now, 30 * minute)?.row.proton_speed, 0, 10000),
      bz: numeric(latest(data.field, now, 30 * minute)?.row.bz_gsm, -1000, 1000),
      g: Number.isInteger(g) ? g : null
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

  function display(result) {
    freshness.show('aurora', result.health, () => { cache = null; renderAurora(); });
    const get = id => document.getElementById(id);
    const l = typeof localized==='function' ? localized('aurora',words) : words[LANG] || words.en;
    const {lat, need, kp, kpTime, peak, oval, speed, bz, g} = result;
    const number = n => n.toLocaleString(localeTag(), {maximumFractionDigits: 2});
    const day = date => date.toLocaleDateString('sv-SE',{timeZone:TZ});
    const stamp = time => {
      const date=new Date(time);
      const prefix=day(date)===day(new Date())?'':date.toLocaleDateString(localeTag(),{timeZone:TZ,month:'short',day:'numeric'})+' ';
      return prefix+date.toLocaleTimeString(localeTag(), {timeZone:TZ, hour:'2-digit', minute:'2-digit'});
    };
    const kpText = n => n === null ? '—' : 'Kp ' + number(n);
    get('aurora-status').hidden = true;
    const summary = get('aurora-summary');
    summary.textContent = l[result.summary];
    summary.hidden = false;
    const values = [
      kp === null ? '—' : kpText(kp) + ' · ' + stamp(kpTime),
      kpText(peak),
      need === null ? l.rare : '≈ ' + kpText(need),
      number(Math.round(lat * 10) / 10) + '°',
      oval ? number(oval.value) + ' / 100 · ' + stamp(oval.time) : '—',
      g === null ? '—' : g ? 'G' + g : l.quiet + ' (G0)',
      speed === null ? '—' : number(speed) + ' km/s',
      bz === null ? '—' : number(bz) + ' nT' + (bz ? ' · ' + (bz < 0 ? l.south : l.north) : '')
    ];
    const keys = ['kp', 'kp', 'kp', 'geomag', 'ovation', 'gskala', 'napszel', 'bz'];
    const kv = get('aurora-kv');
    kv.innerHTML = values.map((value, i) => cell(l.labels[i], value, i === 1 ? 'em' : '', keys[i])).join('');
    kv.hidden = false;
    const bar = get('kpbar');
    bar.hidden = kp === null;
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = kp === null ? '' : Array.from({length: 10}, (_, i) => {
      const cls = i > kp ? '' : i >= 7 ? 'severe' : i >= 5 ? 'storm' : 'on';
      return '<i class="' + cls + '" title="Kp ' + i + '"></i>';
    }).join('');
    const links = sources.map((url, i) =>
      '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + l.sources[i] + ' · NOAA</a>');
    const notes = [l.method, l.short];
    if (values.includes('—')) notes.push(l.missing);
    get('aurora-note').innerHTML = notes.join(' ') +
      '<div class="source-links">' + links.join(' ') + '</div>';
  }

  // The six feeds are global. Reuse an in-flight request across location and
  // language switches, but let only the most recent invocation update the DOM.
  let pending, cache, revision = 0;
  async function load() {
    const data = {};
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      await Promise.all(Object.entries(feeds).map(async ([name, path]) => {
        try {
          const response = await fetch('https://services.swpc.noaa.gov/' + path, {signal: controller.signal});
          if (!response.ok) return;
          if (name === 'forecast') {
            data.checked = Date.now();
            data.modified = Date.parse(response.headers?.get?.('Last-Modified'));
          }
          data[name] = await response.json();
        } catch { /* Each unavailable feed has its own fallback. */ }
      }));
    } finally { clearTimeout(timeout); }
    return data;
  }

  async function renderAurora() {
    const current = ++revision;
    const loc = {...LOC};
    if (cache && Date.now() - cache.at < minute) {
      display(evaluate(cache.data, loc, Date.now(), window.Astronomy));
      return;
    }
    freshness.show('aurora', {state:'loading'});
    for (const id of ['aurora-summary', 'aurora-kv', 'kpbar', 'aurora-note']) document.getElementById(id).hidden = true;
    document.getElementById('aurora-status').hidden = false;
    if (!pending) pending = load().finally(() => { pending = null; });
    const data = await pending;
    if (current !== revision) return;
    if (data.forecast) cache = {data, at: Date.now()};
    document.getElementById('aurora-note').hidden = false;
    display(evaluate(data, loc, Date.now(), window.Astronomy));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {utc, magneticLatitude, threshold, forecast24, outlook, localOval, evaluate, load};
  } else {
    window.renderAurora = renderAurora;
  }
})();
