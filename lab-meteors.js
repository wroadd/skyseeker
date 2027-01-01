/* 2027 shower maxima and radiant coordinates (equatorial J2000, degrees).
   Data source: International Meteor Organization, edited by Jürgen Rendtel,
   https://www.imo.net/files/meteor-shower/cal2027.pdf (individual shower
   notes and Table 5). A broad or uncertain maximum is only a planning anchor.
   Keys remain the legacy event identifiers so existing translations still work. */
(()=>{
  'use strict';
  const node=typeof module!=='undefined' && module.exports;
  const A=node?require('./vendor/astronomy.browser.min.js'):window.Astronomy;
  const sky=node?require('./sky-map.js'):window.skyChart;
  const zones=node?require('./timezone.js'):null;
  const hour=3600000, day=24*hour;
  const showers=[
    ['QUA','01-03T22:00','01-04T03:25',230,49],
    ['LYR','04-23T01:40','04-23T01:40',271,34],
    ['ETA','05-06T02:00','05-06T09:00',338,-1],
    ['PER','08-12T20:00','08-13T09:00',48,58], // Midpoint of 08–10 UT.
    ['DRA','10-08T18:00','10-09T07:00',263,56],
    ['ORI','10-21T22:00','10-22T12:00',95,16], // Date only. Noon centres the broad peak.
    ['LEO','11-18T06:00','11-18T06:00',152,22],
    ['GEM','12-14T20:00','12-14T20:00',112,33],
    ['URS','12-23T04:00','12-23T04:00',217,76]
  ].map(([code,key,date,ra,dec])=>({code,id:'2027-'+key+'Z',peak:Date.parse('2027-'+date+'Z'),ra,dec}));

  const shift=(ymd,n)=>new Date(Date.parse(ymd+'T12:00Z')+day*n).toISOString().slice(0,10);
  function nights(shower,obs,zone,mask=()=>0){
    const picker=node?zones:zonePicker;
    const noon=ymd=>+picker.atHour(ymd,12,zone);
    let centre=new Date(shower.peak).toLocaleDateString('sv-SE',{timeZone:zone});
    if(shower.peak<noon(centre)) centre=shift(centre,-1);
    const vector=A.VectorFromSphere(new A.Spherical(shower.dec,shower.ra,1),new Date(shower.peak));
    return [-1,0,1].map(n=>{
      const ymd=shift(centre,n);
      const samples=[];
      // Consecutive local noons remain useful across the date line and DST.
      const end=noon(shift(ymd,1));
      for(let at=noon(ymd);at<end;at+=hour){
        const date=new Date(at);
        const sun=sky.bodyHorizon(A,'Sun',date,obs,null).alt;
        const moon=sky.bodyHorizon(A,'Moon',date,obs);
        const fraction=A.Illumination('Moon',date).phase_fraction;
        const radiant=sky.starHorizon(A,vector,A.Rotation_EQJ_HOR(date,obs));
        const suitable=sun<=-12 && radiant.alt>mask(radiant.az,obs);
        // A transparent ranking heuristic, never an hourly count or probability.
        const dark=Math.min(1,-sun/18);
        const high=Math.sin(radiant.alt*A.DEG2RAD);
        const glow=moon.alt<=0?0:fraction*(.4+.6*Math.sin(moon.alt*A.DEG2RAD));
        const proximity=1/(1+Math.abs(at-shower.peak)/day);
        const score=suitable?high*dark*(1-.82*glow)*proximity:0;
        samples.push({at,sun,moon:moon.alt,fraction,radiant,score});
      }
      return {ymd,samples};
    });
  }

  function rank(series,cloudAt=()=>null){
    return series.map(({ymd,samples})=>{
      const rows=samples.map(p=>{
        const cloud=cloudAt(p.at)??null;
        const score=p.score*(cloud===null?1:1-cloud.cover/100);
        return {...p,score,cloud};
      });
      const best=rows.reduce((b,p)=>p.score>(b?.score||0)?p:b,null);
      return {ymd,rows,best};
    });
  }
  function duration(ms){
    const sec=Math.floor(ms/1000);
    return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  if(node){module.exports={showers,nights,rank,duration};return;}

  const words={
    hu:{
      intro:'Keress sötét helyet, ahol nagy égterületet látsz. A hullócsillagok bárhol felvillanhatnak.',
      around:'A raj várható csúcsa körül',radiant:'Ahonnan a meteorok érkezni látszanak',
      method:'A sötétebb eget, a magasabb kiindulópontot és a raj csúcsához közeli órákat keressük. A holdfény és az ismert felhőzet rontja a kilátásokat. A csúcs ideje és a kiindulópont közelítő érték.',
      conditions:'A sávok a megfigyelési feltételeket hasonlítják össze. A várható darabszámot nem tudjuk megjósolni.',
      counter:'Saját megfigyelés',count:'Láttam egy meteort',undo:'Egyet visszavonok',
      timed:'Indítsd el az órát, majd minden látott meteornál érintsd meg a gombot. A befejezett mérések ezen az eszközön maradnak.',
      measured:'Rögzített megfigyelések',again:'Új mérés',
      unsaved:'A meteorészleléseket nem sikerült menteni. Mielőtt elhagyod az oldalt, próbáld meg újra, vagy töltsd le a méréseket.',
      retry:'Mentés újra'
    },
    en:{
      intro:'Find a dark spot with a wide view of the sky. Meteors can appear anywhere.',
      around:'Around the predicted peak',radiant:'Where the meteors appear to come from',
      method:'We favour darker skies, a higher point of origin and hours closer to the peak. Moonlight and known cloud cover reduce the ranking. The peak and point of origin are approximate.',
      conditions:'The bars compare observing conditions. They do not predict how many meteors you will see.',
      counter:'Your observation',count:'I saw a meteor',undo:'Undo one',
      timed:'Start the timer and tap once for each meteor you see. Completed sessions stay on this device.',
      measured:'Recorded observations',again:'New session',
      unsaved:'Your meteor observations could not be saved. Try again or download them before leaving this page.',
      retry:'Retry saving'
    },
    de:{
      intro:'Suche einen dunklen Ort mit weitem Blick auf den Himmel. Sternschnuppen können überall aufleuchten.',
      around:'Um den erwarteten Höhepunkt',radiant:'Woher die Sternschnuppen zu kommen scheinen',
      method:'Wir bevorzugen dunklen Himmel, einen höheren Ausgangspunkt und Zeiten nahe dem Höhepunkt. Mondlicht und bekannte Bewölkung verschlechtern die Bewertung. Zeitpunkt und Ausgangspunkt sind Näherungswerte.',
      conditions:'Die Balken vergleichen die Beobachtungsbedingungen. Wie viele Sternschnuppen du siehst, lässt sich nicht vorhersagen.',
      counter:'Deine Beobachtung',count:'Sternschnuppe gesehen',undo:'Eine zurücknehmen',
      timed:'Starte die Uhr und tippe für jede Sternschnuppe einmal. Abgeschlossene Messungen bleiben auf diesem Gerät.',
      measured:'Aufgezeichnete Beobachtungen',again:'Neue Messung',
      unsaved:'Deine Meteorbeobachtungen konnten nicht gespeichert werden. Versuche es erneut oder lade sie herunter, bevor du die Seite verlässt.',
      retry:'Speichern wiederholen'
    }
  };

  const {put,button}=SkyLab;
  const name=s=>EV.find(e=>e[0]===s.id)?.[2]||s.code;
  const dateLabel=at=>new Date(at).toLocaleDateString(localeTag(),{day:'numeric',month:'short',timeZone:TZ});
  const timeLabel=at=>dateLabel(at)+' · '+fmtT(new Date(at));
  function summary([iso,type,title]){
    const s=type==='m' && showers.find(e=>e.id===iso);
    if(!s) return null;
    const L=SkyLab.words('meteors')||words.en;
    return {title,text:L.intro,date:new Date(s.peak)};
  }

  const recordsKey='skyseeker.meteorSessions.v1',pendingKey='skyseeker.meteorPending.v1';
  function readRows(storage,key){
    const data=JSON.parse(storage.getItem(key)??'[]');
    if(!Array.isArray(data))throw new Error('Invalid meteor history');
    return data;
  }
  const valid=r=>r && showers.some(s=>s.code===r.code) &&
    Number.isSafeInteger(r.count) && r.count>=0 && Number.isFinite(r.ms) && r.ms>0 &&
    Number.isFinite(r.at) && Number.isFinite(+new Date(r.at));
  function loadRecords(){
    try{return readRows(localStorage,recordsKey).filter(valid);}
    catch{return [];}
  }
  // The dialog can be closed while the counter is running. Keep unsaved
  // observations outside its lifetime, even if both storage APIs are denied.
  let pending=[];
  try{
    pending=readRows(sessionStorage,pendingKey).filter(r=>valid(r) && typeof r.id==='string');
  }catch{ /* No recoverable session copy. */ }
  function savePending(){
    if(!pending.length)return;
    try{
      // Re-read on retry so entries written by another tab are preserved.
      // Do not overwrite an unreadable history or duplicate a recovered row.
      const saved=readRows(localStorage,recordsKey);
      const ids=new Set(saved.map(r=>r?.id));
      const fresh=pending.filter(r=>!ids.has(r.id));
      if(fresh.length)localStorage.setItem(recordsKey,JSON.stringify([...fresh,...saved]));
      pending=[];
    }catch{ /* Keep the queue available for retry and export. */ }
    try{
      if(pending.length)sessionStorage.setItem(pendingKey,JSON.stringify(pending));
      else sessionStorage.removeItem(pendingKey);
    }catch{ /* In-memory recovery and download still work. */ }
  }
  function downloadPending(){
    const data=pending.map(r=>({shower:r.code,startUTC:new Date(r.at).toISOString(),count:r.count,durationMs:r.ms}));
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;a.download='skyseeker-meteors.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function addRow(list,row){
    const shower=showers.find(s=>s.code===row.code);
    put(list,'li',new Date(row.at).toLocaleString(localeTag(),{dateStyle:'medium',timeStyle:'short',timeZone:TZ})+
      ' · '+name(shower)+' · '+row.count+' × · '+duration(row.ms));
  }
  function recovery(box,refresh){
    box.replaceChildren();box.hidden=!pending.length;
    if(box.hidden)return;
    const L=SkyLab.words('meteors');
    put(box,'p',L.unsaved).setAttribute('role','alert');
    const list=put(box,'ul');
    pending.forEach(r=>addRow(list,r));
    const actions=put(box,'div','','lab-row');
    button(actions,L.retry,()=>{savePending();refresh();},'primary meteor-retry');
    button(actions,SkyLab.words('journal').export,downloadPending,'meteor-export');
  }
  function notice(reveal=false){
    let box=document.getElementById('meteor-notice');
    if(!pending.length){box?.remove();return;}
    if(!box){
      box=document.createElement('aside');
      box.id='meteor-notice';
      box.className='wrap lab-body meteor-warning';
      box.tabIndex=-1;
      document.getElementById('loc-notice').after(box);
    }
    recovery(box,()=>notice(true));
    if(reveal){
      box.focus({preventScroll:true});
      box.scrollIntoView({block:'nearest'});
    }
  }
  function counter(root,L,ctx,select){
    const panel=put(root,'section','','lab-panel meteor-counter');
    put(panel,'h3',L.counter);
    put(panel,'p',L.timed,'lab-note');
    const info=put(panel,'div','','lab-row');
    const number=put(info,'output','0');
    const timer=put(info,'time','00:00:00');timer.dir='ltr';
    const controls=put(panel,'div','','lab-row');
    let record=null,tick=null;
    const start=button(controls,t('iss_col_start'),begin);
    const count=button(controls,'+1 · '+L.count,()=>{record.count++;update();},'primary');
    const undo=button(controls,'−1 · '+L.undo,()=>{record.count--;update();});
    const end=button(controls,t('iss_col_end')+' · '+t('loc_save'),finish);
    const warning=put(panel,'div','','meteor-warning');
    const history=put(panel,'details');
    put(history,'summary',L.measured);
    const list=put(history,'ul');
    function historyList(){
      const records=loadRecords();
      history.hidden=!records.length;list.replaceChildren();
      records.forEach(row=>addRow(list,row));
      recovery(warning,()=>{historyList();history.open=true;notice();});
    }
    function elapsed(){
      return Math.max(0,Date.now()-record.at);
    }
    function update(){
      number.textContent=String(record?.count||0);
      undo.disabled=!tick || !record.count;
      timer.textContent=duration(tick?elapsed():record?.ms||0);
      start.hidden=!!tick;
      select.disabled=!!tick;
      count.disabled=end.disabled=!tick;
    }
    function begin(){
      record={at:Date.now(),count:0,code:showers[+select.value].code,
        id:crypto.getRandomValues(new Uint32Array(3)).join('-')};
      tick=setInterval(()=>{timer.textContent=duration(elapsed());},500);
      update();count.focus();
    }
    function finish(){
      if(!tick) return;
      clearInterval(tick);tick=null;
      record.ms=Math.max(1,elapsed());
      pending.unshift(record);savePending();
      historyList();history.open=true;
      start.textContent=L.again;update();
      if(!pending.length)notice();
    }
    update();historyList();
    return finish;
  }

  function show(root,L,ctx){
    const select=put(root,'select','','ev-select');select.setAttribute('aria-label',t('ev_cat_m'));
    const target=showers.find(s=>s.id===ctx.data) || showers.find(s=>s.peak+day>=+ctx.date) || showers.at(-1);
    showers.forEach((s,i)=>select.add(new Option('2027 · '+dateLabel(s.peak)+' · '+name(s),String(i),false,s===target)));
    const main=put(root,'div','','meteor-plans');
    const observation=put(root,'div');
    const finish=counter(observation,L,ctx,select);
    let selected=null,series,active,clouds;
    const details=put(root,'details');
    put(details,'summary',t('plan_rule'));
    put(details,'p',L.method);
    put(details,'p',t('plan_cloud_note'));
    const link=put(details,'a','International Meteor Organization · 2027 ↗');
    link.href='https://www.imo.net/files/meteor-shower/cal2027.pdf';link.target='_blank';link.rel='noopener noreferrer';
    function refresh(){
      const shower=showers[+select.value];
      if(selected!==shower){
        series=nights(shower,ctx.obs,ctx.zone,SkyLab.mask);
        selected=shower;active=null;
      }
      clouds=observing.currentClouds();
      const ranked=rank(series,at=>observing.cloudAt(clouds,at));
      const all=ranked.flatMap(n=>n.rows);
      const old=all.at(-1).at<Date.now();
      const best=all.filter(p=>p.score>0 && (old || p.at>=Date.now())).sort((a,b)=>b.score-a.score)[0];
      main.replaceChildren();
      put(main,'p',(old?t('plan_past')+' · ':'')+L.intro,'lab-note');
      const answer=put(main,'p','','lab-answer');
      const forecast=best?.cloud?t('plan_weather')+' '+observing.cloudLabel(best.cloud):t('plan_unknown');
      put(answer,'span',best?t('plan_time')+' · '+timeLabel(best.at)+' · '+forecast:t('plan_low'));
      if(best && !old) button(answer,SkyLab.words('menu').calendar,()=>SkyLab.ics({
        title:name(shower),start:new Date(best.at),end:new Date(best.at+hour),description:L.intro
      }));
      put(main,'small',L.around+' · '+(shower.code==='ORI'?dateLabel(shower.peak):timeLabel(shower.peak))+' · '+ctx.zone,'lab-note');
      const choices=put(main,'div','','lab-grid');
      const table=put(main,'div','','meteor-table');
      function draw(index){
        active=index;
        [...choices.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
        table.replaceChildren();
        const today=ranked[index];
        const max=Math.max(...ranked.flatMap(day=>day.rows.map(row=>row.score)),.001);
        const grid=put(table,'div');
        grid.setAttribute('role','table');
        grid.setAttribute('aria-label',L.conditions);
        const head=put(grid,'div','','meteor-head');
        head.setAttribute('role','row');
        for(const text of [t('iss_col_date'),t('name_sun'),t('plan_targets')[1],t('plan_weather'),'↗ '+t('plan_height')]){
          put(head,'b',text).setAttribute('role','columnheader');
        }
        head.lastElementChild.setAttribute('aria-label',L.radiant+' · '+t('plan_height'));
        let lastDate;
        for(const row of today.rows){
          if(row.sun>-6) continue;
          const el=put(grid,'div','','meteor-hour');
          el.setAttribute('role','row');
          if(row===today.best) el.classList.add('meteor-best');
          const start=put(el,'span',fmtT(new Date(row.at)));
          start.title=timeLabel(row.at);
          const date=dateLabel(row.at);
          if(date!==lastDate) put(start,'small',date);
          lastDate=date;
          put(el,'span',Math.round(row.sun)+'°');
          put(el,'span',row.moon>0?percentLabel(Math.round(row.fraction*100)):'↓');
          put(el,'span',row.cloud?observing.cloudLabel(row.cloud):'—');
          const rad=put(el,'span',Math.round(row.radiant.alt)+'°');
          rad.style.setProperty('--meteor-score',(100*row.score/max)+'%');
          for(const cell of el.children) cell.setAttribute('role','cell');
        }
        if(grid.children.length===1) put(table,'p',t('plan_bright'));
        if(today.best) put(table,'p','↗ '+L.radiant+' · '+timeLabel(today.best.at)+' · '+
          observing.bearing(today.best.radiant.az)+' · '+Math.round(today.best.radiant.alt)+'°');
      }
      for(const [i,n] of ranked.entries()){
        const date=dateLabel(n.rows[0].at)+' – '+dateLabel(n.rows.at(-1).at);
        const b=button(choices,date,()=>draw(i));
        put(b,'small',n.best?timeLabel(n.best.at):t('plan_low'));
      }
      put(main,'small',L.conditions+' ↗ '+L.radiant+' · '+t('plan_targets')[1]+' ↓ '+t('below_horizon')+' · — '+t('clouds_na'),'lab-note');
      draw(active??(best?ranked.findIndex(n=>n.rows.includes(best)):1));
    }
    select.onchange=refresh;
    refresh();
    const update=()=>{if(!ctx.signal.aborted && observing.currentClouds()!==clouds) refresh();};
    observing.clouds().then(update,update);
    const check=setInterval(update,60000);
    return ()=>{clearInterval(check);finish();notice(true);};
  }
  window.skyMeteors={summary,notice};
  SkyLab.register('meteors',words,show);
})();
