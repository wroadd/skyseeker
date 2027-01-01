/* Location-based IANA time zone, independent of both UI language and device.
   Changes in the picker are a draft until the location is saved. */
const zonePicker = (() => {
  'use strict';
  const key = 'holdnaptar.zone.v1';
  const lookup = typeof module !== 'undefined' && module.exports
    ? require('./vendor/tz-lookup.js') : window.tzlookup;

  // Older ICU builds may list an alias, or support only the earlier spelling.
  const aliases = {
    'Asia/Kathmandu':'Asia/Katmandu', 'Asia/Kolkata':'Asia/Calcutta',
    'Asia/Yangon':'Asia/Rangoon', 'Asia/Ho_Chi_Minh':'Asia/Saigon',
    'America/Nuuk':'America/Godthab', 'Europe/Kyiv':'Europe/Kiev',
    'Pacific/Kanton':'Pacific/Enderbury', 'Pacific/Chuuk':'Pacific/Truk',
    'Pacific/Pohnpei':'Pacific/Ponape', 'Africa/Asmara':'Africa/Asmera',
    'Atlantic/Faroe':'Atlantic/Faeroe'
  };

  function supported(zone) {
    if (typeof zone !== 'string' || (zone !== 'UTC' && !zone.includes('/'))) return false;
    try {
      new Intl.DateTimeFormat('en', {timeZone:zone});
      return true;
    } catch { return false; }
  }

  function mapped(lat, lon) {
    if (!Number.isFinite(lat) || Math.abs(lat)>90 || !Number.isFinite(lon)) return 'UTC';
    if (lon < -180 || lon > 180) lon = ((lon + 180) % 360 + 360) % 360 - 180;
    // The compressed map in tz-lookup 11.8.0 assigns Tutuila and Aunu'u to
    // Samoa instead of American Samoa, a full civil day apart.
    // https://gml.noaa.gov/obop/smo/summary.html
    if (lat >= -14.45 && lat <= -14.15 && lon >= -170.9 && lon <= -170.5) return 'Pacific/Pago_Pago';
    let id;
    try { id=lookup?.(lat,lon); } catch { return null; }
    return supported(id) ? id : supported(aliases[id]) ? aliases[id] : null;
  }

  // Distinguish an unanswered lookup from an intentional choice of UTC.
  const validHint=id=>supported(id) ? id : supported(aliases[id]) ? aliases[id] : null;
  const automatic=(lat,lon,hint)=>mapped(lat,lon) || validHint(hint) || 'UTC';

  // Convert a calendar day in a specific time zone without assuming the
  // browser's zone or a fixed UTC offset (including the day of a DST change).
  function atHour(ymd, hour, zone) {
    const nominal = Date.parse(ymd + 'T00:00:00Z') + hour * 3600000;
    let utc = nominal;
    const fmt = new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',
      hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
    let previous;
    for (let i=0; i<4; i++) {
      const parts=Object.fromEntries(fmt.formatToParts(utc).map(p=>[p.type,+p.value]));
      const wall=Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute,parts.second);
      if (nominal === wall) break;
      const next = utc + nominal - wall;
      // The requested time can fall in a spring-forward gap. Choose the
      // later of the two instants instead of oscillating across the gap.
      if(next===previous) return new Date(Math.max(next,utc));
      previous=utc;
      utc=next;
    }
    return new Date(utc);
  }

  function read() {
    try {
      const item = JSON.parse(window.localStorage.getItem(key));
      return supported(item?.zone) ? item : null;
    } catch { return null; }
  }

  let saved = read(), point, select, label, help, output, credit;
  const matches = (entry, lat, lon) => entry && entry.lat === lat && entry.lon === lon;
  const resolve = (lat, lon, hint) => matches(saved, lat, lon) ? saved.zone : automatic(lat, lon, hint);
  const unknown = (lat, lon, hint) => !matches(saved,lat,lon) && !mapped(lat,lon) && !validHint(hint);

  function store(entry) {
    saved = entry;
    try {
      if (saved) window.localStorage.setItem(key, JSON.stringify(saved));
      else window.localStorage.removeItem(key);
      return true;
    } catch { return false; } // The in-memory preference still works.
  }

  function save() {
    if (!select || !point) return false;
    return store(select.value ? {...point, zone:select.value} : null);
  }

  function reset() {
    const persisted=store(null);
    if (select) {
      select.value = '';
      translate();
    }
    return persisted;
  }

  function city(zone) {
    return zone.split('/').pop().replaceAll('_', ' ');
  }

  // Native keyboard type-ahead works on city names rather than on continents.
  function options() {
    const ids = new Set(Intl.supportedValuesOf?.('timeZone') || [
      'Europe/Budapest','Europe/London','Europe/Berlin','Europe/Paris','Europe/Helsinki',
      'America/New_York','America/Chicago','America/Denver','America/Los_Angeles',
      'America/Sao_Paulo','Pacific/Honolulu','Pacific/Auckland','Pacific/Apia',
      'Pacific/Pago_Pago','Asia/Tokyo','Asia/Kathmandu','Asia/Kolkata','Asia/Shanghai',
      'Australia/Sydney','Australia/Adelaide','Africa/Cairo','Africa/Johannesburg'
    ]);
    for (const [current, old] of Object.entries(aliases)) {
      if (ids.has(old) && supported(current)) {
        ids.delete(old);
        ids.add(current);
      }
    }
    ids.delete('UTC');
    if (saved && saved.zone !== 'UTC') ids.add(saved.zone);
    return [...ids].sort((a,b) => city(a).localeCompare(city(b), 'en'));
  }

  function init() {
    const root = document.getElementById('zone-control');
    label = document.createElement('label');
    label.htmlFor = 'zone-select';
    select = document.createElement('select');
    select.id = 'zone-select';
    select.setAttribute('aria-describedby', 'zone-help');
    select.append(new Option('', ''), new Option('UTC', 'UTC'));
    for (const id of options()) {
      select.append(new Option(city(id)+' · '+id.slice(0,id.lastIndexOf('/')).replaceAll('_', ' '), id));
    }
    output = document.createElement('output');
    output.setAttribute('for', select.id);
    output.dir = 'ltr';
    help = document.createElement('small');
    help.id = 'zone-help';
    help.setAttribute('role','status');
    credit = document.createElement('a');
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    const note = document.createElement('div');
    note.append(help, ' ', credit);
    root.replaceChildren(label, select, output, note);
    select.onchange = translate;
  }

  function translate() {
    if (!select || !point) return;
    label.textContent = t('zone_label');
    const auto = automatic(point.lat, point.lon, point.hint);
    const map=mapped(point.lat,point.lon);
    const missing=!map && !validHint(point.hint);
    help.textContent = t(missing && !select.value ? 'zone_unknown' : 'zone_help');
    help.classList.toggle('loc-warning',missing && !select.value);
    credit.hidden=missing || !!select.value;
    credit.href=map ? 'vendor/tz-lookup-LICENSE.txt' : 'https://www.geonames.org/';
    credit.textContent=map ? '© OpenStreetMap · ODbL' : 'GeoNames · CC BY 4.0';
    select.options[0].text = t('zone_auto') + ' · ' + city(auto);
    const zone = select.value || auto;
    // This offset is a preview only. The calendar formats each event
    // with the zone identifier so future and historical DST rules still apply.
    const fmt = new Intl.DateTimeFormat('en', {timeZone:zone,timeZoneName:'shortOffset'});
    const instant = typeof skyExplorer === 'undefined' ? new Date() : skyExplorer.instant();
    const offset = fmt.formatToParts(instant).find(p=>p.type==='timeZoneName')?.value;
    output.textContent = offset ? zone+' · '+offset.replace('GMT','UTC') : zone;
  }

  function preview(lat, lon, hint) {
    if (!select) init();
    if (!matches(point, lat, lon)) {
      point = {lat,lon};
      select.value = matches(saved, lat, lon) ? saved.zone : '';
    }
    point.hint=hint;
    translate();
  }

  function open(lat, lon, hint) {
    point = null; // Discard any changes from a cancelled dialog.
    preview(lat, lon, hint);
  }

  return {automatic, mapped, validHint, unknown, atHour, resolve, open, preview, translate, save, reset};
})();

if (typeof module !== 'undefined' && module.exports) module.exports = zonePicker;
