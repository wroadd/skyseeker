// Two delivery paths for the same NASA IMAP L1 measurements. ISWA's proton
// speed is the quick-look estimate from SWAPI (doi:10.1007/s11214-025-01244-9).
const solarWind=(()=>{
  'use strict';
  const maxAge=30*60000;
  const invalid={state:'invalid'};
  const iso=ms=>new Date(ms).toISOString().slice(0,19);

  function latest(rows,now,speed,read) {
    if (!Array.isArray(rows) || !Number.isSafeInteger(now)) return invalid;
    let time=0, value;
    for (const row of rows) {
      const sample=read(row);
      if (!sample || typeof sample.utc!=='string' || sample.utc.length!==20 ||
          !Number.isFinite(sample.value) ||
          (speed ? sample.value<=0 || sample.value>5000 : Math.abs(sample.value)>1000)) continue;
      const at=Date.parse(sample.utc);
      // Round-trip to exclude implicit device time zones and impossible dates.
      if (!Number.isFinite(at) || at<=time || at>now || iso(at)+'Z'!==sample.utc) continue;
      time=at;
      value=sample.value;
    }
    if (!time) return invalid;
    const valid=time+maxAge;
    return valid<=now ? {state:'expired',valid} : {state:'fresh',valid,time,value};
  }

  function backups(kind,now) {
    if ((kind!=='speed' && kind!=='field') || !Number.isSafeInteger(now)) return [];
    const speed=kind==='speed';
    const instrument=speed?'swapi':'mag', parameter=speed?'sw_proton_speed':'bz_gsm';
    const start=iso(now-maxAge), end=iso(now);
    const about='https://science.nasa.gov/mission/imap/';
    return [{
      name:'NASA IMAP · ISWA',about,
      url:'https://iswa.ccmc.gsfc.nasa.gov/hapi/data?id=imap_'+instrument+
        '&parameters='+parameter+'&time.min='+start+'Z&time.max='+end+'Z&format=json',
      parse(body,checked) {
        const p=body?.parameters;
        if (body?.HAPI!=='2.0' || body.status?.code!==1200 || !Array.isArray(p) || p.length!==2 ||
            p[0]?.name!=='Time' || p[0].units!=='UTC' || p[1]?.name!==parameter ||
            p[1].units!==(speed?'km/s':'nT')) return invalid;
        // HAPI stopDate is catalogue metadata and can lag the actual series.
        return latest(body.data,checked,speed,row=>{
          if (!Array.isArray(row) || row.length!==2 || String(row[1])===p[1].fill) return null;
          return {utc:row[0],value:row[1]};
        });
      }
    },{
      name:'NASA IMAP · I-ALiRT',about,
      url:'https://ialirt.imap-mission.com/space-weather?instrument='+instrument+
        '&time_utc_start='+start+'&time_utc_end='+end,
      parse(body,checked) {
        const meta=body?.meta;
        if (meta?.type!=='science' || meta.instrument!==instrument ||
            !Array.isArray(body.data) || meta.count!==body.data.length) return invalid;
        return latest(body.data,checked,speed,row=>{
          if (row?.instrument!==instrument || typeof row.time_utc!=='string') return null;
          const vector=row.mag_B_GSM;
          if (!speed && (!Array.isArray(vector) || vector.length!==3)) return null;
          // The direct API omits Z. GSE and RTN vectors are different frames.
          return {utc:row.time_utc+'Z',value:speed?row.swapi_pseudo_proton_speed:vector[2]};
        });
      }
    }];
  }
  return {backups};
})();
if (typeof module!=='undefined' && module.exports) module.exports=solarWind;
