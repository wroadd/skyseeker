/* Visible segments of passes, in the next 24 elapsed hours and ten days.
   Orbit data and calculations use UTC. Only the displayed dates use TZ. */
(() => {
  'use strict';
  const day=86400000;
  const feeds=[
    ['CelesTrak','https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE'],
    ['tle.ivanstanojevic.me','https://tle.ivanstanojevic.me/api/tle/25544']
  ];
  const byId=id=>document.getElementById('iss-'+id);
  const words={
    hu:{
      one:'A következő 24 órában egy áthaladásnál láthatod innen az űrállomást, ha tiszta az ég.',
      many:n=>'A következő 24 órában '+n+' áthaladásnál is láthatod innen az űrállomást, ha tiszta az ég.',
      none:'A következő 24 órában innen várhatóan nem láthatod az űrállomást.',
      unknown:'Friss pályaadatok nélkül nem tudjuk megmondani, hogy a következő 24 órában láthatod-e az űrállomást.',
      hint:'Keress egy gyorsan mozgó, egyenletes fényű pontot. Időzóna · {zone}',
      same:dir=>dir+' felé', up:'emelkedik', down:'ereszkedik', arc:'előbb emelkedik, majd ereszkedik',
      reason:'Akkor láthatod, ha nálad már elég sötét van, de az űrállomást még éri napfény, és elég magasan jár.',
      details:'A következő tíz nap áthaladásai és a számítás módja',
      peak:'Legmagasabb pont',ongoing:'Most halad át', cloud:'Felhőzet', blocked:'A felhők eltakarhatják.',
      noCloud:'Nincs felhőzeti előrejelzés.', nasa:'Megfigyelési útmutató',orbit:'Pályaadatok', model:'Pályaszámítás'
    },
    en:{
      one:'You may see the space station on one pass here in the next 24 hours if skies are clear.',
      many:n=>'You may see the space station on '+n+' passes here in the next 24 hours if skies are clear.',
      none:'You are unlikely to see the space station from here in the next 24 hours.',
      unknown:'Recent orbit data is unavailable. We cannot tell if you will see the station in the next 24 hours.',
      hint:'Look for a fast-moving point of steady light. Time zone · {zone}',
      same:dir=>'Look '+dir, up:'rising', down:'descending', arc:'rising then descending',
      reason:'Look for a pass high above the horizon when your sky is dark but the station is still in sunlight.',
      details:'Passes over the next ten days and how we calculate them',
      peak:'Highest point',ongoing:'Passing now',cloud:'Cloud cover',blocked:'Clouds may block the view.',
      noCloud:'Cloud forecast unavailable.',nasa:'Viewing guide',orbit:'Orbit data',model:'Orbit calculation'
    },
    de:{
      one:'Bei klarem Himmel kannst du die Raumstation hier in den nächsten 24 Stunden bei einem Überflug sehen.',
      many:n=>'Bei klarem Himmel kannst du die Raumstation hier in den nächsten 24 Stunden bei '+n+' Überflügen sehen.',
      none:'In den nächsten 24 Stunden ist die Raumstation von hier aus voraussichtlich nicht zu sehen.',
      unknown:'Ohne aktuelle Bahndaten lässt sich nicht sagen, ob die Raumstation in den nächsten 24 Stunden sichtbar ist.',
      hint:'Suche nach einem schnell wandernden, gleichmäßig leuchtenden Punkt. Zeitzone · {zone}',
      same:dir=>'Nach '+dir, up:'steigend', down:'sinkend', arc:'erst steigend, dann sinkend',
      reason:'Du kannst die Station sehen, wenn der Himmel dunkel ist, die Station noch Sonnenlicht bekommt und hoch genug steht.',
      details:'Überflüge der nächsten zehn Tage und Berechnung',
      peak:'Höchster Punkt',ongoing:'Überflug läuft',cloud:'Bewölkung',blocked:'Wolken können die Sicht verdecken.',
      noCloud:'Keine Bewölkungsvorhersage.',nasa:'Beobachtungstipps',orbit:'Bahndaten',model:'Bahnberechnung'
    }
  };

  function usable(epoch,now) {
    // Conservative application limits, not a promise of positional accuracy.
    return epoch >= now-3*day && epoch <= now+day/4;
  }
  function validLine(line){
    if(typeof line!=='string' || line.length!==69) return false;
    // The final digit checks the 68 preceding columns. Each minus counts as 1.
    let sum=0;
    for(const c of line.slice(0,68)) sum+=c==='-'?1:Number(c)||0;
    return String(sum%10)===line[68];
  }
  async function loadOrbit(){
    let failure={state:'missing'};
    for(const [source,url] of feeds){
      try{
        const res=await fetch(url,{signal:AbortSignal.timeout(8000)});
        if(!res.ok) continue;
        if(failure.state==='missing') failure={state:'invalid'};
        let line1,line2;
        if(source==='CelesTrak'){
          [line1,line2]=(await res.text()).trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(-2);
        } else {
          ({line1,line2}=await res.json());
        }
        if(!/^1 25544[A-Z] /.test(line1) || !/^2 25544 /.test(line2) || !validLine(line1) || !validLine(line2)) continue;
        const sat=satellite.twoline2satrec(line1,line2);
        const epoch=new Date((sat.jdsatepoch-2440587.5)*day);
        if(sat.error || !(sat.no>0 && sat.ecco>=0 && sat.ecco<1)) continue;
        const checked=Date.now();
        if(!usable(epoch,checked)){
          if(+epoch<checked-3*day && (!failure.epoch || +epoch>failure.epoch))
            failure={state:'expired',checked,epoch:+epoch,valid:+epoch+3*day};
          continue;
        }
        const position=satellite.propagate(sat,new Date())?.position;
        if (!Number.isFinite(position?.x)) continue;
        return {source,epoch,sat};
      }catch{ /* Try the second provider when the first is not usable. */ }
    }
    throw Object.assign(new Error('No current station orbit'),{health:failure});
  }
  let pending,cached;
  async function orbit(){
    if (cached && Date.now()-cached.loaded<30*60000 && usable(cached.epoch,Date.now())) return cached;
    if (!pending) pending=loadOrbit().then(o=>cached={...o,loaded:Date.now()}).finally(()=>pending=null);
    return pending;
  }

  function sunlit(position,date){
    // Approximate TEME with the true equator of date, rather than comparing an
    // orbit of date directly with the J2000 Sun. Cylindrical Earth shadow.
    const v=Astronomy.GeoVector('Sun',date,true);
    const sun=Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(date),v);
    const dot=position.x*sun.x+position.y*sun.y+position.z*sun.z;
    if (dot>=0) return true;
    const distance=Math.hypot(position.y*sun.z-position.z*sun.y,
      position.z*sun.x-position.x*sun.z,position.x*sun.y-position.y*sun.x)/Math.hypot(sun.x,sun.y,sun.z);
    return distance>6371;
  }
  function look(sat,site,date){
    const pv=satellite.propagate(sat,date);
    if(!Number.isFinite(pv?.position?.x)) throw new Error('Propagation failed');
    const gmst=satellite.gstime(date);
    const angles=satellite.ecfToLookAngles(site,satellite.eciToEcf(pv.position,gmst));
    if(!Number.isFinite(angles.elevation)) throw new Error('Invalid elevation');
    return {el:satellite.radiansToDegrees(angles.elevation),az:(satellite.radiansToDegrees(angles.azimuth)+360)%360,
      pos:pv.position,velocity:pv.velocity,gmst};
  }
  function passes(sat,site,obs,now){
    const result=[];
    let pass;
    // Include a segment already under way at page load. Sample at 5 s around
    // each pass and step over 20 s at a time when still below the horizon.
    for(let ms=Math.floor(now/5000)*5000-10*60000; ms<=now+10*day; ){
      const date=new Date(ms);
      const s=look(sat,site,date);
      ms+=s.el<0 ? 20000 : 5000;
      let visible=false;
      if(s.el>=10 && sunlit(s.pos,date)){
        const eq=Astronomy.Equator('Sun',date,obs,true,true);
        visible=Astronomy.Horizon(date,obs,eq.ra,eq.dec,'normal').altitude < -6;
      }
      if(visible){
        if(!pass) pass={start:date,startAz:s.az,maxEl:-Infinity};
        if(s.el>pass.maxEl) Object.assign(pass,{maxEl:s.el,maxAz:s.az,maxTime:date});
        pass.end=date;
        pass.endAz=s.az;
      }else if(pass){
        if(pass.end>=now && pass.end-pass.start>=15000) result.push(pass);
        pass=null;
      }
    }
    if(pass && pass.end-pass.start>=15000) result.push(pass);
    return result;
  }

  function telemetry(sat,site){
    const s=look(sat,site,new Date());
    const geo=satellite.eciToGeodetic(s.pos,s.gmst);
    const speed=Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)*3600;
    const chip=(label,value)=>'<div class="chip">'+label+' <b>'+value+'</b></div>';
    byId('live').innerHTML=chip(t('iss_now'),satellite.degreesLat(geo.latitude).toFixed(1)+'°, '+satellite.degreesLong(geo.longitude).toFixed(1)+'°')+
      chip(t('iss_alt'),geo.height.toFixed(0)+' km')+chip(t('iss_spd'),Math.round(speed).toLocaleString(localeTag())+' km/h')+
      (s.el>0 ? chip(t('iss_overhead'),s.el.toFixed(0)+'° / '+observing.bearing(s.az)) : chip(t('iss_below_now'),''));
  }
  function dateLabel(d){
    return d.toLocaleDateString(localeTag(),{timeZone:TZ,month:'long',day:'numeric',weekday:'long'});
  }
  function passTime(p,time){
    return (skyExplorer.localDay(p.start)===skyExplorer.localDay(time)?'':dateLabel(time)+' ')+fmtTs(time);
  }
  function cloudText(weather,time,l){
    const match=weather.find(row=>row.at<=time && time-row.at<3600000);
    if(!match) return l.noCloud;
    return l.cloud+' '+percentLabel(match.cover,' ')+(match.cover>=70?' · '+l.blocked:'');
  }
  function direction(p,l){
    const from=observing.bearing(p.startAz), to=observing.bearing(p.endAz);
    if(from!==to) return from+' → '+to;
    const movement=p.maxTime-p.start<10000 ? l.down : p.end-p.maxTime<10000 ? l.up : l.arc;
    return l.same(from)+' · '+movement;
  }
  function display(list,weather,l,now){
    const upcoming=list.filter(p=>p.end>=now);
    const soon=upcoming.filter(p=>p.start<now+day);
    byId('summary').textContent=soon.length===0?l.none:soon.length===1?l.one:l.many(soon.length);
    byId('hint').textContent=soon.length?l.hint.replace('{zone}',TZ):l.reason;
    byId('passes').innerHTML=soon.map(p=>
      '<li><div><span>'+(p.start<=now?l.ongoing:dateLabel(p.start))+'</span><strong>'+fmtTs(p.start)+' – '+passTime(p,p.end)+'</strong></div>'+
      '<div><strong>'+direction(p,l)+'</strong>'+
      '<span>'+l.peak+' '+p.maxEl.toFixed(0)+'° · '+passTime(p,p.maxTime)+'</span></div>'+
      '<div class="iss-cloud">'+cloudText(weather,p.maxTime,l)+'</div></li>'
    ).join('');
    byId('none').hidden=!!upcoming.length;
    byId('none').textContent=t('iss_none');
    byId('table-wrap').hidden=!upcoming.length;
    const coord=(d,az)=>'<td class="mono">'+d+' <span>'+observing.bearing(az)+'</span></td>';
    byId('tbody').innerHTML=upcoming.map(p=>
      '<tr'+(soon.includes(p)?' class="within-day"':'')+'><td>'+dateLabel(p.start)+'</td>'+
      coord(fmtTs(p.start),p.startAz)+coord(passTime(p,p.maxTime),p.maxAz)+coord(passTime(p,p.end),p.endAz)+
      '<td>'+p.maxEl.toFixed(0)+'°</td></tr>').join('');
  }
  function sources(l){
    const links=[
      [l.nasa+' · NASA','https://www.nasa.gov/spot-the-station/'],
      [l.orbit+' · CelesTrak','https://celestrak.org/NORAD/documentation/gp-data-formats.php'],
      [l.model+' · satellite.js','https://github.com/shashwatak/satellite-js'],
      [l.cloud+' · Open-Meteo','https://open-meteo.com/en/docs']
    ];
    byId('sources').innerHTML=links.map(([title,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+'</a>').join('');
  }

  let version=0,timer;
  async function renderISS(){
    const id=++version;
    clearInterval(timer);
    const l=localized('station',words);
    const details=byId('details'),status=byId('status');
    sources(l);
    byId('summary').textContent=byId('hint').textContent='';
    byId('passes').replaceChildren();
    details.hidden=true;
    status.hidden=false;
    status.textContent=t('iss_loading');
    freshness.show('station',{state:'loading'});
    try{
      const data=await orbit();
      if(id!==version) return;
      const site={longitude:satellite.degreesToRadians(LOC.lon), latitude:satellite.degreesToRadians(LOC.lat),height:(LOC.elev||0)/1000};
      const now=Date.now();
      const list=passes(data.sat,site,observer(),now);
      let weather=observing.currentClouds();
      const update=()=>display(list,weather||[],l,Date.now());
      update();
      details.querySelector('summary').textContent=l.details;
      const epoch=data.epoch.toLocaleString(localeTag(),{timeZone:TZ,dateStyle:'long',timeStyle:'short'});
      byId('note').innerHTML=autoLinkTerms(tf('iss_note',{src:data.source,name:'25544',epoch,zone:TZ}));
      telemetry(data.sat,site);
      freshness.show('station',{state:'fresh',checked:data.loaded,epoch:+data.epoch,valid:+data.epoch+3*day});
      details.hidden=false;
      status.hidden=true;
      let last=now;
      timer=setInterval(()=>{
        const at=Date.now();
        if(at-last>30*60000 || !usable(data.epoch,at)) return void renderISS();
        if(details.open) telemetry(data.sat,site);
        const latest=observing.currentClouds();
        if(latest!==weather || list.some(p=>[+p.start-day,+p.start,+p.end+1].some(boundary=>last<boundary && boundary<=at))){
          weather=latest;
          update();
        }
        last=at;
      },2000);
    }catch(error){
      if(id!==version) return;
      freshness.show('station',error.health||{state:'invalid'});
      byId('summary').textContent=l.unknown;
      byId('passes').replaceChildren();
      byId('hint').textContent=t('err_iss_retry');
      status.hidden=true;
      details.hidden=true;
    }
  }
  window.renderISS=renderISS;
})();
