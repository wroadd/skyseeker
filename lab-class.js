/* A classroom link contains only versioned identifiers and a UTC minute.
   It cannot set the recipient's observing site, language or browser storage. */
(() => {
  'use strict';
  const sites = {
    bud:['Budapest','HU',47.498,19.04,'Europe/Budapest'],
    cpt:['Cape Town','ZA',-33.925,18.424,'Africa/Johannesburg'],
    trm:['Tromsø','NO',69.649,18.955,'Europe/Oslo'],
    qto:['Quito','EC',-0.18,-78.468,'America/Guayaquil'],
    rkv:['Reykjavík','IS',64.146,-21.942,'Atlantic/Reykjavik'],
    lon:['London','GB',51.507,-0.128,'Europe/London'],
    nyc:['New York','US',40.713,-74.006,'America/New_York'],
    rio:['Rio de Janeiro','BR',-22.906,-43.173,'America/Sao_Paulo'],
    syd:['Sydney','AU',-33.869,151.209,'Australia/Sydney'],
    tik:['東京','JP',35.676,139.65,'Asia/Tokyo'],
    kat:['काठमाडौं','NP',27.717,85.324,'Asia/Kathmandu'],
    cai:['القاهرة','EG',30.044,31.236,'Africa/Cairo'],
    jak:['Jakarta','ID',-6.208,106.846,'Asia/Jakarta'],
    sin:['Singapore','SG',1.352,103.82,'Asia/Singapore'],
    ith:['İstanbul','TR',41.008,28.978,'Europe/Istanbul'],
    sel:['서울','KR',37.567,126.978,'Asia/Seoul'],
    pek:['北京','CN',39.904,116.408,'Asia/Shanghai'],
    del:['नई दिल्ली','IN',28.614,77.209,'Asia/Kolkata']
  };
  const targets=['Polaris','Acrux','Sirius','Vega','Moon','Venus','Mars','Jupiter','Saturn'];
  const tasks=['higher','day','phase'];
  const start='2000-01-01T00:00', end='2099-12-31T23:59';
  function parse(code) {
    if(typeof code!=='string' || code.length>56) return null;
    const [v,a,b,q,id,minute,...extra]=code.split('.');
    if(v!=='1' || extra.length || a===b || !Object.hasOwn(sites,a) || !Object.hasOwn(sites,b) ||
       !targets.includes(id) || !tasks.includes(q) || !/^\d{8}$/.test(minute)) return null;
    const date=new Date(Number(minute)*60000);
    const iso=date.toISOString().slice(0,16);
    return iso<start || iso>end ? null : {a,b,q,id,date};
  }
  function encode({a,b,q,id,date}) {
    return ['1',a,b,q,id,Math.floor(+date/60000)].join('.');
  }
  if(typeof module!=='undefined' && module.exports) {
    module.exports={parse,encode};
    return;
  }
  // Estimate the daylight on the local calendar day. Count midpoints of
  // ten-minute bins from one midnight to the next (including DST changes).
  function daylight(when,zone,obs) {
    const day=when.toLocaleDateString('sv-SE',{timeZone:zone});
    const from=+zonePicker.atHour(day,0,zone);
    const until=+zonePicker.atHour(skyExplorer.shiftDay(day,1),0,zone);
    let minutes=0;
    for(let ms=from;ms<until;ms+=600000) {
      const dt=Math.min(600000,until-ms);
      if(skyChart.bodyHorizon(Astronomy,'Sun',new Date(ms+dt/2),obs,null).alt>=-0.8333)
        minutes+=dt/60000;
    }
    return minutes;
  }

  function measure(site,{q,id,date}) {
    const [name,,lat,lon,tz]=sites[site];
    const obs=new Astronomy.Observer(lat,lon,0);
    const zone=zonePicker.validHint(tz) || 'UTC';
    const obj=q==='day' ? 'Sun' : q==='phase' ? 'Moon' : id;
    const row=window.skyStars.find(r=>r[3]===obj);
    const position=row ? skyChart.starHorizon(Astronomy, skyChart.starObject(Astronomy,row).vector,
      Astronomy.Rotation_EQJ_HOR(date,obs)) : skyChart.bodyHorizon(Astronomy,obj,date,obs);
    const phase=Astronomy.Illumination('Moon',date).phase_fraction;
    const value=q==='day' ? daylight(date,zone,obs) : q==='phase' ? Math.round(100*phase) : Math.round(position.alt*10);
    return {name,lat,zone,phase,position,value};
  }

  function diagram(point) {
    const y=70-point.position.alt*0.68;
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <path d="M12 70H228 M120 6V134" stroke="var(--line)" stroke-dasharray="3 5"/>
      <path d="M12 70H228" stroke="var(--mute)"/>
      <path d="M120 70V${y}" stroke="var(--gold)" stroke-width="2"/>
      <circle cx="120" cy="${y}" r="5" fill="var(--gold)"/>
      <text x="12" y="16">90°</text><text x="12" y="64">0°</text><text x="12" y="134">−90°</text>
      </svg>`;
  }

  SkyLab.register('class', {
    hu:{
      begin:'Hasonlíts össze két helyet ugyanabban a pillanatban. A feladat linkjét elküldheted az osztálynak.',
      choose:'Kérdés', higher:'Melyik helyen van magasabban ez az égitest?', day:'Hol tart tovább a nappal ezen a helyi napon?',
      phase:'Honnan látszik a Hold korongjának nagyobb része napfényben?',
      equal:'Mindkét helyen ugyanannyi', clock:'Közös időpont világidőben (UTC)', share:'Feladat linkje', copy:'Link másolása', copied:'Link másolva',
      invalid:'Ellenőrizd az időpontot és válassz két különböző helyet.', bad:'A feladat hivatkozása hibás. Készíts új feladatot.',
      right:'Eltaláltad!', wrong:'Nézd meg a két eredményt!', again:'Új tipp', edit:'Saját feladat készítése',
      howHigh:'Más helyről más irányba nézünk felfelé. A nulla fok a látóhatár. A negatív érték azt jelzi, hogy az égitest alatta van.',
      pole:'A Sarkcsillag az északi égi pólus közelében jár. Magassága fokban közelítőleg a megfigyelő földrajzi szélessége.',
      howDay:'A Föld tengelyferdesége miatt változik az évszakokkal a nappal hossza. A helyi napkeltétől napnyugtáig tartó időt tízperces mintákkal becsüljük.',
      howMoon:'Ugyanazt a holdfázist látjuk. A kép tájolása és a Hold látóhatár feletti magassága eltérhet. A számított megvilágítás a Föld középpontjára vonatkozik.'
    },
    en:{
      begin:'Compare two places at the same instant. Share the activity link with your class.',
      choose:'Question',higher:'At which site is this object higher in the sky?',day:'Which place has more daylight on its local date?',
      phase:'Where is a larger fraction of the Moon’s disk sunlit?',
      equal:'The same at both sites',clock:'Shared instant in Universal Time (UTC)',share:'Activity link',copy:'Copy link',copied:'Link copied',
      invalid:'Check the time and pick two different places.',bad:'This activity link is invalid. Create a new activity.',
      right:'Correct!',wrong:'Compare the two results.',again:'Guess again',edit:'Create your own activity',
      howHigh:'Local up points in different directions. Zero degrees marks the horizon. A negative angle means the object is below it.',
      pole:'Polaris is near the north celestial pole. Its altitude in degrees is close to the observer’s latitude.',
      howDay:'Earth’s tilt causes daylight to change with the seasons. We estimate the time from local sunrise to sunset using ten-minute samples.',
      howMoon:'The phase is shared. The Moon’s orientation and height above the horizon can differ. The illumination is calculated from Earth’s centre.'
    },
    de:{
      begin:'Vergleiche zwei Orte im selben Augenblick. Teile den Link zur Aufgabe mit deiner Klasse.',
      choose:'Frage',higher:'An welchem Ort steht dieser Himmelskörper höher?',day:'Wo dauert der Tag am jeweiligen Ortsdatum länger?',
      phase:'Wo erscheint ein größerer Teil der Mondscheibe im Sonnenlicht?',
      equal:'An beiden Orten gleich',clock:'Gemeinsamer Zeitpunkt in Weltzeit (UTC)',share:'Link zur Aufgabe',copy:'Link kopieren',copied:'Link kopiert',
      invalid:'Prüfe die Uhrzeit und wähle zwei verschiedene Orte.',bad:'Dieser Link ist ungültig. Erstelle eine neue Aufgabe.',
      right:'Richtig!',wrong:'Vergleiche die beiden Ergebnisse.',again:'Erneut raten',edit:'Eigene Aufgabe erstellen',
      howHigh:'Die Richtung nach oben ist ortsabhängig. Null Grad markiert den Horizont. Negative Winkel liegen darunter.',
      pole:'Der Polarstern steht nahe dem Himmelsnordpol. Seine Höhe in Grad entspricht ungefähr dem Breitengrad des Beobachters.',
      howDay:'Die Neigung der Erdachse bewirkt den jahreszeitlichen Wechsel der Tageslänge. Wir schätzen die Zeit zwischen Sonnenaufgang und Sonnenuntergang in Zehn-Minuten-Schritten.',
      howMoon:'Die Mondphase ist gleich. Die Ausrichtung und die Höhe des Mondes können sich unterscheiden. Die Beleuchtung gilt für den Blick vom Erdmittelpunkt aus.'
    }
  }, (root,L,ctx)=>{
    const fromLink=parse(ctx.data);
    const initial=fromLink || {a:'bud',b:'cpt',id:'Polaris',q:'higher',date:ctx.date};
    const fmt=(value,digits=1)=>value.toLocaleString(ctx.tag,{maximumFractionDigits:digits});
    const angle=value=>fmt(value)+'°';
    const title=id=>id==='Moon' ? t('name_moon_local') : window.skyStars.some(r=>r[3]===id)
      ? id==='Polaris' && ctx.lang==='hu' ? 'Sarkcsillag' : id : t('planet_'+id.toLowerCase());
    const time=(date,zone)=>date.toLocaleString(ctx.tag,{timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'shortOffset'});
    const $=selector=>root.querySelector(selector);
    root.innerHTML=`
      <div id="class-editor" class="lab-panel" ${fromLink?'hidden':''}>
        <p>${ctx.data && !fromLink?L.bad:L.begin}</p>
        <div class="lab-grid">
          <label>A · ${t('loc_prefix')}<select id="class-a"></select></label>
          <label>B · ${t('loc_prefix')}<select id="class-b"></select></label>
        </div>
        <div class="lab-grid">
          <label>${L.clock}<input id="class-time" type="datetime-local" required min="${start}" max="${end}"></label>
          <label>${L.choose}<select id="class-task"></select></label>
          <label id="class-pick">${t('plan_target')}<select id="class-target"></select></label>
        </div>
        <div class="lab-row"><label>${L.share}<input id="class-link" dir="ltr" readonly></label>
          <button type="button" id="class-copy">${L.copy}</button></div>
        <small id="class-status" role="status"></small>
      </div>
      <p class="lab-note" id="class-utc"></p>
      <h3 id="class-question"></h3>
      <div class="lab-row" id="class-vote" role="group" aria-labelledby="class-question"></div>
      <div id="class-results" hidden>
        <p id="class-answer" class="lab-answer" role="status" tabindex="-1"></p>
        <div class="lab-grid" id="class-charts"></div>
        <p id="class-reason"></p>
        <button id="class-again">${L.again}</button>
      </div>
      <button id="class-edit" ${fromLink?'':'hidden'}>${L.edit}</button>
      <p class="lab-note"><a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener noreferrer">Astronomy Engine</a> · <a href="https://spaceplace.nasa.gov/seasons/en/" target="_blank" rel="noopener noreferrer">NASA Space Place</a></p>`;
    let countries;
    try{countries=new Intl.DisplayNames(ctx.tag,{type:'region'});}catch{}
    for(const field of ['a','b']) {
      const select=$('#class-'+field);
      for(const [key,[name,cc]] of Object.entries(sites))
        select.add(new Option(name+' · '+(countries?.of(cc)||cc),key));
      select.value=initial[field];
    }
    for(const id of tasks) $('#class-task').add(new Option(L[id],id));
    for(const id of targets) $('#class-target').add(new Option(title(id),id));
    $('#class-task').value=initial.q;
    $('#class-target').value=initial.id;
    $('#class-time').value=initial.date.toISOString().slice(0,16);
    const votes=$('#class-vote'), results=$('#class-results'), link=$('#class-link');
    function answer(state,prediction) {
      const {a,b,q,id,date}=state;
      const pair=[a,b].map(site=>measure(site,state));
      const correct=pair[0].value===pair[1].value ? 2 : pair[0].value>pair[1].value ? 0 : 1;
      const feedback=$('#class-answer');
      feedback.dataset.correct=String(prediction===correct);
      feedback.textContent=(prediction===correct ? L.right : L.wrong)+' '+votes.children[correct].textContent;
      $('#class-charts').replaceChildren(...pair.map((p,i)=>{
        const card=document.createElement('section');
        card.className='lab-panel edu-result';
        const show=q==='day' ? tf('fmt_hm',{h:fmt(Math.floor(p.value/60)),m:fmt(p.value%60)})
          : q==='phase' ? percentLabel(fmt(p.value)) : angle(p.value/10);
        const point=p.position;
        card.innerHTML=`<h3>${i===0?'A':'B'} · ${p.name}</h3>
          <div class="lab-note">${time(date,p.zone)}</div>
          ${q==='higher'?diagram(p):q==='phase'?'<canvas width="240" height="240" aria-hidden="true"></canvas>':
            `<div class="edu-sun" aria-hidden="true"><div style="width:${Math.min(100,p.value/14.4)}%"></div></div>`}
          <strong>${show}</strong>
          <p>${q==='day'?t('day_len') : q==='phase'?t('illumination') : t('altitude')}</p>
          <small>${q==='day'?t('name_sun'):q==='phase'?t('name_moon_local'):title(id)} · ${angle(point.alt)} · ${observing.bearing(point.az)} ${point.alt<0?t('below_horizon'):''}</small>
          <p class="lab-note">${t('manual_lat')} ${angle(p.lat)}</p>`;
        if(q==='phase') window.paintMoon(card.querySelector('canvas'),Astronomy.MoonPhase(date),p.phase);
        return card;
      }));
      $('#class-reason').textContent=q==='day'?L.howDay:q==='phase'?L.howMoon:L.howHigh+(id==='Polaris'?' '+L.pole:'');
      [...votes.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===prediction)));
      results.hidden=false;
      feedback.focus();
    }
    function preview() {
      const a=$('#class-a').value,b=$('#class-b').value,q=$('#class-task').value;
      const input=$('#class-time');
      $('#class-pick').hidden=q!=='higher';
      const code=encode({a,b,q,id:q==='higher'?$('#class-target').value:'Moon',date:new Date(input.valueAsNumber)});
      const state=input.validity.valid && parse(code);
      const url=new URL(location.href);
      url.search='';
      url.hash='lesson='+code;
      link.value=state?url.href:'';
      $('#class-copy').disabled=!state;
      $('#class-status').textContent=state?'':L.invalid;
      $('#class-question').textContent=state?L[q]+(q==='higher'?' · '+title(state.id):''):'';
      $('#class-utc').textContent=state?time(state.date,'UTC'):'';
      results.hidden=true;
      votes.replaceChildren();
      if(!state) return;
      for(const [i,name] of [sites[a][0],sites[b][0],L.equal].entries()) {
        const button=document.createElement('button');
        button.textContent=(i<2?(i===0?'A':'B')+' · ':'')+name;
        button.onclick=()=>answer(state,i);
        votes.append(button);
      }
    }
    $('#class-editor').oninput=preview;
    $('#class-editor').onchange=preview;
    $('#class-again').onclick=()=>{preview();votes.firstElementChild?.focus();};
    $('#class-edit').onclick=()=>{
      $('#class-editor').hidden=false;
      $('#class-edit').hidden=true;
      $('#class-a').focus();
    };
    $('#class-copy').onclick=async()=>{
      const value=link.value;
      if(!value) return;
      try{
        await navigator.clipboard.writeText(value);
        if(link.value===value) $('#class-status').textContent=L.copied;
      }catch{link.focus();link.select();}
    };
    preview();
  });
})();
