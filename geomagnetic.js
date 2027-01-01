// Planetary Kp from observatories, independent of SWPC. A timestamp is the
// start of a three-hour UTC interval, not the instant of the last reading.
const geomagnetic=(()=>{
  'use strict';
  const {first}=typeof module!=='undefined' && module.exports ? require('./forecast.js') : forecastFeeds;
  const minute=60000, block=180*minute;
  const start=now=>Math.floor(now/block)*block;
  const iso=ms=>new Date(ms).toISOString().slice(0,19)+'Z';
  const invalid={state:'invalid'};
  const bgs='https://swe.bgs.ac.uk/bgs/indices.shtml?index=kpindex&info=product';
  const gfz='https://doi.org/10.5880/Kp.0001';

  // Decimal feeds round thirds to one, two or three places. BGS also uses
  // 0o, 0+, 1-, ..., 9-, 9o. Neither 0- nor 9+ exists.
  function value(kp) {
    if (!Number.isFinite(kp) || kp<0 || kp>9) return null;
    const third=Math.round(3*kp)/3;
    return Math.abs(kp-third)<1e-8 || [1,2,3].some(n=>kp===Number(third.toFixed(n))) ? kp : null;
  }
  function symbol(code) {
    if (typeof code!=='string' || !/^\d[-o+]$/.test(code)) return null;
    return value(+code[0]+('-o+'.indexOf(code[1])-1)/3);
  }

  // https://geomag.bgs.ac.uk/education/activitylevels.html
  // The G1 boundary is 5- and 9- still belongs to G4.
  function level(kp) {
    if (value(kp)===null) return null;
    const thirds=Math.round(kp*3);
    return thirds===27 ? 5 : thirds>=23 ? 4 : thirds>=20 ? 3 : thirds>=17 ? 2 : thirds>=14 ? 1 : 0;
  }

  function utc(stamp) {
    if (typeof stamp!=='string') return NaN;
    const normalized=stamp.replace(/\.0+Z$/,'Z');
    const time=Date.parse(normalized);
    return Number.isFinite(time) && iso(time)===normalized ? time : NaN;
  }

  // Exactly one value per interval. A previous interval is useful context
  // while a nowcast is pending, but never a basis for a current storm level.
  function latest(rows,now,read,minMinutes,updated=now) {
    if (!Array.isArray(rows) || !Number.isFinite(updated) || updated>now || now-updated>=30*minute) return invalid;
    const from=start(now), seen=new Set();
    let best;
    for (const row of rows) {
      const sample=read(row);
      if (!sample || (sample.time!==from && sample.time!==from-block)) continue;
      const {time,kp}=sample;
      if (seen.has(time)) return invalid;
      seen.add(time);
      const current=time===from;
      if (value(kp)===null || (current && updated<from+minMinutes*minute) ||
          (best && time<best.time)) continue;
      best={state:'fresh',time,value:kp,current,preliminary:true,
        valid:Math.min(from+block,now+10*minute,updated+30*minute)};
    }
    return best || invalid;
  }

  function british(data,now) {
    if (data?.['global index']!=='3-hourly-Kp' || data['data derivation stage']!=='ESA-best-available') return invalid;
    return latest(data.data,now,row=>{
      const time=utc(row?.datetime);
      const stage=time===start(now) ? 'BGS-nowcast' : 'BGS-estimate';
      if (row?.['index-derivation-stage']!==stage) return null;
      return {time,kp:symbol(row['3-hourly-Kp'])};
    },18);
  }

  function activity(data,now,modified) {
    if (data?.type!=='FieldCollection' || !Number.isFinite(modified)) return invalid;
    return latest(data.fields,now,row=>{
      const {year,doy,int,af,kp}=row || {};
      // The global activity series uses A for actual, F for forecast.
      if (af!=='A' || !Number.isInteger(year) || !Number.isInteger(doy) || doy<1 || doy>366 ||
          !Number.isInteger(int) || int<1 || int>8) return null;
      const time=Date.UTC(year,0,doy,(int-1)*3);
      return new Date(time).getUTCFullYear()===year ? {time,kp} : null;
    },18,modified);
  }

  // Two distributors of GFZ Potsdam's nowcast. KNMI labels the timestamp
  // "begin". ISWA supplies explicit bounds as well as the timestamp.
  function potsdam(data,now,iswa) {
    const columns=iswa ? ['Time','Kp_observed','StartTime','EndTime'] : ['time','Kp'];
    const p=data?.parameters;
    if (data?.HAPI!==(iswa?'2.0':'3.1') || data.status?.code!==1200 ||
        !Array.isArray(p) || p.length!==columns.length ||
        columns.some((name,i)=>p[i]?.name!==name || (i!==1 && p[i].units!=='UTC'))) return invalid;
    return latest(data.data,now,row=>{
      if (!Array.isArray(row) || row.length!==p.length || String(row[1])===p[1].fill) return null;
      const time=utc(row[0]);
      if (iswa && (utc(row[2])!==time || utc(row[3])!==time+block)) return null;
      return {time,kp:row[1]};
    },30);
  }

  function feeds(now) {
    const from=iso(start(now)-block), to=iso(now);
    const range='&time.min='+from+'&time.max='+to+'&format=json';
    return [
      {name:'British Geological Survey · G.137b',about:bgs,
        url:'https://gifswebapi.bgs.ac.uk/bgs/global-geomagnetic-indices/3-hourly-Kp/data-derivation-stages/ESA-best-available/?starttime='+from+'&endtime='+to,
        parse:british},
      {name:'British Geological Survey',about:'https://geomag.bgs.ac.uk/data_service/space_weather/Global_activity_now.html',
        url:'https://geomag.bgs.ac.uk/data_service/space_weather/current/3hrap.json',parse:activity},
      {name:'GFZ Potsdam · NASA ISWA',about:gfz,
        url:'https://iswa.ccmc.gsfc.nasa.gov/hapi/data?id=GFZ_Indices_P3H&parameters=Kp_observed,StartTime,EndTime'+range,
        parse:(data,at)=>potsdam(data,at,true)},
      {name:'GFZ Potsdam · KNMI',about:gfz,
        url:'https://hapi.spaceweather.knmi.nl/hapi/data?id=kp_index'+range,
        parse:(data,at)=>potsdam(data,at,false)}
    ];
  }

  async function backup(now) {
    let closed=null;
    for (const feed of feeds(now)) {
      const sample=await first([feed]);
      if (sample.state!=='fresh') continue;
      if (sample.current) return sample;
      closed??=sample;
      // No source has a current estimate in the first 18 minutes.
      if (now-start(now)<18*minute) break;
    }
    return closed;
  }
  return {value,level,backup,feeds};
})();
if (typeof module!=='undefined' && module.exports) module.exports=geomagnetic;
