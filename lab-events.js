/* Location-aware event calendar. The catalogue contains global instants.
   Only localView decides what this observer could see. All calculations run
   on this device using the bundled Astronomy Engine, including the contacts.
   https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md */
(()=>{
  'use strict';
  const node=typeof module!=='undefined' && module.exports;
  const A=node ? require('./vendor/astronomy.browser.min.js') : window.Astronomy;
  const {bodyHorizon}=node ? require('./sky-map.js') : (window.skyChart||{});
  const day=86400000, minute=60000;
  const planets=['Mercury','Venus','Mars','Jupiter','Saturn'];
  const catalogues=new Map();
  const zero=()=>0;
  const dateOf=at=>new Date(at);

  function eclipses(year,type){
    const find=type==='solar'?A.SearchGlobalSolarEclipse:A.SearchLunarEclipse;
    const list=[];
    for(let start=Date.UTC(year,0,1)-day;;){
      const event=find(dateOf(start)),at=+event.peak.date;
      if(at>=Date.UTC(year+1,0,1)) break;
      if(at>=Date.UTC(year,0,1)) list.push({type,at,event});
      start=at+10*day;
    }
    return list;
  }

  // Geocentric apparent ecliptic longitude crossings. At a conjunction the
  // latitudes may differ, so also report the actual angular distance.
  function conjunctions(year){
    const start=Date.UTC(year,0,1), stop=Date.UTC(year+1,0,1);
    const lon=(id,at)=>A.Ecliptic(A.GeoVector(id,dateOf(at),true)).elon;
    const diff=(a,b)=>(a-b+540)%360-180;
    const list=[];
    let before=planets.map(p=>lon(p,start));
    for(let t=start+day;t<=stop;t+=day){
      const after=planets.map(p=>lon(p,t));
      for(let i=0;i<planets.length;i++) for(let j=0;j<i;j++){
        const a=diff(before[i],before[j]), b=diff(after[i],after[j]);
        if(a*b>0 || Math.abs(a-b)>180 || b===0) continue;
        const bodies=[planets[i],planets[j]];
        let lo=t-day,hi=t;
        while(hi-lo>1000){
          const m=(lo+hi)/2;
          if(diff(lon(bodies[0],m),lon(bodies[1],m))*a>0) lo=m;
          else hi=m;
        }
        list.push({type:'pair',at:Math.round((lo+hi)/2),bodies});
      }
      before=after;
    }
    return list;
  }

  function catalogue(year){
    if(!catalogues.has(year)){
      const rows=[...eclipses(year,'solar'),...eclipses(year,'lunar'),...conjunctions(year)];
      if(catalogues.size>=4) catalogues.delete(catalogues.keys().next().value);
      catalogues.set(year,rows.sort((a,b)=>a.at-b.at));
    }
    return catalogues.get(year);
  }

  function geometry(entry,obs){
    const {at,type,event}=entry;
    if(type==='pair') return {bodies:entry.bodies,peak:at,start:at-day,end:at+day,contacts:[['peak',at]]};
    const solar=type==='solar';
    const contacts=[];
    let peak,kind;
    if(solar){
      const local=A.SearchLocalSolarEclipse(dateOf(at-day),obs);
      // The next eclipse at this site can be many years later!
      if(Math.abs(local.peak.time.date-at)>day) return null;
      kind=local.kind;
      peak=+local.peak.time.date;
      contacts.push(['start',+local.partial_begin.time.date]);
      if(local.total_begin) contacts.push([kind,+local.total_begin.time.date]);
      contacts.push(['peak',peak]);
      if(local.total_end) contacts.push([kind+'End',+local.total_end.time.date]);
      contacts.push(['end',+local.partial_end.time.date]);
    }else{
      kind=event.kind;
      peak=at;
      contacts.push(['peak',peak]);
      // Lunar semi-durations are in minutes on both sides of greatest eclipse.
      for(const [name,duration] of [['total',event.sd_total],['partial',event.sd_partial],['penumbral',event.sd_penum]]){
        if(!duration) continue;
        contacts.unshift([name,peak-duration*minute]);
        contacts.push([name+'End',peak+duration*minute]);
      }
    }
    return {bodies:[solar?'Sun':'Moon'],kind,peak,contacts,start:contacts[0][1],end:contacts.at(-1)[1]};
  }

  function sample(view,at,obs,mask=zero){
    const date=dateOf(at);
    const points=view.bodies.map(id=>bodyHorizon(A,id,date,obs));
    const visible=points.every(p=>p.alt>mask(p.az,obs));
    const dark=view.type!=='pair'||bodyHorizon(A,'Sun',date,obs,null).alt<=-6;
    return {at,points,visible,dark,ok:visible && dark};
  }

  function localView(entry,obs,mask=zero){
    const fields=geometry(entry,obs);
    if(!fields) return {type:entry.type,peak:entry.at,windows:[],contacts:[],best:null};
    const view={type:entry.type,...fields};
    const {start,peak,end,type,contacts}=view;
    const times=new Set(contacts.map(c=>c[1]));
    for(let at=start;at<end;at+=(type==='pair'?10:2)*minute) times.add(at);
    times.add(end);
    const samples=[...times].sort((a,b)=>a-b).map(at=>sample(view,at,obs,mask));
    const windows=[];
    let best=null, merit=-Infinity, open=null, previous;
    for(const row of samples){
      // Refine rise, set, twilight and user-specified obstructions to <1 s.
      if(previous && previous.ok!==row.ok){
        let lo=previous.at, hi=row.at;
        while(hi-lo>1000){
          const mid=(lo+hi)/2;
          if(sample(view,mid,obs,mask).ok===row.ok) hi=mid;
          else lo=mid;
        }
        if(row.ok) open=hi;
        else { windows.push({start:open,end:lo}); open=null; }
      }else if(!previous && row.ok) open=row.at;
      if(row.ok){
        const score=type==='pair' ? Math.min(...row.points.map(p=>p.alt))-10*Math.abs(row.at-peak)/day :
          -Math.abs(row.at-peak);
        if(score>merit){best=row;merit=score;}
      }
      previous=row;
    }
    if(open!==null) windows.push({start:open,end});
    // If only a weaker phase clears the horizon, never promise totality.
    if(best && type!=='pair'){
      view.kind='partial';
      for(const phase of ['penumbral','partial','annular','total']){
        const a=contacts.find(c=>c[0]===phase), b=contacts.find(c=>c[0]===phase+'End');
        if(a && b && windows.some(w=>w.start<b[1] && w.end>a[1])) view.kind=phase;
      }
    }
    return {...view,windows,best,samples};
  }

  function match(entry,iso){
    if(!iso) return false;
    const type=iso==='2027-05-07T18:44Z'?'pair':null;
    return (!type || entry.type===type) && Math.abs(entry.at-Date.parse(iso))<12*3600000;
  }
  if(node){module.exports={catalogue,localView,sample,match};return;}

  const words={
    hu:{
      solar:'Napfogyatkozás',lunar:'Holdfogyatkozás',pair:'Bolygóegyüttállás',peak:'A jelenség csúcsa',
      total:'Teljes',partial:'Részleges',annular:'Gyűrűs',penumbral:'Félárnyékos',
      available:'Innen derült időben megfigyelhető',absent:'Erről a helyről nem látható.',
      missed:'Az együttállás körüli 24 órában nincs olyan sötétebb időszak, amikor mindkét bolygó látható.',
      safety:'A Napot csak megfelelő napfogyatkozás-néző szemüveggel figyeld! A napszemüveg nem véd. A lejátszás időpontjai becslések.',
      faint:'A Föld árnyékának halvány külső része alig észrevehetően sötétítheti el a Holdat.',
      geometry:'A bolygók csak az égbolton kerülnek egymás közelébe. A fokérték a látszólagos távolságukat jelzi.',
      replay:'A jelenség lejátszása',pause:'Szünet',compare:'Ugyanez más helyekről',save:'Mentés naptárba',
      guide:'A kiemelt szakaszok a megfigyelési időszakok. A becslés a látóhatárt és a beállított takarást figyeli, a felhőzetet nem.'
    },
    en:{
      solar:'Solar eclipse',lunar:'Lunar eclipse',pair:'Planetary conjunction',peak:'Event peak',
      total:'Total',partial:'Partial',annular:'Annular',penumbral:'Penumbral',
      available:'Visible from here in clear skies',absent:'Not visible from this location.',
      missed:'There is no dark enough interval with both planets in view within 24 hours of the conjunction.',
      safety:'Use proper eclipse glasses to view the Sun. Sunglasses are unsafe. Playback times are estimates.',
      faint:'The faint outer part of Earth’s shadow can dim the Moon almost imperceptibly.',
      geometry:'The planets appear close only in the sky. The angle in degrees is their apparent separation.',
      replay:'Play the event',pause:'Pause',compare:'The same event elsewhere',save:'Add to calendar',
      guide:'Highlighted sections are viewing windows. The estimate considers the horizon and your obstructions, but not clouds.'
    },
    de:{
      solar:'Sonnenfinsternis',lunar:'Mondfinsternis',pair:'Planetenkonjunktion',peak:'Höhepunkt',
      total:'Total',partial:'Partiell',annular:'Ringförmig',penumbral:'Halbschatten',
      available:'Von hier aus bei klarem Himmel sichtbar',absent:'Von diesem Ort aus nicht sichtbar.',
      missed:'Innerhalb von 24 Stunden vor oder nach der Konjunktion sind bei ausreichender Dunkelheit nie beide Planeten zu sehen.',
      safety:'Beobachte die Sonne nur mit geeigneter Sonnenfinsternisbrille! Eine Sonnenbrille schützt nicht. Die Zeiten sind Schätzungen.',
      faint:'Der schwache äußere Teil des Erdschattens kann den Mond fast unmerklich verdunkeln.',
      geometry:'Die Planeten erscheinen nur am Himmel nahe beieinander. Der Winkel in Grad zeigt ihren scheinbaren Abstand.',
      replay:'Ereignis abspielen',pause:'Pause',compare:'Dasselbe Ereignis an anderen Orten',save:'In den Kalender eintragen',
      guide:'Die hervorgehobenen Abschnitte zeigen die Beobachtungszeiten. Horizont und Hindernisse werden berücksichtigt, Wolken nicht.'
    }
  };
  const NASA='https://science.nasa.gov/eclipses/safety/';
  const ENGINE='https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md';
  const path='https://eclipse.gsfc.nasa.gov/SEgoogle/SEgoogle2001/SE2027Aug02Tgoogle.html';
  const planetName=id=>t('planet_'+id.toLowerCase());
  const title=(e,L)=>e.type==='pair'?e.bodies.map(planetName).join(' · ')+' – '+L.pair:L[e.type];
  const clock=at=>dateOf(at).toLocaleString(localeTag(),{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:TZ});
  const bearing=p=>observing.bearing(p.az)+' · '+p.alt.toLocaleString(localeTag(),{maximumFractionDigits:1})+'°';
  function headline(view,L){
    if(!view.best) return view.type==='pair'?L.missed:L.absent;
    const first=view.best.points[0];
    const visible=view.windows.find(w=>w.start<=view.best.at && view.best.at<=w.end);
    // At moonset the global peak can be hours after the brief local window.
    const when=view.type!=='pair' && visible && view.best.at!==view.peak ?
      clock(visible.start)+' – '+clock(visible.end):clock(view.best.at);
    return [view.kind && L[view.kind],L.available,when,bearing(first)].filter(Boolean).join(' · ');
  }
  const previousViews=new Map();
  if(typeof window.addEventListener==='function') window.addEventListener('horizonchange',()=>previousViews.clear());
  function summary([iso,type],obs){
    if(!A || (type!=='e' && iso!=='2027-05-07T18:44Z')) return null;
    const entry=catalogue(dateOf(iso).getUTCFullYear()).find(e=>match(e,iso) && (type==='e')===(e.type!=='pair'));
    if(!entry) return null;
    const L=SkyLab.words('events')||words.en;
    const key=[entry.at,obs.latitude,obs.longitude,obs.height].join('/');
    if(!previousViews.has(key)){
      if(previousViews.size>=16) previousViews.clear();
      previousViews.set(key,localView(entry,obs,SkyLab.mask));
    }
    const view=previousViews.get(key);
    const safety=entry.type==='solar' && view.best ? ' '+L.safety : '';
    return {title:title(entry,L),text:headline(view,L)+safety,date:dateOf(view.peak)};
  }

  // DOM nodes are built with textContent, including names coming from the UI.
  function put(parent,tag,text='',cls=''){
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  }
  function link(parent,href,text){
    const a=put(parent,'a',text);
    a.href=href;a.target='_blank';a.rel='noopener noreferrer';
  }
  function button(parent,text,action,cls=''){
    const el=put(parent,'button',text,cls);
    el.type='button';el.onclick=action;
    return el;
  }

  // North-up close-up, independent of the contact calculations. Project the
  // second centre onto the tangent plane of the first centre. For a lunar
  // eclipse the shadow centre is the anti-solar direction as seen from Earth.
  function disc(canvas,view,at,obs){
    const c=canvas.getContext('2d'), time=dateOf(at), solar=view.type==='solar';
    const sun=A.Equator('Sun',time,obs,true,true);
    const moon=A.Equator('Moon',time,obs,true,true);
    const anchor=solar?sun:A.EquatorFromVector(A.GeoVector('Moon',time,true));
    const other=solar?moon:A.EquatorFromVector(A.GeoVector('Sun',time,true));
    const dra=(other.ra-anchor.ra+(solar?0:12))*A.HOUR2RAD;
    const d1=anchor.dec*A.DEG2RAD,d2=(solar?other.dec:-other.dec)*A.DEG2RAD;
    const rs=695700/(sun.dist*A.KM_PER_AU), rm=1737.4/((solar?moon:anchor).dist*A.KM_PER_AU);
    const radius=80, scale=radius/(solar?rs:rm);
    const x=110-scale*Math.cos(d2)*Math.sin(dra);
    const y=110-scale*(Math.cos(d1)*Math.sin(d2)-Math.sin(d1)*Math.cos(d2)*Math.cos(dra));
    c.clearRect(0,0,220,220);
    c.save();
    const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);};
    circle(110,110,radius);
    const light=c.createRadialGradient(100,92,0,110,110,radius);
    light.addColorStop(0,solar?'#fffbd2':'#eef1ff');
    light.addColorStop(1,solar?'#f7ad43':'#8c97b6');
    c.fillStyle=light;
    c.shadowBlur=22;c.shadowColor=solar?'#fcca6377':'#9dbfff57';
    c.fill();
    c.shadowBlur=0;
    c.clip();
    if(solar){
      circle(x,y,scale*rm);
      c.fillStyle='#080d1f';c.fill();
    }else{
      const re=6371/(anchor.dist*A.KM_PER_AU);
      const shadow=c.createRadialGradient(x,y,scale*(re-rs),x,y,scale*(re+rs));
      shadow.addColorStop(0,'#521e12ed');shadow.addColorStop(.24,'#1a132f99');shadow.addColorStop(1,'#11192f00');
      c.fillStyle=shadow;c.fillRect(0,0,220,220);
    }
    c.restore();
  }

  function chart(parent,view,obs,L){
    const panel=put(parent,'div','','lab-panel lab-event-chart');
    const pair=view.type==='pair';
    const graphic=put(panel,'div','',pair?'ev-pair':'ev-track');
    const disk=pair?null:put(graphic,'canvas');
    if(disk){disk.width=disk.height=220;disk.setAttribute('aria-hidden','true');}
    const plot=put(graphic,'div');
    const canvas=put(plot,'canvas');
    canvas.width=900;canvas.height=240;canvas.setAttribute('aria-hidden','true');
    const axis=put(plot,'div','','ev-axis');
    put(axis,'span',clock(view.start));put(axis,'span',clock(view.end));
    const nav=put(panel,'div','','lab-row');
    const slider=put(nav,'input');
    slider.type='range';slider.dir='ltr';slider.min=0;slider.max=10000;
    slider.setAttribute('aria-label',L.replay);
    const play=button(nav,L.replay,toggle);
    const readout=put(panel,'p');
    const marker=put(panel,'div','','lab-row');
    const total=view.end-view.start;
    const ratio=at=>(at-view.start)/total;
    const x=at=>55+830*ratio(at), y=alt=>120-1.17*alt;
    const colour=['#ffdb85','#8bd7ff'];
    function paint(row){
      const c=canvas.getContext('2d');
      c.clearRect(0,0,900,240);
      for(const win of view.windows){
        c.fillStyle='#69dcbd2e';c.fillRect(x(win.start),0,x(win.end)-x(win.start),240);
      }
      c.font='23px sans-serif';c.textAlign='right';c.textBaseline='middle';
      for(const alt of [75,0,-75]){
        c.fillStyle='#bdc6e1';c.fillText(alt+'°',49,y(alt));
        c.strokeStyle=alt===0?'#9babc9':'#364061';c.lineWidth=1.5;
        c.beginPath();c.moveTo(55,y(alt));c.lineTo(885,y(alt));c.stroke();
      }
      view.bodies.forEach((_,i)=>{
        c.strokeStyle=colour[i];c.lineWidth=4;c.beginPath();
        view.samples.forEach(s=>c.lineTo(x(s.at),y(s.points[i].alt)));
        c.stroke();
        c.fillStyle=colour[i];c.beginPath();c.arc(x(row.at),y(row.points[i].alt),8,0,Math.PI*2);c.fill();
      });
      c.strokeStyle='#fff';c.lineWidth=2;
      c.beginPath();c.moveTo(x(row.at),0);c.lineTo(x(row.at),240);c.stroke();
      if(disk) disc(disk,view,row.at,obs);
    }
    function seek(at){
      const row=sample(view,at,obs,SkyLab.mask);
      slider.value=ratio(at)*10000;
      let text=clock(at)+' · '+row.points.map((p,i)=>(pair?planetName(view.bodies[i])+' ':'')+bearing(p)).join(' / ');
      if(pair){
        const angle=A.AngleBetween(...view.bodies.map(id=>A.Equator(id,dateOf(at),obs,true,true).vec));
        text+=' · ↔ '+angle.toLocaleString(localeTag(),{maximumFractionDigits:2})+'°';
      }
      if(!row.ok) text+=' · '+(!row.dark?t('plan_bright'):L.absent);
      readout.textContent=text;slider.setAttribute('aria-valuetext',text);
      paint(row);
    }
    let timer;
    function stop(){
      clearInterval(timer);timer=null;
      play.textContent=L.replay;
    }
    function toggle(){
      if(timer) return stop();
      let progress=+slider.value;
      if(progress>=10000 || play.dataset.first!=='done') progress=0;
      play.dataset.first='done';play.textContent=L.pause;
      timer=setInterval(()=>{
        progress=Math.min(10000,progress+50);
        seek(view.start+total*progress/10000);
        if(progress===10000) stop();
      },55);
    }
    slider.oninput=()=>{stop();play.dataset.first='done';seek(view.start+total*slider.value/10000);};
    const labels={start:t('iss_col_start'),end:t('iss_col_end'),peak:L.peak};
    for(const [key,at] of view.contacts){
      const name=labels[key]||L[key.replace('End','')]+' · '+t(key.endsWith('End')?'iss_col_end':'iss_col_start');
      const p=sample(view,at,obs,SkyLab.mask);
      const el=button(marker,name+' · '+clock(at),()=>{stop();seek(at);});
      if(!p.ok) el.classList.add('ev-dim');
    }
    seek(view.best?.at??view.peak);
    put(panel,'small',L.guide,'lab-note');
    return stop;
  }

  function show(root,L,ctx){
    let stop=()=>{};
    const initial=typeof ctx.data==='string' && Number.isFinite(Date.parse(ctx.data))?dateOf(ctx.data):ctx.date;
    const year=initial.getUTCFullYear();
    const line=put(root,'div','','lab-row');
    const years=put(line,'select');
    years.setAttribute('aria-label',t('choose_date'));
    for(let n=year-2;n<=year+5;n++) years.add(new Option(String(n),String(n),false,n===year));
    const select=put(line,'select','','ev-select');select.setAttribute('aria-label',t('lbl_events'));
    const output=put(root,'div','','ev-output');
    function list(iso){
      select.replaceChildren();
      const items=catalogue(+years.value);
      let index=items.findIndex(e=>match(e,iso));
      if(index<0) index=items.findIndex(e=>e.at>=+initial);
      if(index<0 && +years.value===year && !iso){years.value=String(year+1);return list();}
      items.forEach((e,i)=>{
        const date=dateOf(e.at).toLocaleDateString(ctx.tag,{day:'numeric',month:'short',timeZone:ctx.zone});
        select.add(new Option(date+' · '+title(e,L),String(i),false,i===index));
      });
      render();
    }

    function render(){
      stop();output.replaceChildren();
      const e=catalogue(+years.value)[+select.value];
      const view=localView(e,ctx.obs,SkyLab.mask);
      const heading=title(e,L);
      put(output,'p',headline(view,L),'lab-answer');
      if(e.type==='solar'){
        const safety=put(output,'p',L.safety+' ','ev-safety');
        link(safety,NASA,'NASA ↗');
      }
      if(e.type==='pair') put(output,'p',L.geometry);
      if(view.kind==='penumbral' && view.best) put(output,'p',L.faint);
      if(view.samples) stop=chart(output,view,ctx.obs,L);
      for(const interval of view.windows){
        if(interval.end<=interval.start) continue;
        const row=put(output,'div','','lab-row ev-window');
        put(row,'b',clock(interval.start)+' – '+clock(interval.end));
        button(row,L.save,()=>SkyLab.ics({
          title:heading,start:dateOf(interval.start),end:dateOf(interval.end),
          description:headline(view,L)+(e.type==='solar'?' '+L.safety+' '+NASA:'')
        }));
      }
      if(view.best && e.type!=='solar') button(output,t('plan_map'),()=>SkyLab.map(dateOf(view.best.at),view.bodies[0]),'primary');
      if(e.type==='solar' && dateOf(e.at).toISOString().startsWith('2027-08-02')){
        put(output,'h3',L.compare);
        const compare=put(output,'div','','lab-grid');
        for(const [name,lat,lon,tz] of [['Luxor',25.6872,32.6396,'Africa/Cairo'],['Budapest',47.4979,19.0402,'Europe/Budapest'],['Tokyo',35.6762,139.6503,'Asia/Tokyo']]){
          const local=localView(e,new A.Observer(lat,lon,0));
          const cell=put(compare,'div','','lab-panel ev-comparison');
          put(cell,'b',name);
          put(cell,'span',local.best?L[local.kind]+' · '+dateOf(local.peak).toLocaleTimeString(ctx.tag,{timeZone:tz,hour:'2-digit',minute:'2-digit'}):L.absent);
        }
        link(output,path,'NASA · 2027 ↗');
      }
      const sources=put(output,'small',ctx.zone+' · ','lab-note');
      link(sources,ENGINE,'Astronomy Engine ↗');
    }
    years.onchange=()=>list(null);select.onchange=render;
    list(ctx.data);
    return ()=>stop();
  }
  window.skyEvents={summary};
  SkyLab.register('events',words,show);
})();
