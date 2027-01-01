/* Shared shell for observing tools. A tool owns only its current dialog body,
   and must release timers, voice, camera and observers on abort or cleanup. */
const SkyLab=(()=>{
  'use strict';
  const entries=new Map();
  // Use textContent even for names and observation details entered by users.
  function put(parent,tag,text='',cls=''){
    const el=document.createElement(tag);
    el.textContent=text;
    if(cls)el.className=cls;
    parent.append(el);
    return el;
  }
  function button(parent,label,fn,cls=''){
    const b=put(parent,'button',label,cls);
    b.type='button'; b.onclick=fn;
    return b;
  }
  function register(id,labels,render) {
    if(entries.has(id)) throw new Error('Duplicate observing tool '+id);
    entries.set(id,{labels,render});
  }
  function words(id){
    const labels=entries.get(id)?.labels;
    return labels ? localized('lab_'+id,labels) : {};
  }
  register('menu',{
    hu:{nav:'Felfedezés',title:'Fedezd fel az eget',events:'Helyi égi események',tour:'Vezetett égboltséta',identify:'Mi az a fényes pont?',class:'Tanórai kísérlet',horizon:'Saját látóhatár',week:'Heti tervező',atlas:'Holdatlasz',station:'Űrállomás követése',meteors:'Hullócsillagok',journal:'Megfigyelési napló',other:'Összes eszköz',calendar:'Mentés a naptárba',unknown:'A kiválasztott eszköz nem tölthető be. Próbáld újra az oldal frissítése után.'},
    en:{nav:'Explore',title:'Explore the sky',events:'Local sky events',tour:'Guided sky walk',identify:'What is that bright dot?',class:'Classroom experiment',horizon:'My horizon',week:'Weekly planner',atlas:'Moon atlas',station:'Track the space station',meteors:'Meteor showers',journal:'Observing journal',other:'All tools',calendar:'Save to calendar',unknown:'This tool is unavailable. Refresh the page and try again.'},
    de:{nav:'Entdecken',title:'Entdecke den Himmel',events:'Lokale Himmelsereignisse',tour:'Geführte Himmelstour',identify:'Was leuchtet da?',class:'Unterrichtsexperiment',horizon:'Mein Horizont',week:'Wochenplaner',atlas:'Mondatlas',station:'Raumstation verfolgen',meteors:'Sternschnuppen',journal:'Beobachtungstagebuch',other:'Alle Werkzeuge',calendar:'Im Kalender speichern',unknown:'Dieses Werkzeug ist nicht verfügbar. Lade die Seite neu und versuche es noch einmal.'}
  });
  // Small line drawings use the same visual language as the home page.
  const paths={
    tour:'M3 25 11 13 19 18 28 6M2 5h6M5 2v6m6 2v6m-3-3h6m11 12h5m-2.5-2.5v5M25 6h6M28 3v6',
    identify:'M2 11V5h6m16 0h6v6m0 10v6h-6M8 27H2v-6M16 5q0 11 10 11-10 0-10 11 0-11-10-11Q16 16 16 5Z',
    week:'M5 5h22v22H5ZM5 11h22M11 3v5m10-5v5M9 16h2m4 0h2m4 0h2M9 21h2m4 0h2m4 0h2',
    events:'M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2M16 8a8 8 0 1 1-8 8 8 8 0 0 1 8-8Zm-1 0a7 7 0 0 0 8 11',
    horizon:'M2 24h28M2 20 9 9l8 9 4-5 9 7M18 5a5 5 0 0 0 7 4 5 5 0 1 1-7-4Z',
    station:'M3 5h7v22H3ZM22 5h7v22h-7ZM3 12h7m-7 8h7m12-8h7m-7 8h7M10 15h12v3H10M14 15v-5h4v5m-2 3v6',
    atlas:'M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26ZM10 8a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm10 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-10 4v1M21 8v1',
    meteors:'M4 23 23 4M10 26 28 8M18 25l9-9M4 8h6M7 5v6m-2 15h6m-3-3v6',
    class:'M2 5h28v18H2ZM16 23v6m-6 0h12M7 17l5-6 6 4 6-7m-3 0h3v3',
    journal:'M7 4h21v24H7Zm-4 5h7m-7 7h7m-7 7h7m4-13h9m-9 5h9m-9 5h6'
  };
  const mask=(az,obs)=>window.siteHorizon?.alt(az,obs.latitude,obs.longitude)??0;
  let current=null;
  function dispose(instance) {
    if(!instance || instance.done) return;
    instance.done=true;
    if(current===instance) current=null;
    instance.ctrl.abort();
    try { instance.cleanup?.(); } finally {
      instance.dialog.remove();
      if(instance.routeHash && location.hash===instance.routeHash) history.replaceState(null,'',location.pathname+location.search);
    }
  }
  function close(){
    const instance=current;
    if(instance){instance.dialog.close();dispose(instance);}
  }
  function open(id,data) {
    close();
    const menu=words('menu'), entry=entries.get(id);
    if(!Object.hasOwn(paths,id)) return;
    const dialog=document.createElement('dialog');
    dialog.id='sky-lab';
    dialog.dataset.tool=id;
    dialog.setAttribute('aria-labelledby','lab-title');
    dialog.innerHTML='<header><div><h2 id="lab-title"></h2><div class="lab-site"></div></div><button type="button" class="round lab-close" autofocus>×</button></header><div class="lab-body"></div>';
    const root=dialog.querySelector('.lab-body'),btn=dialog.querySelector('.lab-close');
    dialog.querySelector('h2').textContent=menu[id];
    const site=dialog.querySelector('.lab-site');
    site.textContent=displayPlaceName(LOC)+' · '+TZ.replaceAll('_',' ');
    site.hidden=id==='class';
    btn.setAttribute('aria-label',t('loc_close'));
    btn.onclick=close;
    const ctrl=new AbortController();
    const routed=(id==='class' && location.hash.startsWith('#lesson=')) || location.hash==='#lab-'+id;
    const instance=current={dialog,ctrl,routeHash:routed ? location.hash : null};
    dialog.onclose=()=>dispose(instance);
    dialog.oncancel=ev=>{ev.preventDefault();close();};
    document.body.append(dialog);
    dialog.showModal();
    const ctx={loc:{...LOC},obs:observer(),date:skyExplorer.instant(),zone:TZ,lang:LANG,tag:localeTag(),signal:ctrl.signal,data};
    if(!entry) { root.textContent=menu.unknown; return; }
    try{
      const cleanup=entry.render(root,words(id),ctx);
      if(typeof cleanup==='function') instance.cleanup=cleanup;
    } catch (error) {
      root.textContent=menu.unknown;
      console.error(error);
    }
  }
  function route(){
    if(current?.routeHash && current.routeHash!==location.hash)close();
    if(location.hash.startsWith('#lesson=')) open('class',location.hash.slice(8));
    else if(location.hash.startsWith('#lab-')) open(location.hash.slice(5));
  }
  function translate(){
    const menu=words('menu');
    document.querySelectorAll('[data-lab-label]').forEach(node=>{node.textContent=menu[node.dataset.labLabel];});
    window.skyMeteors?.notice?.();
  }
  function init(){
    const grid=document.getElementById('lab-tools');
    for(const [id,d] of Object.entries(paths)){
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.lab=id;
      btn.setAttribute('aria-haspopup','dialog');
      btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+d+'"/></svg><span data-lab-label="'+id+'"></span>';
      grid.append(btn);
    }
    document.addEventListener('click',event=>{
      const btn=event.target.closest('button[data-lab]');
      if(btn && !btn.disabled) open(btn.dataset.lab,btn.dataset.event);
    });
    window.addEventListener('hashchange',route);
    window.addEventListener('horizonchange',()=>{eveningPlan.render();renderISS();renderEvents();});
    translate();
  }
  function map(date,id){ close();openSkyMap(date,id); }
  // UTC timestamps are unambiguous during clock changes. Avoid embedding
  // coordinates in event text, unless the caller explicitly supplies a place.
  function calendar({title,start,end,description='',location=''}) {
    const stamp=d=>new Date(d).toISOString().replace(/[-:]|\.\d{3}/g,'');
    if(!Number.isFinite(+start)||!(+end>+start)) throw new RangeError('Invalid event times');
    const escape=s=>String(s).replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
    const encoder=new TextEncoder();
    const fold=line=>{
      let n=0, out='';
      for(const ch of line){
        const bytes=encoder.encode(ch).length;
        if(n+bytes>75){out+='\r\n ';n=1;}
        out+=ch;n+=bytes;
      }
      return out;
    };
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SkySeeker//Sky events//EN','BEGIN:VEVENT',
      'UID:'+stamp(start)+'-'+Array.from(crypto.getRandomValues(new Uint32Array(2))).join('')+'@skyseeker',
      'DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(end),'SUMMARY:'+escape(title),
      ...(description?['DESCRIPTION:'+escape(description)]:[]),...(location?['LOCATION:'+escape(location)]:[]),
      'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
  }
  function ics(event){
    const url=URL.createObjectURL(new Blob([calendar(event)],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='skyseeker-'+new Date(event.start).toISOString().slice(0,10)+'.ics';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  return {register,open,words,strings:words,close,mask,init,translate,route,map,ics,calendar,put,button};
})();
window.SkyLab=SkyLab;
