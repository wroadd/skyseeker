// One persistent record for both the location and its manual time zone.
// 'zone' is only the service's hint. An explicit null manualZone means automatic.
const locationStore=(()=>{
  'use strict';
  const key='holdnaptar.loc.v1', legacyKey='holdnaptar.zone.v1';
  let snapshot;
  function legacyZone(place) {
    try {
      const old=JSON.parse(localStorage.getItem(legacyKey));
      return old && old.lat===place.lat && old.lon===place.lon ? old.zone : null;
    } catch { return null; }
  }

  function read() {
    try {
      snapshot=localStorage.getItem(key);
      const o=JSON.parse(snapshot);
      if(!placeSources.validPoint(o?.lat,o?.lon)) return null;
      const wasDevice=o.elevSource==='device';
      const override=Object.hasOwn(o,'manualZone') ? o.manualZone : legacyZone(o);
      return {
        lat:o.lat, lon:o.lon, elev:wasDevice ? null : placeSources.height(o.elev),
        deviceAltitude:placeSources.height(wasDevice ? o.elev : o.deviceAltitude),
        name:typeof o.name==='string' ? o.name.trim() : '',
        country_code:o.country_code||null, provider:o.provider, elevSource:wasDevice ? null : o.elevSource,
        approximate:o.approximate===true, zone:zonePicker.validHint(o.zone),
        manualZone:zonePicker.validHint(override), source:'saved'
      };
    } catch { return null; }
  }

  // Cleanup is optional. A new record, even one in automatic mode, always
  // takes precedence over a stale legacy key. Never delete it before commit.
  function forgetLegacy() {
    try { localStorage.removeItem(legacyKey); } catch { /* ignored by read() */ }
  }

  function save(place,{background=false}={}) {
    try {
      // A late background response must not restore a choice another tab
      // has since cleared or replaced. Explicit user saves remain authoritative.
      if(background && localStorage.getItem(key)!==snapshot) return false;
      const {lat,lon,elev,name,country_code,provider,elevSource,deviceAltitude,approximate,zone,manualZone}=place;
      if(!placeSources.validPoint(lat,lon)) return false;
      const next=JSON.stringify({lat,lon,elev,name,country_code,provider,elevSource,
        deviceAltitude,approximate,zone,manualZone:zonePicker.validHint(manualZone)});
      localStorage.setItem(key,next);
      snapshot=next;
    } catch { return false; }
    forgetLegacy();
    return true;
  }

  function clear() {
    try { localStorage.removeItem(key); snapshot=null; } catch { return false; }
    forgetLegacy();
    return true;
  }
  return {read,save,clear};
})();
