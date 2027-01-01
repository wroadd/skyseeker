/* One recommendation for the chosen evening, separate from the rolling
   satellite and space-weather windows. A score ranks options, not odds. */
const eveningPlan = (() => {
  const minute=60000, step=15*minute;
  const get=id=>document.getElementById('plan-'+id);
  const preference='skyseeker.plan.v1';
  const bodies=['Moon','Mercury','Venus','Mars','Jupiter','Saturn'];
  const choice={target:0,when:0};
  let revision=0, selected=null, cached, refreshTimer;
  const dateLabel=date=>date.toLocaleDateString(localeTag(),{timeZone:TZ,month:'short',day:'numeric'});
  function build(day,obs){
    const key=[day,TZ,obs.latitude,obs.longitude,obs.height].join('/');
    if(cached?.key===key) return cached;
    const A=Astronomy, sky=window.skyChart;
    const stars=window.skyStars.filter(row=>row[3] && row[2]<=1.5).map(row=>sky.starObject(A,row));
    const start=+skyExplorer.atHour(day,16);
    const split=+skyExplorer.atHour(day,22);
    // End at 02:00 local time or the first available time after a clock jump.
    const tomorrow=skyExplorer.shiftDay(day,1);
    const end=+skyExplorer.atHour(tomorrow,2);
    const times=[];
    for(let ms=start;ms<end;ms+=step){
      const date=new Date(ms);
      const sun=sky.bodyHorizon(A,'Sun',date,obs,null).alt;
      const rotation=A.Rotation_EQJ_HOR(date,obs);
      const points=bodies.map(id=>{
        const light=A.Illumination(id,date);
        return {id,group:id==='Moon'?1:2,mag:light.mag,lit:light.phase_fraction,...sky.bodyHorizon(A,id,date,obs)};
      });
      for(const star of stars){
        points.push({id:star.id,mag:star.mag,group:3,...sky.starHorizon(A,star.vector,rotation)});
      }
      times.push({date,sun,points});
    }
    const midnight=skyExplorer.atHour(day,0);
    const dusk=searchAlt(A.Body.Sun,obs,-6,-1,midnight,(skyExplorer.atHour(tomorrow,0)-midnight)/864e5)?.date;
    cached={key,day,times,split,end,dusk};
    return cached;
  }

  function choose(series,rows){
    const {target,when}=choice;
    const skyline=window.siteHorizon?.profile(LOC.lat,LOC.lon);
    // The calendar may point at today even if the user left live mode.
    // Only a completed evening can be explored as a historical example.
    const from=series.end>Date.now()?Date.now():-Infinity;
    const times=series.times.filter(s=>when===0 || (when===1?s.date<series.split:s.date>=series.split));
    let best=null, hasTime=false, dark=false;
    for(const {date,sun,points} of times){
      if(date<from) continue;
      hasTime=true;
      if(sun> -6) continue;
      dark=true;
      const cloud=observing.cloudAt(rows,date)?.cover;
      for(const p of points){
        if((target && target!==p.group) || p.alt<15 || p.mag>5 || (p.id==='Moon' && p.lit<.03)) continue;
        if(skyline && p.alt<=siteHorizon.at(skyline,p.az)) continue;
        // A bright Moon is easy to find, but it should not always crowd out
        // a well-placed planet. Penalize known cloud, and reward darker skies.
        const brightness=Math.max(-3, Math.min(3,p.mag));
        const score=Math.min(75,p.alt)*.48 - brightness*4 + Math.min(-sun,16)
          - (cloud===undefined ? 38 : cloud*.86) - (date-times[0].date)/3600000*.85;
        if(!best || score>best.score) best={...p,date,sun,cloud,score};
      }
    }
    return {best,times,reason:!hasTime?'past':!dark?'bright':'low'};
  }
  function chart(best,times){
    const svg=get('chart').querySelector('svg');
    const x=i=>48+438*i/(times.length-1);
    const y=alt=>127-113*alt/90;
    const at=times.findIndex(point=>point.date===best.date);
    const px=x(at),py=y(best.alt);
    const path=times.map((point,i)=>x(i).toFixed(2)+','+y(point.points.find(p=>p.id===best.id).alt).toFixed(2)).join(' ');
    const skyline=window.siteHorizon?.profile(LOC.lat,LOC.lon);
    const roof=skyline && times.map((point,i)=>{
      const p=point.points.find(candidate=>candidate.id===best.id);
      return x(i).toFixed(2)+','+y(siteHorizon.at(skyline,p.az)).toFixed(2);
    }).join(' ');
    const labels=[0,1,2,3].map(i=>Math.round(i*(times.length-1)/3));
    svg.innerHTML=`
      <defs><clipPath id="plan-horizon"><rect x="47" width="440" y="0" height="127"/></clipPath><linearGradient id="altitude-fade" x2="0" y2="1"><stop stop-color="#f8ce78" stop-opacity=".35"/><stop offset="1" stop-color="#f8ce78" stop-opacity=".015"/></linearGradient></defs>
      ${[0,30,60,90].map(alt=>`<path class="plan-grid" d="M48 ${y(alt)}H486"/><text x="35" y="${y(alt)+5}" text-anchor="end">${alt}°</text>`).join('')}
      <g clip-path="url(#plan-horizon)"><polygon points="48,127 ${path} 486,127" fill="url(#altitude-fade)"/>
      ${roof?'<polygon points="48,127 '+roof+' 486,127" fill="#90576d" opacity=".54"/>':''}
      <polyline points="${path}" fill="none" stroke="currentColor" stroke-width="2.6"/></g>
      <path d="M${px} ${py}V127" stroke="currentColor" stroke-dasharray="4 4"/>
      <circle cx="${px}" cy="${py}" r="11" fill="currentColor" opacity=".22"/>
      <circle cx="${px}" cy="${py}" r="5" fill="#12182d" stroke="currentColor" stroke-width="3"/>
      ${labels.map(i=>`<text x="${x(i)}" y="153" text-anchor="middle">${fmtT(times[i].date)}</text>`).join('')}`;
    const pathNote=[...new Set([...labels,at])].sort((a,b)=>a-b).map(i=>{
      const alt=times[i].points.find(p=>p.id===best.id).alt;
      return fmtT(times[i].date)+' · '+Math.round(alt)+'°';
    });
    svg.setAttribute('aria-label',t('plan_chart')+' '+pathNote.join(', '));
    get('peak').textContent=fmtT(best.date)+' · '+Math.round(best.alt)+'°';
  }

  function paint(series,rows,pending){
    const {best,reason,times}=choose(series,rows);
    selected=best;
    const root=document.getElementById('plan');
    const outlook=!best?reason:pending?'pending':best.cloud===undefined?'unknown':best.cloud>=70?'cloudy':best.cloud>=35?'mixed':'clear';
    root.dataset.outlook=outlook;
    root.dataset.target=best?.id || '';
    get('chart').hidden=!best;
    get('time').hidden=!best;
    get('map').hidden=!best;
    get('next').hidden=!!best || document.getElementById('next-date').disabled;
    get('toggle').textContent=t(best?'plan_why':'plan_rule');
    get('explain').hidden=!best;
    const skyline=window.siteHorizon?.profile(LOC.lat,LOC.lon);
    const method=get('reason').querySelector('[data-i18n="plan_method"]');
    method.textContent=skyline ? SkyLab.words('week').method : t('plan_method');
    get('kind').textContent=best?.group===3?t('plan_star'):best?.group===2?t('plan_planet'):'';
    if(!best){
      get('object').textContent=t('plan_'+reason);
      get('direction').textContent=t(reason==='past'?'plan_late':reason==='bright'?'plan_light':'plan_try');
      get('forecast').textContent='';
      get('time').removeAttribute('datetime');
      get('time').textContent='';
      return;
    }
    const name=best.group===1?t('name_moon_local'):best.group===2?t('planet_'+best.id.toLowerCase()):best.id;
    get('object').textContent=name;
    get('time').textContent=fmtT(best.date)+' · '+dateLabel(best.date);
    get('time').dateTime=best.date.toISOString();
    get('direction').textContent=tf('plan_see',{dir:observing.bearing(best.az),alt:Math.round(best.alt)});
    get('forecast').textContent=(best.cloud!==undefined?t('plan_weather')+' '+observing.cloudLabel(observing.cloudAt(rows,best.date))+' · ':'')+t('plan_'+outlook);
    const dusk=series.dusk;
    get('explain').textContent=(dusk && dusk<best.date?t('plan_dusk')+' · '+nightTime(dusk)+'. ':'')+
      tf('plan_explain',{time:fmtT(best.date),sun:Math.round(-best.sun),alt:Math.round(best.alt)});
    chart(best,times);
  }

  function render(day=skyExplorer.localDay(skyExplorer.instant()),obs=observer()){
    const id=++revision;
    const now=new Date();
    const today=skyExplorer.localDay(now);
    // The late part of an evening extends past midnight. In live mode,
    // keep the remaining quarter-hour slots unless the user wants early evening.
    if(skyExplorer.live() && choice.when!==1 && +now<=skyExplorer.atHour(today,2)-step)
      day=skyExplorer.shiftDay(today,-1);
    const series=build(day,obs);
    get('location').textContent=displayPlaceName(LOC);
    get('zone').textContent=TZ.replaceAll('_',' ');
    for(const prop of ['target','when']){
      const select=get(prop);
      const labels=t(prop==='target'?'plan_targets':'plan_times');
      if(select.lang!==LANG){
        select.replaceChildren(...labels.map((label,i)=>new Option(label,i)));
        select.lang=LANG;
      }
      select.value=choice[prop];
    }
    // A selected historical date has no forecast. Never project today's
    // weather onto it. Live data cards below the plan keep their own clocks.
    const available=series.end>now && day<=skyExplorer.shiftDay(today,2);
    paint(series,null,available);
    observing.clouds().then(rows=>{
      if(id===revision && available) paint(series,rows,false);
    }).catch(()=>{if(id===revision && available) paint(series,null,false);});
    clearTimeout(refreshTimer);
    if(skyExplorer.live() || available) refreshTimer=setTimeout(()=>render(),step-Date.now()%step+500);
  }

  function init(){
    try{
      const data=JSON.parse(localStorage.getItem(preference));
      if([0,1,2,3].includes(data?.target)) choice.target=data.target;
      if([0,1,2].includes(data?.when)) choice.when=data.when;
    } catch {}
    for(const prop of ['target','when']){
      get(prop).onchange=e=>{
        choice[prop]=Number(e.target.value);
        try{localStorage.setItem(preference,JSON.stringify(choice));}catch{}
        render();
      };
    }
    get('map').onclick=()=>{if(selected) openSkyMap(selected.date,selected.id);};
    get('next').onclick=()=>skyExplorer.choose(skyExplorer.atHour(skyExplorer.shiftDay(cached.day,1)));
    get('toggle').onclick=()=>{
      const explain=get('reason');
      explain.hidden=!explain.hidden;
      get('toggle').setAttribute('aria-expanded',String(!explain.hidden));
    };
    get('glossary').onclick=()=>document.getElementById('guide-open').click();
    for(const name of ['aurora','iss']){
      const el=document.getElementById(name+'-summary');
      const status=document.getElementById(name+'-status');
      const sync=()=>get(name).textContent=(!el.hidden && el.textContent) || status.textContent;
      const observer=new MutationObserver(sync);
      observer.observe(el,{attributes:true,childList:true});
      observer.observe(status,{attributes:true,childList:true});
    }
    const mode=document.getElementById('night-mode');
    function setMode(active){
      document.documentElement.classList.toggle('dim-sky',active);
      mode.setAttribute('aria-pressed',String(active));
    }
    try{setMode(localStorage.getItem('skyseeker.dim')==='1');}catch{}
    mode.onclick=()=>{
      const on=mode.getAttribute('aria-pressed')!=='true';
      setMode(on);
      try{localStorage.setItem('skyseeker.dim',on?'1':'0');}catch{}
    };
  }
  return {init,render};
})();
