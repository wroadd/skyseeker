/* A site's skyline, a pointing aid and a space station rehearsal.
   All positions use degrees east of north and degrees above the horizontal. */
(() => {
  'use strict';
  const rad=Math.PI/180, arc=5, bins=360/arc;
  const wrap=a=>((a%360)+360)%360;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const blank=()=>Array(bins).fill(0);
  const valid=values=>Array.isArray(values) && values.length===bins &&
    values.every(v=>Number.isFinite(v) && v>=0 && v<=90);
  const skylineKey=(lat,lon)=>'skyseeker.horizon.v1:'+lat+','+lon;
  const profiles=new Map();

  // Sample a closed profile, including the last interval across north.
  function at(values,az){
    if(!values || !Number.isFinite(az)) return 0;
    const pos=wrap(az)/arc, i=Math.floor(pos), ratio=pos-i;
    return values[i]*(1-ratio)+values[(i+1)%bins]*ratio;
  }
  function profile(lat,lon){
    const key=skylineKey(lat,lon);
    if(!profiles.has(key)){
      let data;
      try{data=JSON.parse(localStorage.getItem(key));}catch{/* Private storage can be disabled. */}
      profiles.set(key,valid(data) ? Object.freeze(data) : null);
    }
    return profiles.get(key);
  }
  function store(lat,lon,values){
    if(!valid(values)) return false;
    const key=skylineKey(lat,lon);
    const data=values.some(Boolean) ? Object.freeze([...values]) : null;
    profiles.set(key,data);
    try{
      if(data) localStorage.setItem(key,JSON.stringify(data));
      else localStorage.removeItem(key);
      return true;
    }catch{return false;}
  }
  const alt=(az,lat,lon)=>at(profile(lat,lon),az);

  // The viewing axis points out of the BACK of the phone (device -z).
  // Apply W3C Z-X'-Y'' rotation, then project onto the local east/north/up axes.
  // https://www.w3.org/TR/orientation-event/#worked-example
  function aim(event){
    const {alpha,beta,gamma,absolute,webkitCompassHeading:heading}=event;
    const compass=Number.isFinite(heading) && heading>=0 && heading<=360;
    if(!Number.isFinite(beta) || !Number.isFinite(gamma) ||
        (!compass && (!Number.isFinite(alpha) || !absolute))) return null;
    const a=compass ? 0 : alpha*rad, b=beta*rad, c=gamma*rad;
    const east=-Math.cos(a)*Math.sin(c)-Math.sin(a)*Math.sin(b)*Math.cos(c);
    const north=-Math.sin(a)*Math.sin(c)+Math.cos(a)*Math.sin(b)*Math.cos(c);
    const up=-Math.cos(b)*Math.cos(c);
    const az=compass ? heading : Math.atan2(east,north)/rad;
    return {az:wrap(az),alt:Math.asin(clamp(up,-1,1))/rad};
  }
  // Forward-facing perspective. At north a star just east of the centre is
  // on the right, unlike the overhead chart, where east is on the left.
  function relative(point,bearing,height){
    const a=rad*point.alt,d=rad*(point.az-bearing),h=rad*height;
    const cos=Math.cos(a), along=cos*Math.cos(d);
    const z=Math.sin(h)*Math.sin(a)+Math.cos(h)*along;
    if(z<=0) return null;
    return {x:cos*Math.sin(d)/z, y:(Math.sin(h)*along-Math.cos(h)*Math.sin(a))/z,
      angle:Math.acos(clamp(z,-1,1))/rad};
  }
  function paintBetween(data,prev,i,h){
    if(prev && prev.i!==i){
      // Fill gaps left by fast touch strokes, staying within the chart.
      for(let j=Math.min(prev.i,i)+1;j<Math.max(prev.i,i);j++)
        data[j%bins]=Math.round(prev.h+(h-prev.h)*(j-prev.i)/(i-prev.i));
    }
    data[i%bins]=h;
    return {i,h};
  }
  // Long waits are plans, shown to the minute. Within a day switch to
  // the second-by-second clock needed when following the actual pass.
  function makeClock(tag){
    const pad=n=>String(n).padStart(2,'0');
    const units=['day','hour','minute'].map(unit=>
      new Intl.NumberFormat(tag,{style:'unit',unit,unitDisplay:'long'}));
    return seconds=>{
      const days=Math.floor(seconds/86400),hours=Math.floor(seconds/3600)%24,minutes=Math.floor(seconds/60)%60;
      if(!days) return [hours,minutes,seconds%60].map(pad).join(':');
      return [days,hours,minutes].map((n,i)=>n?units[i].format(n):'').filter(Boolean).join(' ');
    };
  }
  if(typeof module!=='undefined' && module.exports){
    module.exports={aim,relative,at,valid,blank,paintBetween,makeClock};
    return;
  }
  window.siteHorizon={alt,profile,at};

  // Match canvas backing resolution to the CSS box without changing its aspect ratio.
  function surface(canvas){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,3);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width || canvas.height!==height){
      canvas.width=width; canvas.height=height;
    }
    const g=canvas.getContext('2d');
    g.setTransform(dpr,0,0,dpr,0,0);
    g.clearRect(0,0,w,h);
    g.font='500 12px system-ui, sans-serif';
    g.textBaseline='middle';
    return {g,w,h};
  }

  SkyLab.register('horizon',{
    hu:{
      guide:'Rajzold be, meddig érnek a háztetők, a fák és a dombok. A vonal alatti égitesteket innen nem látod.',
      example:'Ha kelet felé egy ház áll előtted, állítsd az irányt 90 fokra, majd a magasságot a tető vonalához.',
      scale:'A látóhatár 0°, a fejed feletti pont 90°. Az irányt északtól kelet felé mérjük. A rajz csak erre a helyre érvényes.',
      undo:'Visszavonás', reset:'Sík látóhatár', saved:'A térképet, az esti tervet és az űrállomás áthaladásait frissítettük.',
      hidden:'A megadott látóhatár eltakarja.'
    },
    en:{
      guide:'Trace the rooftops, trees and hills. We treat the sky below your line as hidden at this location.',
      example:'For example, set east to 90° and raise the outline to the height of your roof.',
      scale:'The horizon is 0° and straight up is 90°. Bearings run east from north. This outline applies to this site only.',
      undo:'Undo',reset:'Flat horizon',saved:'The chart, evening plan and space station passes have been updated.',
      hidden:'Hidden by your horizon.'
    },
    de:{
      guide:'Zeichne den Umriss von Dächern, Bäumen und Hügeln. Unterhalb deiner Linie gilt der Himmel an diesem Ort als verdeckt.',
      example:'Liegt ein Haus im Osten, stell die Richtung auf 90° ein und hebe die Linie bis zum Dach an.',
      scale:'Am Horizont sind es 0°, senkrecht über dir 90°. Die Richtung zählt von Norden nach Osten. Die Linie gilt nur für diesen Ort.',
      undo:'Rückgängig',reset:'Flacher Horizont',saved:'Sternkarte, Abendplan und Überflüge der Raumstation wurden aktualisiert.',
      hidden:'Durch deinen Horizont verdeckt.'
    }
  },(root,L,{loc})=>{
    root.innerHTML=`
      <p class="lab-answer">${L.guide}</p>
      <div class="lab-panel">
        <canvas id="horizon-line" aria-label="${L.guide}" role="img"></canvas>
        <div class="lab-grid">
          <label>${t('azimuth')} <span id="hz-heading" aria-hidden="true"></span>
            <input id="hz-bearing" dir="ltr" type="range" min="0" max="355" step="5" value="180"></label>
          <label>${t('altitude')} <span id="hz-level" aria-hidden="true"></span>
            <input id="hz-height" dir="ltr" type="range" min="0" max="90" value="0"></label>
        </div>
      </div>
      <p class="lab-note" id="hz-example">${L.example} ${L.scale}</p>
      <div class="lab-row">
        <button id="hz-save" class="primary">${t('loc_save')}</button>
        <button id="hz-undo" disabled>${L.undo}</button>
        <button id="hz-reset">${L.reset}</button>
      </div>
      <p id="hz-result" role="status"></p>`;
    const get=id=>root.querySelector('#'+id);
    const canvas=get('horizon-line'), height=get('hz-height'), bearing=get('hz-bearing');
    let values=[...(profile(loc.lat,loc.lon)||blank())];
    const history=[];
    let current=null,pointer=null;
    const xy=(w,h)=>({left:35,top:15,w:Math.max(1,w-50),h:Math.max(1,h-47)});
    function draw(){
      const {g,w,h}=surface(canvas), rect=xy(w,h);
      const x=i=>rect.left+rect.w*i/bins, y=v=>rect.top+rect.h*(1-v/90);
      g.textAlign='right';
      for(const v of [0,30,60,90]){
        g.beginPath(); g.moveTo(x(0),y(v)); g.lineTo(x(bins),y(v));
        g.strokeStyle='#405176'; g.stroke();
        g.fillStyle='#bdc6e1'; g.fillText(v+'°',x(0)-7,y(v));
      }
      g.textAlign='center';
      for(let i=0;i<=bins;i+=w<490?18:9){
        g.beginPath(); g.moveTo(x(i),y(90)); g.lineTo(x(i),y(0));
        g.strokeStyle='#405176'; g.stroke();
        g.fillStyle='#ffdb85'; g.fillText(compass(i*arc%360),x(i),y(0)+18);
      }
      const shade=g.createLinearGradient(0,y(90),0,y(0));
      shade.addColorStop(0,'#ac8254'); shade.addColorStop(1,'#755946');
      g.beginPath(); g.moveTo(x(0),y(values[0]));
      for(let i=1;i<=bins;i++) g.lineTo(x(i),y(values[i%bins]));
      g.lineWidth=2; g.strokeStyle='#ffdb85'; g.stroke();
      g.lineTo(x(bins),y(0)); g.lineTo(x(0),y(0)); g.closePath();
      g.fillStyle=shade; g.fill();
      const i=+bearing.value/arc, v=values[i];
      g.beginPath(); g.moveTo(x(i),y(90)); g.lineTo(x(i),y(0));
      g.strokeStyle='#89e1bf96'; g.stroke();
      g.beginPath(); g.arc(x(i),y(v),5,0,Math.PI*2); g.fillStyle='#89e1bf'; g.fill();
      height.value=v;
      get('hz-heading').textContent=observing.bearing(+bearing.value)+' · '+bearing.value+'°';
      get('hz-level').textContent=v+'°';
      bearing.setAttribute('aria-valuetext',get('hz-heading').textContent);
      height.setAttribute('aria-valuetext',v+'°');
      get('hz-undo').disabled=!history.length;
    }
    function remember(){
      history.push([...values]); if(history.length>50)history.shift();
      get('hz-result').textContent='';
    }
    function edit(event){
      if(event.pointerId!==pointer) return;
      const r=canvas.getBoundingClientRect(),box=xy(r.width,r.height);
      const i=Math.round(bins*clamp((event.clientX-r.left-box.left)/box.w,0,1));
      const degree=Math.round(90*clamp(1-(event.clientY-r.top-box.top)/box.h,0,1));
      current=paintBetween(values,current,i,degree);
      bearing.value=(i%bins)*arc;
      draw();
    }
    canvas.onpointerdown=e=>{
      if(pointer!==null || e.button!==0) return;
      canvas.setPointerCapture(e.pointerId);
      pointer=e.pointerId;current=null;remember();edit(e);
    };
    canvas.onpointermove=edit;
    canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
      if(e.pointerId===pointer){current=null;pointer=null;}
    };
    height.oninput=()=>{remember(); values[+bearing.value/arc]=+height.value; draw();};
    bearing.oninput=draw;
    get('hz-undo').onclick=()=>{if(history.length)values=history.pop();get('hz-result').textContent='';draw();};
    get('hz-reset').onclick=()=>{remember();values=blank();draw();};
    get('hz-save').onclick=()=>{
      const saved=store(loc.lat,loc.lon,values);
      window.dispatchEvent(new Event('horizonchange'));
      get('hz-result').textContent=saved ? L.saved : t('loc_temp');
    };
    const resize=new ResizeObserver(draw);
    resize.observe(canvas); draw();
    return ()=>resize.disconnect();
  });

  const starObjects=()=>skyStars.map(row=>skyChart.starObject(Astronomy,row));
  function objects(date,obs,stars){
    const d=skyChart.text(), rotation=Astronomy.Rotation_EQJ_HOR(date,obs);
    const sky=stars.map(s=>({...s,name:s.id==='Polaris'?d.polaris:s.name,
      ...skyChart.starHorizon(Astronomy,s.vector,rotation)}));
    const bodies=['Moon','Mercury','Venus','Mars','Jupiter','Saturn'].map((id,i)=>({
      id, name:id==='Moon'?d.moon:t('planet_'+id.toLowerCase()),
      ...skyChart.bodyHorizon(Astronomy,id,date,obs),
      color:['#fff8e4','#dfd0ba','#ffe9af','#ffa38a','#ffcd9c','#f7d890'][i],
      mag:Astronomy.Illumination(id,date).mag
    }));
    return bodies.concat(sky);
  }
  function credit(){
    return `<small>© David Nash / Astronexus · <a href="vendor/sky-stars-LICENSE.txt" target="_blank" rel="noopener">HYG v4.1 · CC BY-SA 4.0</a> · Astronomy Engine</small>`;
  }

  SkyLab.register('identify',{
    hu:{
      guide:'Fordítsd a telefon hátlapját a fényes pont felé, vagy állítsd be kézzel az irányt és a látóhatár feletti magasságot. A lista elején a célkereszthez legközelebbi égitest áll.',
      sensor:'A telefon irányának követése', manual:'Kézi beállítás', correction:'Az iránytű pontosítása', camera:'Kamerakép', view:'Látószög',
      cameraNight:'A kamera akkor kapcsolható be, amikor a Nap már legalább 6 fokkal a látóhatár alatt jár.',
      cameraSensor:'A kameraképhez kapcsold be a telefon irányának követését. Engedélyezd a mozgásérzékelők és a kamera használatát.',
      cameraSecure:'Nyisd meg az oldalt biztonságos kapcsolaton (HTTPS).',
      sensorMissing:'A böngésző nem ad irányadatot. Használd a kézi beállítást.',
      sensorDenied:'Engedélyezd a mozgásérzékelők használatát a böngészőben, vagy állítsd be kézzel az irányt.',
      cameraUnsupported:'Ez a böngésző nem ad hozzáférést a kamerához. A térképet továbbra is használhatod.',
      cameraDenied:'Ellenőrizd a kamera engedélyét a böngészőben és a készüléken, majd próbáld újra.',
      cameraBusy:'A kamera nem indult el. Zárd be a kamerát használó alkalmazásokat, majd próbáld újra.',
      calibration:'Az iránytű tévedhet. Irányítsd a telefont észak felé, és a korrekcióval állítsd az irányt 0°-ra. A kamerakép csak itt jelenik meg, a jelölések közelítőek.',
      unavailable:'Nem érkezik megbízható irány. Használd a kézi beállítást.',
      empty:'Nincs ismert fényes célpont a környéken. Fordulj egy másik irányba.',
      cameraError:'A hátsó kamera nem használható. A térkép továbbra is működik.',
      compare:'A bolygók általában egyenletesebben fénylenek, mint a csillagok. Az azonosítást a környező csillagokkal is ellenőrizd.'
    },
    en:{
      guide:'Aim the back of your phone at the bright dot, or set direction and height manually. The list starts with objects closest to the centre.',
      sensor:'Follow phone',manual:'Manual controls',correction:'Heading correction',camera:'Camera view',view:'Field of view',
      cameraNight:'The camera is disabled until the Sun is 6° below the horizon.',
      cameraSensor:'To use the camera, turn on phone tracking and allow motion and camera access.',
      cameraSecure:'Open this page over a secure connection (HTTPS).',
      sensorMissing:'Your browser cannot report the direction of your phone. Use the manual controls.',
      sensorDenied:'Allow motion sensor access in your browser or set the direction manually.',
      cameraUnsupported:'This browser does not support camera access. You can still use the chart.',
      cameraDenied:'Check camera permissions in your browser and on your device, then try again.',
      cameraBusy:'The camera could not start. Close other apps that use it, then try again.',
      calibration:'Compass readings can drift. Face north and adjust the heading to 0°. The camera preview stays on this device. The overlay is approximate.',
      unavailable:'No reliable heading is available. Use the manual controls.',
      empty:'No known bright target nearby. Try another direction.',
      cameraError:'The rear camera is unavailable. You can still use the chart.',
      compare:'Planets usually shine more steadily than stars. Check the surrounding star pattern too.'
    },
    de:{
      guide:'Richte die Rückseite des Handys auf den hellen Punkt oder stelle Richtung und Höhe von Hand ein. Die Liste beginnt mit den Objekten, die der Mitte am nächsten sind.',
      sensor:'Handy folgen',manual:'Manuell einstellen',correction:'Richtungskorrektur',camera:'Kamerabild',view:'Sichtfeld',
      cameraNight:'Die Kamera lässt sich erst einschalten, wenn die Sonne mindestens 6° unter dem Horizont steht.',
      cameraSensor:'Aktiviere für das Kamerabild die Ausrichtung per Handy und erlaube den Zugriff auf Bewegungssensoren und Kamera.',
      cameraSecure:'Öffne diese Seite über eine sichere Verbindung (HTTPS).',
      sensorMissing:'Dein Browser liefert keine Richtungsdaten. Stelle die Richtung von Hand ein.',
      sensorDenied:'Erlaube im Browser den Zugriff auf die Bewegungssensoren oder stelle die Richtung von Hand ein.',
      cameraUnsupported:'Dieser Browser unterstützt keinen Kamerazugriff. Du kannst die Karte weiterhin verwenden.',
      cameraDenied:'Prüfe die Kameraberechtigungen im Browser und auf deinem Gerät. Versuche es dann erneut.',
      cameraBusy:'Die Kamera konnte nicht starten. Schließe andere Apps, die sie verwenden, und versuche es erneut.',
      calibration:'Der Kompass kann abweichen. Schau nach Norden und korrigiere die Richtung auf 0°. Das Kamerabild bleibt auf diesem Gerät. Die Markierungen sind Näherungen.',
      unavailable:'Keine verlässliche Richtung verfügbar. Benutze die manuelle Einstellung.',
      empty:'Kein bekanntes helles Objekt in der Nähe. Probiere eine andere Richtung.',
      cameraError:'Rückkamera nicht verfügbar. Die Karte funktioniert weiterhin.',
      compare:'Planeten leuchten meist ruhiger als Sterne. Vergleiche auch das Muster der umliegenden Sterne.'
    }
  },(root,L,{obs,loc,tag,zone,signal})=>{
    const d=skyChart.text(), stars=starObjects(), skyline=profile(loc.lat,loc.lon);
    root.innerHTML=`
      <p>${L.guide}</p>
      <div class="lab-row">
        <button id="find-sensor" aria-pressed="false" aria-describedby="find-camera-help find-error">${L.sensor}</button>
        <button id="find-manual" aria-pressed="true">${L.manual}</button>
        <button id="find-camera" aria-pressed="false" aria-describedby="find-camera-help find-error" disabled>${L.camera}</button>
      </div>
      <p id="find-camera-help" class="lab-note" role="status"></p>
      <p id="find-error" role="status" class="lab-note"></p>
      <div class="field-layout">
        <div>
          <div class="find-window">
            <video id="find-video" muted playsinline hidden></video>
            <canvas id="find-view" aria-label="${d.diagram}" role="img"></canvas>
          </div>
          <p id="find-sight" class="lab-answer"></p>
          <p id="find-sun" class="lab-note"></p>
        </div>
        <div class="lab-panel">
          <div id="find-angles">
            <label>${t('azimuth')}<input id="find-az" dir="ltr" type="range" min="0" max="359" value="180"></label>
            <label>${t('altitude')}<input id="find-alt" dir="ltr" type="range" min="0" max="90" value="40"></label>
          </div>
          <div id="find-tuning" hidden>
            <label>${L.correction} <span id="find-offset-val" aria-hidden="true">0°</span>
              <input id="find-offset" dir="ltr" type="range" min="-180" max="180" value="0" aria-valuetext="0°"></label>
            <label>${L.view} <span id="find-fov-val" aria-hidden="true">60°</span>
              <input id="find-fov" dir="ltr" type="range" min="25" max="100" value="60" aria-valuetext="60°"></label>
          </div>
          <div class="find-heading"><span>${d.object}</span><span>↔ °</span></div>
          <div id="find-candidates"></div>
        </div>
      </div>
      <p>${L.compare}</p>
      <p class="lab-note">${L.calibration} <strong>${d.caution}</strong></p>
      ${credit()} · <a href="https://www.w3.org/TR/orientation-event/" target="_blank" rel="noopener">W3C</a>`;
    const get=id=>root.querySelector('#find-'+id);
    const canvas=get('view'), az=get('az'), el=get('alt');
    const sensor=get('sensor'), manual=get('manual'),camera=get('camera'),video=get('video');
    const offset=get('offset'),fov=get('fov'),msg=get('error');
    const time=new Intl.DateTimeFormat(tag,{timeZone:zone,hour:'2-digit',minute:'2-digit'});
    const degrees=new Intl.NumberFormat(tag,{minimumFractionDigits:1,maximumFractionDigits:1});
    let pointing=null, auto=false, stream=null, cameraAttempt=0, sensorAttempt=0, frame=0, timeout=0;
    let instant,sky,sun,targets=[],previous='';
    function cameraState(){
      const help=get('camera-help');
      const sensorIssue=!window.isSecureContext ? L.cameraSecure : !window.DeviceOrientationEvent ? L.sensorMissing : '';
      sensor.disabled=!!sensorIssue;
      const access=sensorIssue || (typeof navigator.mediaDevices?.getUserMedia!=='function' ? L.cameraUnsupported : '');
      // A retry message replaces the generic tracking hint, never a safety restriction.
      const reason=[sun>-6 && L.cameraNight,access].filter(Boolean).join(' ') ||
        (!pointing && !auto && !msg.textContent ? L.cameraSensor : '');
      camera.disabled=!pointing || !!reason;
      if(help.textContent!==reason) help.textContent=reason;
      help.hidden=!reason;
    }
    function updateSky(){
      instant=new Date();
      sun=skyChart.bodyHorizon(Astronomy,'Sun',instant,obs,null).alt;
      sky=objects(instant,obs,stars).filter(o=>o.alt>at(skyline,o.az) && o.mag<=5);
      get('sun').textContent=sun>-6 ? d.caution+' '+d.daylight : '';
      if(sun>-6){
        stopCamera();
        if(pointing)msg.textContent='';
      }
      cameraState();
      paint();
    }
    function paint(){
      if(signal.aborted || !sky) return;
      const bearing=pointing ? wrap(pointing.az+(+offset.value)) : +az.value;
      const height=pointing?.alt ?? +el.value;
      const roll=pointing?.roll||0;
      const {g,w,h}=surface(canvas);
      if(!w || !h) return;
      const focal=w/2/Math.tan(+fov.value*rad/2);
      const project=point=>{
        const rel=relative(point,bearing,height);
        if(!rel) return null;
        const x=w/2+focal*(rel.x*Math.cos(roll)-rel.y*Math.sin(roll));
        const y=h/2+focal*(rel.y*Math.cos(roll)+rel.x*Math.sin(roll));
        return x<0 || x>w || y<0 || y>h ? null : {...point,x,y,angle:rel.angle};
      };
      g.textAlign='center';
      // Show a local skyline relative to the viewer's orientation.
      g.beginPath();
      let connected=false;
      for(let deg=0;deg<=360;deg++){
        const p=project({az:deg,alt:at(skyline,deg)});
        if(p) connected ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y);
        connected=!!p;
      }
      g.strokeStyle='#ffdb85b0';g.stroke();
      const around=sky.map(project).filter(Boolean).sort((a,b)=>a.angle-b.angle);
      // A bearing sensor is not a plate solver. Offer several nearby
      // candidates, even when the nearest happens to hit the reticle.
      targets=around.filter(p=>p.name && p.angle<=Math.min(25,+fov.value/2)).slice(0,4);
      for(const p of around){
        const r=p.color ? 4 : Math.max(0.7,2.7-.41*p.mag);
        g.fillStyle=p.color||'#e4edff';
        g.beginPath();g.arc(p.x,p.y,r,0,2*Math.PI);g.fill();
      }
      g.strokeStyle='#92eee5';g.lineWidth=1.2;
      g.beginPath();g.arc(w/2,h/2,Math.min(w,h)*.085,0,2*Math.PI);g.stroke();
      g.beginPath();g.moveTo(w/2-5,h/2);g.lineTo(w/2+5,h/2);g.moveTo(w/2,h/2-5);g.lineTo(w/2,h/2+5);g.stroke();
      const boxes=[];
      for(const p of targets){
        g.strokeStyle='#ffdb85';g.beginPath();g.arc(p.x,p.y,7,0,2*Math.PI);g.stroke();
        const width=g.measureText(p.name).width+14;
        const x=clamp(p.x,6+width/2,w-width/2-6);
        for(const y of [p.y-21,p.y+21]){
          if(y<12 || y>h-12 || boxes.some(b=>Math.abs(b.x-x)<(b.width+width)/2 && Math.abs(y-b.y)<23)) continue;
          boxes.push({x,y,width});
          g.fillStyle='#070b1fdf';g.fillRect(x-width/2,y-10,width,20);
          g.fillStyle='#ffdb85';g.fillText(p.name,x,y);break;
        }
      }
      const direction=Math.round(bearing)%360, angle=Math.round(height);
      az.setAttribute('aria-valuetext',observing.bearing(direction)+' '+direction+'°');
      el.setAttribute('aria-valuetext',angle+'°');
      const blocked=skyline && height>=0 && height<=at(skyline,bearing);
      get('sight').textContent=[time.format(instant),observing.bearing(direction)+' '+direction+'°',
        d.altitude+' '+angle+'°',height<0?t('below_horizon'):blocked?SkyLab.strings('horizon').hidden:''].filter(Boolean).join(' · ');
      const list=get('candidates'), ids=targets.map(p=>p.id).join('|')||'-';
      if(ids!==previous){
        list.replaceChildren();
        if(!targets.length) list.textContent=L.empty;
        for(const p of targets){
          const button=document.createElement('button');
          const name=document.createElement('span'),distance=document.createElement('bdi');
          name.textContent=p.name;
          button.dataset.id=p.id;
          button.append(name,distance);
          button.onclick=()=>SkyLab.map(instant,p.id);
          list.append(button);
        }
        previous=ids;
      }
      targets.forEach((p,i)=>{list.children[i].lastChild.textContent=degrees.format(p.angle)+'°';});
    }
    function stopCamera(){
      cameraAttempt++;
      if(stream) stream.getTracks().forEach(track=>track.stop());
      stream=null;
      video.srcObject=null;video.hidden=true;
      camera.setAttribute('aria-pressed','false');
    }
    camera.onclick=async()=>{
      if(stream) return stopCamera();
      cameraState();
      if(camera.disabled || signal.aborted) return;
      const attempt=++cameraAttempt;
      msg.textContent='';
      try{
        const capture=await navigator.mediaDevices.getUserMedia({video:{facingMode:{exact:'environment'}},audio:false});
        if(signal.aborted || attempt!==cameraAttempt){
          capture.getTracks().forEach(track=>track.stop());return;
        }
        stream=capture;
        video.srcObject=stream;video.hidden=false;
        camera.setAttribute('aria-pressed','true');
        await video.play();
      }catch(error){
        if(attempt!==cameraAttempt || signal.aborted) return;
        stopCamera();
        msg.textContent=permissionDenied(error) ? L.cameraDenied :
          ['NotReadableError','AbortError'].includes(error?.name) ? L.cameraBusy : L.cameraError;
      }
    };
    function permissionDenied(error){
      return error?.name==='NotAllowedError' || error?.name==='SecurityError';
    }
    function stopSensor(message=''){
      ++sensorAttempt;
      auto=false;
      clearTimeout(timeout);cancelAnimationFrame(frame);frame=0;
      removeEventListener('deviceorientation',onTilt);
      removeEventListener('deviceorientationabsolute',onTilt);
      if(pointing){
        az.value=Math.round(wrap(pointing.az+(+offset.value)))%360;
        el.value=Math.round(pointing.alt);
      }
      pointing=null;
      stopCamera();
      msg.textContent=message;
      cameraState();
      sensor.setAttribute('aria-pressed','false');manual.setAttribute('aria-pressed','true');
      get('angles').hidden=false;get('tuning').hidden=true;
    }
    function fallback(message=L.unavailable){
      stopSensor(message);paint();
    }
    function onTilt(event){
      if(!auto || signal.aborted) return;
      const position=aim(event);
      if(!position) return;
      clearTimeout(timeout);
      const b=event.beta*rad, c=event.gamma*rad;
      const screen=(window.screen.orientation?.angle ?? window.orientation ?? 0)*rad;
      position.roll=Math.atan2(-Math.cos(b)*Math.sin(c),Math.sin(b))-screen;
      const first=!pointing;
      pointing=position;
      if(first) cameraState();
      get('angles').hidden=true;get('tuning').hidden=false;
      if(!frame) frame=requestAnimationFrame(()=>{frame=0;paint();});
    }
    sensor.onclick=async()=>{
      if(auto) return;
      const D=window.DeviceOrientationEvent;
      if(!D || !window.isSecureContext) return cameraState();
      const attempt=++sensorAttempt;
      msg.textContent='';
      try{
        const allowed=!D.requestPermission || await D.requestPermission(true)==='granted';
        if(signal.aborted || attempt!==sensorAttempt) return;
        if(!allowed) return fallback(L.sensorDenied);
        auto=true;
        cameraState();
        sensor.setAttribute('aria-pressed','true');manual.setAttribute('aria-pressed','false');
        addEventListener('deviceorientationabsolute',onTilt);
        addEventListener('deviceorientation',onTilt);
        timeout=setTimeout(fallback,4500);
      }catch(error){
        if(attempt===sensorAttempt && !signal.aborted) fallback(permissionDenied(error) ? L.sensorDenied : L.unavailable);
      }
    };
    manual.onclick=()=>{stopSensor();paint();};
    az.oninput=el.oninput=paint;
    offset.oninput=fov.oninput=()=>{
      for(const field of [offset,fov]){
        const label=field.value+'°';
        root.querySelector('#'+field.id+'-val').textContent=label;
        field.setAttribute('aria-valuetext',label);
      }
      paint();
    };
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden) stopSensor();
      else updateSky();
    },{signal});
    window.addEventListener('pagehide',()=>stopSensor(),{signal});
    updateSky();
    const resize=new ResizeObserver(paint);resize.observe(canvas);
    const timer=setInterval(updateSky,15000);
    return ()=>{clearInterval(timer);resize.disconnect();stopSensor();};
  });

  SkyLab.register('station',{
    hu:{
      follow:'Útvonal',wait:'Az áthaladásig hátralévő idő',preview:'Előnézet',live:'Élő követés',ended:'Az áthaladás véget ért.',
      guide:'A kör széle a látóhatár. A türkiz vonal az útvonal, az arany pont az űrállomás számított helye. A kiinduló irányba nézz!',
      shadow:'Amikor az űrállomás a Föld árnyékába ér, a napfény már nem világítja meg. Ekkor még magasan az égen is eltűnhet.',
      enters:'A látható szakasz végén az űrállomás a Föld árnyékába lép.',
      later:'A pályaadat addigra lejár. Indulás előtt ellenőrizd újra az időpontot.'
    },
    en:{
      follow:'Pass track',wait:'Time until the pass',preview:'Preview',live:'Live tracking',ended:'This pass has ended.',
      guide:'The rim is the horizon. The mint line traces the path. The gold dot marks the predicted station position. Face the starting direction.',
      shadow:'When the station enters Earth’s shadow, sunlight no longer reaches it. It can disappear even when high in the sky.',
      enters:'This visible segment ends as the station enters Earth’s shadow.',
      later:'The orbit data will expire before then. Check the time again before going out.'
    },
    de:{
      follow:'Flugbahn',wait:'Zeit bis zum Überflug',preview:'Vorschau',live:'Live verfolgen',ended:'Der Überflug ist vorbei.',
      guide:'Der Rand zeigt den Horizont. Die türkise Linie zeigt die Flugbahn, der goldene Punkt die berechnete Position. Schau in die Richtung des ersten Punkts.',
      shadow:'Im Erdschatten erreicht das Sonnenlicht die Raumstation nicht mehr. Sie kann sogar hoch am Himmel verschwinden.',
      enters:'Die Raumstation taucht am Ende des sichtbaren Abschnitts in den Erdschatten ein.',
      later:'Bis dahin sind die Bahndaten veraltet. Prüfe vor dem Aufbruch nochmals die Uhrzeit.'
    }
  },(root,L,{obs,loc,tag,zone,data,signal})=>{
    const d=skyChart.text(), words=stationGuide.text();
    const clock=makeClock(tag);
    const stars=starObjects().filter(o=>o.mag<4.2);
    const skyline=profile(loc.lat,loc.lon), get=id=>root.querySelector('#track-'+id);
    const format=new Intl.DateTimeFormat(tag,{timeZone:zone,month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
    const pos=(el,az)=>observing.bearing(az)+' · '+Math.round(el)+'°';
    let orbit,pass,route,mode='preview',frameTime,playback,resize,instant,requested=data?.start;
    let lastSky=0,sky;
    root.innerHTML=`
      <p id="track-status" role="status" class="lab-answer"></p>
      <section id="track-main" hidden>
        <label>${t('iss_col_date')}<select id="track-list"></select></label>
        <div class="field-layout">
          <div>
            <canvas id="track-chart" role="img" aria-label="${L.guide}" aria-describedby="track-phase track-location"></canvas>
            <p class="lab-note">${L.guide}</p>
          </div>
          <div>
            <div class="lab-panel">
              <strong id="track-phase"></strong>
              <p id="track-location"></p>
              <label>${d.time}<input type="range" dir="ltr" id="track-progress" min="0" max="1" step="1" value="0"></label>
              <div class="lab-row">
                <button id="track-play" class="primary">${d.play} ×8</button>
                <button id="track-live">${L.live}</button>
              </div>
            </div>
            <div id="track-stops"></div>
            <p class="lab-note" id="track-expiry" hidden>${L.later}</p>
            <p id="track-cause" class="lab-note"></p>
            <button id="track-calendar">${SkyLab.strings('menu').calendar}</button>
          </div>
        </div>
      </section>
      <details>
        <summary>${words.nasa}</summary>
        <p>${L.shadow}</p>
        <p>${words.reason}</p>
        <a href="https://www.nasa.gov/missions/station/spot-the-station-frequently-asked-questions/" target="_blank" rel="noopener">NASA · Spot the Station</a> ·
        <span id="track-source"></span>
        ${credit()}
      </details>`;
    const status=get('status'),main=get('main'),list=get('list'),chart=get('chart');
    const play=get('play'),live=get('live'),range=get('progress');
    const hasOrbit=now=>orbit?.sat && issOrbit.usable(orbit.epoch,now);
    function pause(){
      clearInterval(playback);
      playback=0;
      play.textContent=d.play+' ×8';
    }
    function unavailable(text){
      pause();pass=null;main.hidden=true;status.textContent=text;
    }
    function point(date){
      const look=stationGuide.look(orbit.sat,orbit.site,date);
      return {alt:look.el,az:look.az};
    }
    function preview(date){
      pause();mode='preview';instant=+date;
      update();
    }
    function draw(){
      if(!pass || !hasOrbit(Date.now())) return;
      const date=new Date(instant);
      if(!sky || Math.abs(instant-lastSky)>15000){
        sky=objects(date,obs,stars);
        lastSky=instant;
      }
      skyChart.draw(chart,sky.map(o=>({...o})),true,'',2,route,skyline);
      const g=chart.getContext('2d'), radius=chart.getBoundingClientRect().width/2-23;
      if(radius<1) return;
      function dot(p,r,color,outline){
        const xy=skyChart.project(p.alt,p.az,radius);
        g.beginPath();g.arc(xy.x,xy.y,r,0,Math.PI*2);
        g.fillStyle=color;g.fill();g.strokeStyle=outline;g.lineWidth=2;g.stroke();
      }
      dot(route[0],4,'#7bf4db','#070b1f');
      dot(route[route.length-1],4,'#070b1f','#7bf4db');
      const current=point(date);
      if(current.alt>at(skyline,current.az)){
        dot(current,12,'#ffdb8540','#ffdb8570');
        dot(current,5.5,'#ffdb85','#070b1f');
      }
      const label=format.format(date);
      get('phase').textContent=(mode==='live' && Date.now()>=+pass.start ? L.live : L.preview)+' · '+label;
      const description=[pos(current.alt,current.az),t('azimuth')+' '+Math.round(current.az)%360+'°'];
      if(current.alt<=at(skyline,current.az)) description.push(SkyLab.strings('horizon').hidden);
      get('location').textContent=description.join(' · ');
      range.value=instant-(+pass.start);
      range.setAttribute('aria-valuetext',label);
      chart.dataset.at=date.toISOString();
    }
    function update(){
      if(!pass || signal.aborted) return;
      const now=Date.now();
      if(!hasOrbit(now)) return unavailable(t('err_iss')+' '+t('err_iss_retry'));
      const before=now<pass.start, after=now>pass.end;
      const left=Math.ceil((pass.start-now)/1000);
      const state=before ? L.wait+' · '+clock(left)+' · '+pos(route[0].alt,route[0].az)
        : after ? L.ended : words.ongoing+' · '+clock(Math.ceil((pass.end-now)/1000));
      if(status.textContent!==state) status.textContent=state;
      if(mode==='waiting' && !before) mode='live';
      if(after && mode==='live'){mode='preview';instant=+pass.end;}
      if(mode==='live') instant=clamp(now,+pass.start,+pass.end);
      live.disabled=after || +pass.start>orbit.valid;
      live.setAttribute('aria-pressed',String(mode==='live'));
      draw();
    }
    function choose(){
      const now=Date.now();
      if(!hasOrbit(now)) return unavailable(t('err_iss'));
      pause();
      pass=orbit.list.find(p=>+p.start===+list.value);
      if(!pass) return unavailable(t('iss_none'));
      requested=+pass.start;
      const end=+pass.end,start=+pass.start;
      route=[];
      for(let ms=start;ms<=end;ms+=5000) route.push(point(new Date(ms)));
      range.max=end-start;
      const marks=get('stops');
      marks.replaceChildren();
      for(const [key,at,az] of [['start',pass.start,pass.startAz],['max',pass.maxTime,pass.maxAz],['end',pass.end,pass.endAz]]){
        const button=document.createElement('button');
        const label=document.createElement('span'),value=document.createElement('strong');
        label.textContent=t('iss_col_'+key);
        value.textContent=fmtTs(at)+' · '+pos(point(at).alt,az);
        button.append(label,value);
        button.dataset.phase=key;
        button.dataset.at=at.toISOString();
        button.onclick=()=>preview(at);
        marks.append(button);
      }
      const next=new Date(end+5000);
      const past=stationGuide.look(orbit.sat,orbit.site,next);
      const cause=get('cause');
      cause.textContent=!stationGuide.sunlit(past.pos,next) ? L.enters+' '+L.shadow :
        past.el>=10 && past.el<=at(skyline,past.az) ? SkyLab.strings('horizon').hidden : '';
      cause.hidden=!cause.textContent;
      get('expiry').hidden=end<=orbit.valid;
      instant=start;
      // Leaving an upcoming pass on its countdown starts live tracking at rise.
      // Scrubbing or playing a rehearsal deliberately leaves that mode.
      mode=start>orbit.valid ? 'preview' : start>now ? 'waiting' : 'live';
      main.hidden=false;
      update();
    }
    function load(){
      orbit=stationGuide.snapshot();
      if(!orbit || orbit.loading) return unavailable(t('iss_loading'));
      const now=Date.now();
      if(!hasOrbit(now)) return unavailable(t('err_iss')+' '+t('err_iss_retry'));
      if(orbit.site.latitude!==satellite.degreesToRadians(loc.lat) ||
         orbit.site.longitude!==satellite.degreesToRadians(loc.lon)) return unavailable(t('err_iss_retry'));
      get('source').textContent=words.orbit+' · '+orbit.feed.name+' · '+format.format(orbit.epoch)+' · ';
      const passes=orbit.list.filter(p=>+p.end>=now);
      if(!passes.length) return unavailable(t('iss_none'));
      list.replaceChildren(...passes.map(p=>new Option(format.format(p.start)+' – '+fmtTs(p.end)+' · '+Math.round(p.maxEl)+'°',+p.start)));
      if(passes.some(p=>+p.start===requested)) list.value=requested;
      choose();
    }
    list.onchange=choose;
    range.oninput=()=>{ if(pass) preview(+pass.start+(+range.value)); };
    live.onclick=()=>{if(pass){pause();mode='live';update();}};
    play.onclick=()=>{
      if(playback){pause();return;}
      if(!pass || !hasOrbit(Date.now())) return update();
      mode='preview';
      if(instant>=pass.end)instant=+pass.start;
      frameTime=performance.now();
      play.textContent=d.pause;
      playback=setInterval(()=>{
        const frame=performance.now();
        instant=Math.min(+pass.end,instant+(frame-frameTime)*8);
        frameTime=frame;
        update();
        if(!pass || instant>=pass.end) pause();
      },100);
    };
    get('calendar').onclick=()=>{
      if(!pass || !hasOrbit(Date.now())) return update();
      SkyLab.ics({title:t('lbl_iss'),start:pass.start,end:pass.end,
        description:pos(route[0].alt,route[0].az)+' → '+pos(route.at(-1).alt,route.at(-1).az)+
          (+pass.end>orbit.valid ? ' · '+L.later : '')});
    };
    window.addEventListener('stationorbit',load,{signal});
    resize=new ResizeObserver(draw);resize.observe(chart);
    load();
    const timer=setInterval(()=>{if(!playback) update();},1000);
    return ()=>{clearInterval(timer);pause();resize.disconnect();};
  });
})();
