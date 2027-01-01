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

  function automatic(lat, lon) {
    if (!Number.isFinite(lat) || Math.abs(lat)>90 || !Number.isFinite(lon)) return 'UTC';
    if (lon < -180 || lon > 180) lon = ((lon + 180) % 360 + 360) % 360 - 180;
    // The compressed map in tz-lookup 11.8.0 assigns Tutuila and Aunu'u to
    // Samoa instead of American Samoa, a full civil day apart.
    // https://gml.noaa.gov/obop/smo/summary.html
    if (lat >= -14.45 && lat <= -14.15 && lon >= -170.9 && lon <= -170.5) return 'Pacific/Pago_Pago';
    const id = lookup?.(lat, lon);
    return supported(id) ? id : supported(aliases[id]) ? aliases[id] : 'UTC';
  }

  function read() {
    try {
      const item = JSON.parse(window.localStorage.getItem(key));
      return supported(item?.zone) ? item : null;
    } catch { return null; }
  }

  let saved = read(), point, select, label, help, output;
  const matches = (entry, lat, lon) => entry && entry.lat === lat && entry.lon === lon;
  const resolve = (lat, lon) => matches(saved, lat, lon) ? saved.zone : automatic(lat, lon);

  function store(entry) {
    saved = entry;
    try {
      if (saved) window.localStorage.setItem(key, JSON.stringify(saved));
      else window.localStorage.removeItem(key);
    } catch { /* The in-memory preference still works without local storage. */ }
  }

  function save() {
    if (!select || !point) return;
    store(select.value ? {...point, zone:select.value} : null);
  }

  function reset() {
    store(null);
    if (select) {
      select.value = '';
      translate();
    }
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
    const credit = document.createElement('a');
    credit.href = 'vendor/tz-lookup-LICENSE.txt';
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    credit.textContent = '© OpenStreetMap · ODbL';
    const note = document.createElement('div');
    note.append(help, ' ', credit);
    root.replaceChildren(label, select, output, note);
    select.onchange = translate;
  }

  function translate() {
    if (!select || !point) return;
    label.textContent = t('zone_label');
    help.textContent = t('zone_help');
    const auto = automatic(point.lat, point.lon);
    select.options[0].text = t('zone_auto') + ' · ' + city(auto);
    const zone = select.value || auto;
    // This offset is a preview only. The calendar formats each event
    // with the zone identifier so future and historical DST rules still apply.
    const fmt = new Intl.DateTimeFormat('en', {timeZone:zone,timeZoneName:'shortOffset'});
    const instant = typeof skyExplorer === 'undefined' ? new Date() : skyExplorer.instant();
    const offset = fmt.formatToParts(instant).find(p=>p.type==='timeZoneName')?.value;
    output.textContent = offset ? zone+' · '+offset.replace('GMT','UTC') : zone;
  }

  function preview(lat, lon) {
    if (!select) init();
    if (!matches(point, lat, lon)) {
      point = {lat,lon};
      select.value = matches(saved, lat, lon) ? saved.zone : '';
    }
    translate();
  }

  function open(lat, lon) {
    point = null; // Discard any changes from a cancelled dialog.
    preview(lat, lon);
  }

  return {resolve, open, preview, translate, save, reset};
})();

if (typeof module !== 'undefined' && module.exports) module.exports = zonePicker;
