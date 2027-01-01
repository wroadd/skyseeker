/* Civil nights are bounded by local noon. Each candidate uses its own
   observing site, sky rotation, obstructions and weather coverage. */
(()=>{
  'use strict';
  SkyLab.register('tour',{
    hu:{duration:'Mennyi időd van?',start:'Indulj innen',reach:'Kinyújtott karral az öklöd szélessége körülbelül 10°. Kövesd a türkiz vonalat a célpontig.',next:'Következő állomás',back:'Előző állomás',test:'Próba feliratok nélkül',show:'Mutasd a megoldást',ask:'Két óra múlva magasabban vagy alacsonyabban lesz?',why:'Ahogy a Föld forog, más irányból látjuk az eget. Figyeld meg a magasság változását!',read:'Felolvasás',stop:'Leállítás',short:'Kevés célpont látszik, így a séta rövidebb.',voice:'Ehhez a nyelvhez nincs helyi felolvasóhang.',again:'Újrakezdés'},
    en:{duration:'How much time do you have?',start:'Start here',reach:'Your fist at arm’s length spans about 10°. Follow the turquoise line to the target.',next:'Next stop',back:'Previous stop',test:'Try without labels',show:'Reveal the answer',ask:'Will it be higher or lower in two hours?',why:'As Earth turns, our view of the sky changes. Watch how the altitude changes.',read:'Read aloud',stop:'Stop',short:'Few targets are visible, so this walk is shorter.',voice:'No local voice is available for this language.',again:'Start over'},
    de:{duration:'Wie viel Zeit hast du?',start:'Hier starten',reach:'Die Faust am ausgestreckten Arm entspricht etwa 10°. Folge der türkisfarbenen Linie zum Ziel.',next:'Nächste Station',back:'Vorige Station',test:'Ohne Beschriftung üben',show:'Lösung anzeigen',ask:'Steht das Objekt in zwei Stunden höher oder tiefer?',why:'Durch die Erdrotation ändert sich unser Blick auf den Himmel. Achte auf die Höhe.',read:'Vorlesen',stop:'Stopp',short:'Es sind nur wenige Ziele sichtbar. Die Tour ist deshalb kürzer.',voice:'Für diese Sprache ist keine lokale Stimme verfügbar.',again:'Neu beginnen'}
  },tour);
  SkyLab.register('week',{
    hu:{save:'Hely mentése',remove:'Eltávolítás',compare:'Mentett helyek összehasonlítása',sites:'Legfeljebb négy helyet menthetsz ezen az eszközön. A térképen válassz másik helyet, majd nyisd meg ismét a heti tervezőt.',privacy:'Az összehasonlításhoz a mentett helyek koordinátáit is elküldjük az időjárási szolgáltatóknak.',best:'Ajánlott időszak',clear:'A felhőzet nem ismert',sky:'Csillagászati feltételek',method:'Az égitest legalább 15 fok magasan legyen, és a berajzolt akadályok se takarják. A Napnak legalább 6 fokkal a látóhatár alatt kell lennie. A magasabb célpont és a sötétebb ég előny.',pick:'A 15 perces időszakok közül először a friss előrejelzésűeket vetjük össze. Minél több a felhő, annál rosszabb az értékelés. Ha nincs előrejelzés, csak az égi helyzet alapján választunk.',failed:'Ezen az eszközön nem sikerült menteni a helyet.'},
    en:{save:'Save this place',remove:'Remove',compare:'Compare saved places',sites:'Save up to four places on this device. Choose another place on the map, then reopen the weekly planner.',privacy:'For the comparison we also send the coordinates of saved places to weather providers.',best:'Suggested time',clear:'Cloud cover is unknown',sky:'Astronomical conditions',method:'We look for objects at least 15° high and above your skyline when the Sun is at least 6° below the horizon. Higher targets and darker skies are better.',pick:'We first compare 15-minute periods with fresh forecasts. More cloud lowers the score. Without forecasts we use only the sky positions.',failed:'Could not save this place on your device.'},
    de:{save:'Ort speichern',remove:'Entfernen',compare:'Gespeicherte Orte vergleichen',sites:'Speichere bis zu vier Orte auf diesem Gerät. Wähle auf der Karte einen anderen Ort und öffne den Wochenplaner erneut.',privacy:'Für den Vergleich übermitteln wir auch die Koordinaten der gespeicherten Orte an die Wetterdienste.',best:'Empfohlene Zeit',clear:'Bewölkung unbekannt',sky:'Astronomische Bedingungen',method:'Wir suchen Objekte mindestens 15° hoch und oberhalb deiner Horizontlinie, wenn die Sonne mindestens 6° unter dem Horizont steht. Höhere Ziele und dunklerer Himmel sind günstiger.',pick:'Zuerst vergleichen wir 15-Minuten-Zeiträume mit aktuellen Vorhersagen. Mehr Wolken verringern die Wertung. Ohne Vorhersagen zählt nur die Stellung der Himmelskörper.',failed:'Der Ort konnte auf diesem Gerät nicht gespeichert werden.'}
  },week);

  const minute=60000, step=15*minute;
  const {put,button}=SkyLab;
  function reference(parent){
    const link=put(parent,'a','Astronomy Engine');
    link.href='https://github.com/cosinekitty/astronomy';
    link.target='_blank';link.rel='noopener noreferrer';
  }
  function objects(){
    const d=skyChart.text();
    const bodies=['Moon','Mercury','Venus','Mars','Jupiter','Saturn'].map((id,i)=>({
      id,name:i?t('planet_'+id.toLowerCase()):d.moon,color:['#fff8e4','#dfd0ba','#ffe9af','#ffa38a','#ffcd9c','#f7d890'][i]
    }));
    const stars=skyStars.filter(row=>row[3]).map(row=>skyChart.starObject(Astronomy,row));
    const pole=stars.find(p=>p.id==='Polaris');
    if(pole)pole.name=d.polaris;
    return bodies.concat(stars);
  }
  function position(o,date,obs,rotation){
    if(o.vector)return {...o,...skyChart.starHorizon(Astronomy,o.vector,rotation||Astronomy.Rotation_EQJ_HOR(date,obs))};
    const light=Astronomy.Illumination(o.id,date);
    return {...o,...skyChart.bodyHorizon(Astronomy,o.id,date,obs),mag:light.mag,lit:light.phase_fraction};
  }
  const sun=(date,obs)=>skyChart.bodyHorizon(Astronomy,'Sun',date,obs,null).alt;
  const visible=(p,obs)=>p.alt>=15 && p.alt>SkyLab.mask(p.az,obs) && p.mag<=5 && (p.id!=='Moon'||p.lit>=.03);
  const direction=p=>tf('plan_see',{dir:observing.bearing(p.az),alt:Math.round(p.alt)});
  const localYear=(date,zone)=>date.toLocaleDateString('sv-SE',{year:'numeric',timeZone:zone});
  function dateLabel(date,zone,showYear=false){
    return date.toLocaleDateString(localeTag(),{weekday:'long',month:'long',day:'numeric',
      year:showYear?'numeric':undefined,timeZone:zone});
  }
  function startDay(ctx,zone){
    const day=ctx.date.toLocaleDateString('sv-SE',{timeZone:zone});
    return skyExplorer.live() && ctx.date<zonePicker.atHour(day,7,zone) && sun(ctx.date,ctx.obs)<=-6 ?
      skyExplorer.shiftDay(day,-1) : day;
  }
  // The target must clear the skyline for the stop, not only at the start.
  function tourSlots(list,ctx,duration){
    const {obs,zone}=ctx;
    const day=startDay(ctx,zone);
    const noon=+zonePicker.atHour(day,12,zone);
    const end=+zonePicker.atHour(skyExplorer.shiftDay(day,1),12,zone);
    const now=Date.now();
    const start=end<=now?noon:Math.max(noon,Math.ceil(now/minute)*minute);
    const count=duration===10?3:duration===20?4:6;
    const pool=list.filter(o=>!o.vector||o.mag<=2);
    const candidates=[];
    for(let at=start;at+minute*duration<=end;at+=step){
      const date=new Date(at), dark=-sun(date,obs);
      if(dark<6) continue;
      const cloud=observing.cloudAt(observing.currentClouds(),date)?.cover;
      const rank=Math.min(13,dark)-(at-start)/36e5*2-(cloud??40)*.22;
      candidates.push({at,rank});
    }
    let slots=[];
    for(const {at} of candidates.sort((a,b)=>b.rank-a.rank)){
      const trial=[];
      const used=new Set();
      for(let i=0;i<count;i++){
        const date=new Date(at+Math.floor(i*duration/count)*minute);
        const until=new Date(at+Math.floor((i+1)*duration/count)*minute);
        if(sun(date,obs)>-6||sun(until,obs)>-6)break;
        const rotation=Astronomy.Rotation_EQJ_HOR(date,obs);
        const choices=pool.map(o=>position(o,date,obs,rotation)).filter(p=>visible(p,obs) &&
          visible(position(p,until,obs),obs) && visible(position(p,new Date((+date + +until)/2),obs),obs));
        // Start at a recognisable pattern. Include a planet if one is in view.
        const inPattern=p=>skyChart.patterns.some(group=>group.some(line=>line.includes(p.id)));
        const score=p=>Math.min(p.alt,68)*.48 - Math.max(-3,p.mag)*5 +
          (i===0 && inPattern(p)?55:0)+(i===1 && !p.vector && p.id!=='Moon'?50:0);
        choices.sort((a,b)=>score(b)-score(a));
        const obj=choices.find(p=>!used.has(p.id));
        if(!obj)break;
        used.add(obj.id);trial.push({date,until,choices,obj});
      }
      if(trial.length>slots.length) slots=trial;
      if(slots.length===count)break;
    }
    return {slots,count};
  }
  function anchor(points,p,obs){
    const dist=q=>{
      const r=Math.PI/180;
      const dot=Math.sin(p.alt*r)*Math.sin(q.alt*r)+Math.cos(p.alt*r)*Math.cos(q.alt*r)*Math.cos((p.az-q.az)*r);
      return Math.acos(Math.max(-1,Math.min(1,dot)))/r;
    };
    const nearby=points.filter(q=>q.vector && q.alt>=10 && q.alt>SkyLab.mask(q.az,obs));
    const refs=[];
    skyChart.patterns.forEach((g,i)=>{
      const group=nearby.filter(q=>g.some(line=>line.includes(q.id)));
      if(group.length>=3) for(const q of group)if(q.id!==p.id)refs.push({q,i,angle:dist(q)});
    });
    if(!refs.length)for(const q of nearby)if(q.id!==p.id && q.mag<2)refs.push({q,i:-1,angle:dist(q)});
    const score=a=>a.angle+Math.max(a.q.mag,0)*5;
    return refs.sort((a,b)=>score(a)-score(b))[0];
  }
  function tour(root,L,ctx){
    const list=objects(),d=skyChart.text(),W=SkyLab.words('week');
    const bar=put(root,'div','','lab-row tour-length');
    put(bar,'strong',L.duration);
    const choices=[10,20,45].map(n=>button(bar,new Intl.NumberFormat(ctx.tag,{style:'unit',unit:'minute',unitDisplay:'long'}).format(n),()=>generate(n)));
    const pane=put(root,'div');
    let slots,index,short,hide,resize,speaking,say;
    const synth=window.speechSynthesis;
    function stopSpeech(){
      if(!speaking)return;
      speaking=null;
      synth.cancel();
      say.textContent=L.read;
    }
    function cleanup(){
      resize?.disconnect();
      stopSpeech();
    }
    function generate(n){
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String([10,20,45][i]===n)));
      const plan=tourSlots(list,ctx,n);
      slots=plan.slots;short=slots.length<plan.count;
      index=0;hide=false;
      render();
    }
    function render(focus){
      cleanup();pane.replaceChildren();
      if(!slots.length){
        put(pane,'p',t('plan_low')+' · '+t('plan_try'),'lab-answer');
        put(pane,'p',W.method);return;
      }
      if(short)put(pane,'p',L.short,'lab-note');
      const {date,until,obj,choices}=slots[index];
      if(+until<=Date.now())put(pane,'p',t('plan_past'),'lab-note');
      const rotation=Astronomy.Rotation_EQJ_HOR(date,ctx.obs);
      const points=list.map(o=>position(o,date,ctx.obs,rotation));
      const ref=anchor(points,obj,ctx.obs);
      const area=put(pane,'div','','tour-stage');
      const figure=put(area,'figure');
      const canvas=put(figure,'canvas');
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',d.diagram);
      function redraw(){
        const track=ref && !hide?[ref.q,obj]:[];
        const markers=hide?points.map(p=>({...p,name:null,color:null})):
          points.map(p=>p===ref?.q?{...p,color:'#7bf4db',guide:true}:p);
        skyChart.draw(canvas,markers,!hide,hide?null:obj.id,sun(date,ctx.obs)<-18?2:1,track,
          window.siteHorizon?.profile(ctx.loc.lat,ctx.loc.lon));
      }
      const main=put(area,'div');
      const time=put(main,'time',(index+1)+' / '+slots.length+' · '+dateLabel(date,ctx.zone)+' · '+fmtT(date)+'–'+fmtT(until),'tour-time');
      time.dateTime=date.toISOString();
      const heading=put(main,'h3',hide?L.test:obj.name);
      heading.tabIndex=-1;
      if(focus===true)heading.focus({preventScroll:true});
      const hint=put(main,'p',direction(obj),'lab-answer');
      if(hide){
        // A self-test can be completed on paper or with the reveal button.
        // Touch users can also pick the point on the unlabelled chart.
        canvas.style.cursor='crosshair';
        const feedback=put(main,'p',d.object,'tour-feedback');
        feedback.setAttribute('role','status');
        canvas.onclick=ev=>{
          const box=canvas.getBoundingClientRect(),r=box.width/2;
          const pt=skyChart.project(obj.alt,obj.az,r-23);
          const distance=Math.hypot(ev.clientX-box.left-r-pt.x,ev.clientY-box.top-r-pt.y);
          const words=SkyLab.words('class');
          feedback.textContent=distance<Math.max(12,r*.067)?words.right+' · '+obj.name:words.again;
        };
      }
      let narration=hint.textContent;
      if(!hide && ref){
        const label=[L.start, d.patterns[ref.i],ref.q.name].filter(Boolean).join(' · ');
        put(main,'strong',label);
        put(main,'p',direction(ref.q)+' → '+Math.round(ref.angle)+'° · '+obj.name);
        put(main,'p',L.reach,'lab-note');
        narration=label+'. '+direction(ref.q)+' '+L.reach+' '+obj.name+'. '+narration;
      }
      const buttons=put(main,'div','','lab-row');
      button(buttons,hide?L.show:L.test,()=>{hide=!hide;render('test');},'tour-test');
      if(focus==='test')buttons.firstChild.focus({preventScroll:true});
      if(!hide){
        // Keep the walk in place under the native map dialog. Focusing the
        // opener also gives touch browsers a restoration target on close.
        const map=button(buttons,t('plan_map'),()=>{
          stopSpeech();
          map.focus({preventScroll:true});
          window.openSkyMap(date,obj.id);
        },'tour-map');
        map.setAttribute('aria-haspopup','dialog');
        if(synth && window.SpeechSynthesisUtterance){
          say=button(buttons,L.read,()=>{
            if(speaking)return stopSpeech();
            const lang=ctx.tag.split('-')[0];
            const voice=synth.getVoices().find(v=>v.localService && v.lang.split(/[-_]/)[0]===lang);
            if(!voice){message.textContent=L.voice;return;}
            const u=new SpeechSynthesisUtterance(narration+' '+L.ask);
            u.lang=voice.lang;u.voice=voice;
            u.onend=u.onerror=ev=>{
              if(speaking!==u)return;
              speaking=null;say.textContent=L.read;
              if(ev.type==='error')message.textContent=L.voice;
            };
            speaking=u;say.textContent=L.stop;message.textContent='';synth.speak(u);
          },'tour-speak');
          const message=put(buttons,'small');message.setAttribute('role','status');
        }
      }
      const detail=put(main,'details');
      put(detail,'summary',L.ask);
      const later=position(obj,new Date(+date+120*minute),ctx.obs);
      const diff=later.alt-obj.alt;
      put(detail,'p',(Math.abs(diff)<1?d.steady:diff>0?d.upward:d.downward)+' '+Math.round(obj.alt)+'° → '+Math.round(later.alt)+'°');
      put(detail,'p',L.why,'lab-note');
      const cloud=put(figure,'figcaption');
      function weather(){
        if(!cloud.isConnected)return;
        const row=observing.cloudAt(observing.currentClouds(),date);
        cloud.textContent=row?t('plan_weather')+' '+observing.cloudLabel(row)+(row.cover>=75?' · '+t('plan_cloudy'):''):W.clear;
      }
      weather();
      if(!observing.currentClouds())observing.clouds().then(weather,weather);
      const nav=put(pane,'div','','lab-row tour-nav');
      button(nav,L.back,()=>{index--;hide=false;render(true);}).disabled=!index;
      const other=choices.filter(p=>!slots.some((s,j)=>j!==index && s.obj.id===p.id));
      button(nav,d.alternative,()=>{
        slots[index].obj=other[(other.indexOf(obj)+1)%other.length];hide=false;render(true);
      },'tour-alt').disabled=other.length<=1;
      button(nav,index===slots.length-1?L.again:L.next,()=>{
        index=(index+1)%slots.length;hide=false;render(true);
      },'primary tour-next');
      const info=put(pane,'details');
      put(info,'summary',t('plan_more'));put(info,'p',d.guide);put(info,'p',W.method);
      reference(info);
      redraw();resize=new ResizeObserver(redraw);resize.observe(canvas);
    }
    generate(10);
    return cleanup;
  }


  const key='skyseeker.week.sites.v1';
  function loadSites(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      return data.filter(p=>p && typeof p.name==='string' && p.name.length<=160 &&
        Number.isFinite(p.lat) && Math.abs(p.lat)<=90 && Number.isFinite(p.lon) && Math.abs(p.lon)<=180 &&
        Number.isFinite(p.elev) && Math.abs(p.elev)<20000 && typeof p.zone==='string' && zonePicker.validHint(p.zone)).slice(0,4);
    }catch{return [];}
  }
  function same(a,b){return a.lat===b.lat && a.lon===b.lon;}
  // Cache only geometry. Time and weather must be checked again even for a
  // manual date, a cached target, or a tab that has just come back into view.
  function series(target,obs,site,day){
    const zone=site.zone;
    const samples=[];
    for(let i=0;i<7;i++){
      const evening=zonePicker.atHour(skyExplorer.shiftDay(day,i),12,zone);
      const end=zonePicker.atHour(skyExplorer.shiftDay(day,i+1),12,zone);
      const slots=[];
      let prev=null;
      for(let ms=+evening;ms<=+end;ms+=step){
        const date=new Date(ms),solar=sun(date,obs);
        let point=null;
        if(solar<=-6){
          const p=position(target,date,obs);
          if(visible(p,obs))point={...p,date,solar};
        }
        if(prev && point){
          const mid=new Date(ms-step/2),p=position(target,mid,obs);
          const dark=-sun(mid,obs);
          if(visible(p,obs) && dark>=6){
            slots.push({...prev,end:date,altitude:p.alt,sky:p.alt*.6+Math.min(18,dark)});
          }
        }
        prev=point;
      }
      samples.push({site,evening,end,slots});
    }
    return samples;
  }
  function prefer(a,b){
    if(!a)return b;
    if(!b)return a;
    if((a.cover===undefined)!==(b.cover===undefined))return a.cover===undefined?b:a;
    return a.score>=b.score?a:b;
  }
  function choose(night,rows,now){
    let best=null,history=null;
    for(const slot of night.slots){
      if(+slot.date<now){
        if(+slot.end<=now && (!history || slot.sky>history.sky))history=slot;
        continue;
      }
      const start=observing.cloudAt(rows,slot.date),last=observing.cloudAt(rows,+slot.end-1);
      const cover=start && last ? Math.max(start.cover,last.cover) : undefined;
      const score=slot.sky-(cover||0)*.82;
      best=prefer(best,{...slot,site:night.site,cover,score});
    }
    return {best,history};
  }
  function week(root,L,ctx){
    const current={lat:ctx.loc.lat,lon:ctx.loc.lon,name:displayPlaceName(ctx.loc).slice(0,160),elev:ctx.loc.elev||0,zone:ctx.zone};
    let pins=loadSites(), comparing=false, run=0, timer;
    const cache=new Map(), weather=new Map(), pending=new Set();
    const list=objects().filter(o=>!o.vector || o.mag<=2);
    const bar=put(root,'div','','lab-row');
    const select=put(put(bar,'label',t('plan_target')),'select');
    select.className='week-target';
    for(const obj of list)select.append(new Option(obj.name,obj.id));
    const suggested=document.getElementById('plan')?.dataset.target;
    select.value=list.some(o=>o.id===suggested)?suggested:'Jupiter';
    const compare=button(bar,L.compare,()=>{comparing=!comparing;controls();refresh();},'week-compare');
    const saved=put(root,'details');
    put(saved,'summary',t('loc_modal_title'));
    const controlsRoot=put(saved,'div');
    const error=put(saved,'p','','lab-note');error.setAttribute('role','status');
    put(saved,'p',L.sites,'lab-note');
    button(saved,t('loc_edit_aria'),()=>{SkyLab.close();document.getElementById('loc-edit').click();});
    const notice=put(root,'p',L.privacy,'lab-note');
    const answer=put(root,'div','','lab-answer week-best');
    answer.setAttribute('role','status');
    const output=put(root,'div');
    const help=put(root,'details');
    put(help,'summary',t('plan_rule'));
    for(const line of [L.method,L.pick,t('plan_cloud_note')])put(help,'p',line);
    reference(help);
    const save=button(bar,L.save,()=>persist([...pins,current]),'week-save');
    function persist(next){
      try{localStorage.setItem(key,JSON.stringify(next));}
      catch{error.textContent=L.failed;saved.open=true;return;}
      pins=next;error.textContent='';
      comparing=comparing && pins.some(p=>!same(p,current));
      controls();refresh();
    }
    function controls(){
      const others=pins.filter(p=>!same(p,current));
      compare.hidden=notice.hidden=!others.length;
      compare.setAttribute('aria-pressed',String(comparing));
      save.disabled=pins.length>=4 || pins.some(p=>same(p,current));
      controlsRoot.replaceChildren();
      for(const pin of pins){
        const row=put(controlsRoot,'div','','lab-row');
        put(row,'span',pin.name+' · '+pin.zone);
        button(row,L.remove,()=>persist(pins.filter(p=>p!==pin)),'week-remove');
      }
    }
    const sites=()=>comparing?[current,...pins.filter(p=>!same(p,current))]:[current];
    const siteKey=site=>[site.lat,site.lon,site.zone,site.elev].join('/');
    function rows(site){
      if(site===current)return observing.currentClouds();
      const f=weather.get(siteKey(site));
      return f?.state==='fresh' && f.valid>=Date.now()?f.rows:null;
    }
    function label(slot,showYear){
      const zone=slot.site.zone;
      const options={hour:'2-digit',minute:'2-digit',timeZone:zone};
      const fmt=new Intl.DateTimeFormat(ctx.tag,{...options,timeZoneName:'shortOffset'});
      const offset=ms=>fmt.formatToParts(ms).find(p=>p.type==='timeZoneName')?.value;
      // Disambiguate even a repeated quarter-hour wholly on one side of the change.
      if(offset(+slot.date-3*36e5)!==offset(+slot.end+3*36e5))options.timeZoneName='shortOffset';
      const start=slot.date.toLocaleTimeString(ctx.tag,options),end=slot.end.toLocaleTimeString(ctx.tag,options);
      const crossesYear=showYear && localYear(slot.date,zone)!==localYear(slot.end,zone);
      return dateLabel(slot.date,zone,showYear)+' · '+start+' – '+
        (crossesYear?dateLabel(slot.end,zone,true)+' · ':'')+end;
    }
    function cloud(slot){
      if(slot.cover!==undefined)return t('plan_weather')+' '+percentLabel(Math.round(slot.cover),' ');
      return pending.has(siteKey(slot.site))?t('plan_pending'):L.clear;
    }
    function actions(parent,slot){
      const box=put(parent,'div','','week-actions');
      button(box,SkyLab.words('menu').calendar,()=>{
        // A background browser can throttle timers. Never export a stale slot.
        if(+slot.date<Date.now()){draw();return;}
        SkyLab.ics({
          title:slot.name+' · '+SkyLab.words('menu').week, start:slot.date,end:slot.end,
          description:direction(slot)+' '+cloud(slot),location:slot.site.name
        });
      },'week-export');
      if(slot.site===current)button(box,t('plan_map'),()=>SkyLab.map(slot.date,slot.id),'week-map');
    }
    // A recommendation can move to another time within the same night.
    // Use the site's local noon as its identity, never a row index or a slot.
    const regions=new Map();
    function rememberFocus(){
      const active=document.activeElement;
      const key=[...regions.keys()].find(id=>regions.get(id).contains(active));
      if(!key)return;
      const action=['.week-map','.week-export','.week-now','a'].find(s=>active.matches(s));
      if(!action)return;
      const top=active.getBoundingClientRect().top;
      return ()=>{
        const area=regions.get(key);
        const next=area?.querySelector(action) || area?.querySelector('.week-map,.week-now');
        if(!next){select.focus();return;}
        next.focus({preventScroll:true});
        // Earlier rows can shrink when a start expires or a forecast arrives.
        root.closest('dialog').scrollTop+=next.getBoundingClientRect().top-top;
      };
    }
    function draw(){
      if(ctx.signal.aborted)return;
      const now=Date.now(),today=new Date(now),date=skyExplorer.live()?today:ctx.date;
      const target=list.find(o=>o.id===select.value);
      let winner=null, allPast=true, nextChange=now+minute;
      const plans=sites().map(site=>{
        const obs=new Astronomy.Observer(site.lat,site.lon,site.elev);
        return {site,obs,day:startDay({date,obs},site.zone)};
      });
      // Include the last dawn and neighbouring time zones in the year check.
      const years=new Set();
      for(const {day,site} of plans){
        years.add(day.slice(0,4));
        years.add(skyExplorer.shiftDay(day,7).slice(0,4));
        years.add(localYear(today,site.zone));
      }
      const showYear=years.size>1;
      const restore=rememberFocus();
      regions.clear();
      regions.set('best',answer);
      output.replaceChildren();
      for(const {site,obs,day} of plans){
        const id=siteKey(site);
        const key=target.id+'@'+id+'@'+day;
        if(!cache.has(key)){
          if(cache.size>=30)cache.clear();
          cache.set(key,series(target,obs,site,day));
        }
        const section=put(output,'section','','week-site');
        put(section,'h3',site.name);
        const sub=put(section,'p',site.zone.replaceAll('_',' '),'lab-note');
        regions.set(id,sub);
        const source=site===current?document.getElementById('plan-weather'):null;
        const provider=source && !source.hidden ? {name:source.textContent,about:source.href} : weather.get(id)?.provider;
        const available=rows(site);
        if(available && provider){
          sub.append(' · ');
          const link=put(sub,'a',provider.name);
          link.href=provider.about;link.target='_blank';link.rel='noopener noreferrer';
        }
        const grid=put(section,'div','','week-grid');
        for(const night of cache.get(key)){
          const {best,history}=choose(night,available,now);
          const row=put(grid,'article','','week-night');
          regions.set(id+'@'+(+night.evening),row);
          if(!best){
            const past=!!history || +night.end<=now;
            if(!past)allPast=false;
            row.dataset.state=past?'past':'unavailable';
            put(row,'b',history?label({...history,site},showYear):dateLabel(night.evening,site.zone,showYear));
            put(row,'span',t(past?'plan_past':'plan_low'),'lab-note');
            if(history && site===current){
              button(row,t('plan_map'),()=>SkyLab.map(history.date,history.id),'week-map');
            }
            continue;
          }
          nextChange=Math.min(nextChange,+best.date+1);
          winner=prefer(winner,best);
          row.dataset.at=best.date.toISOString();
          row.dataset.forecast=best.cover===undefined?'unknown':'known';
          const summary=put(row,'div');
          put(summary,'b',label(best,showYear));
          put(summary,'div',direction(best),'lab-note');
          const bars=put(row,'div','','week-bars');
          put(bars,'span',L.sky+' · '+t('plan_height')+' '+Math.round(best.alt)+'°');
          const track=put(bars,'div','','week-meter');
          put(track,'i').style.width=100*best.alt/90+'%';
          put(bars,'span',cloud(best),'week-weather');
          if(best.cover!==undefined){
            const cover=put(bars,'div','','week-meter cloud-meter');
            put(cover,'i').style.width=best.cover+'%';
          }
          actions(row,best);
        }
      }
      answer.replaceChildren();
      delete answer.dataset.at;
      if(winner){
        answer.dataset.at=winner.date.toISOString();
        put(answer,'strong',L.best+' · '+winner.name+' · '+winner.site.name);
        put(answer,'div',label(winner,showYear)+' · '+cloud(winner));
        if(winner.cover>=75)put(answer,'div',t('plan_cloudy'));
        if(winner.cover===undefined && !pending.size)put(answer,'div',t('plan_unknown'));
        actions(answer,winner);
      }else if(allPast){
        put(answer,'div',t('plan_past')+' · '+t('plan_late'));
        button(answer,t('date_now'),()=>{
          skyExplorer.choose(null);
          draw();
        },'week-now');
      }else answer.textContent=t('plan_low')+' · '+t('plan_try');
      restore?.();
      clearTimeout(timer);
      timer=setTimeout(draw,Math.max(1000,nextChange-Date.now()));
    }
    function refresh(){
      const n=++run;
      pending.clear();
      for(const site of sites()){
        const id=siteKey(site);
        if(rows(site)) continue;
        pending.add(id);
        const ok=()=>!ctx.signal.aborted && n===run;
        const task=site===current?observing.clouds():forecastFeeds.clouds(site.lat.toFixed(4),site.lon.toFixed(4),ok);
        task.then(data=>{
          if(ok() && site!==current)weather.set(id,data);
        },()=>{}).then(()=>{
          if(!ok())return;
          pending.delete(id);draw();
        });
      }
      draw();
    }
    select.onchange=draw;
    controls();refresh();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw();},{signal:ctx.signal});
    window.addEventListener('pageshow',draw,{signal:ctx.signal});
    return ()=>clearTimeout(timer);
  }
})();
