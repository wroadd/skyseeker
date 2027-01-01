/* Local sky, seen looking UP. Astronomy Engine + J2000 catalogue in vendor/sky-stars.js. */
(() => {
  'use strict';
  const labels = {
    hu: {
      compare:'Égbolt más tájakon', alternative:'Másik célpont', upward:'Magasabbra kerül.', downward:'Alacsonyabbra kerül.', steady:'A magassága alig változik.',
      title:'Égbolttérkép', close:'Bezárás', solar:'Naprendszer', stars:'Csillagok',
      sun:'Nap', moon:'Hold', object:'Égitest kiválasztása', lines:'Csillagalakzatok', play:'Lejátszás', pause:'Szünet',
      time:'Időpont', altitude:'Magasság', azimuth:'Azimut', below:'A horizont alatt van, ezért nincs a térképen.',
      sky:['Nappal','Szürkület','Éjszaka'], daylight:'Világos égen a legtöbb csillag szabad szemmel nem látszik.',
      guide:'Fordulj dél felé, és tartsd a térképet a fejed fölé úgy, hogy a D legyen előtted. A kör széle a látóhatár, a közepe a zenit. A belső körök 30° és 60° magasságot jelölnek. Az arany vonal az azimutot mutatja, amit északtól kelet felé mérünk.',
      path:'Mutasd a következő két óra útját', later:'Két óra múlva', belowLater:'a látóhatár alatt',
      challenge:'Válassz ki egy bolygót vagy egy névvel jelölt csillagot. Merre mozdul két óra alatt?',
      polaris:'Sarkcsillag', poleHint:'Indítsd el az időt! A Sarkcsillag alig mozdul, mert közel van ahhoz a ponthoz, ahová a Föld forgástengelye mutat.',
      diagram:'Az égitestek helyzete a látóhatár felett. Az égitestek jelölése nem méretarányos.',
      patterns:['Göncölszekér','Kassziopeia','Orion','Dél Keresztje','Északi Kereszt','Pegazus négyszöge'],
      credit:'Csillagok', caution:'Soha ne nézz közvetlenül a Napba!'
    },
    en: {
      compare:'Skies around the world', alternative:'Alternative target', upward:'It moves higher.', downward:'It moves lower.', steady:'Its altitude barely changes.',
      title:'Sky map', close:'Close', solar:'Solar System', stars:'Stars',
      sun:'Sun', moon:'Moon', object:'Select an object', lines:'Star patterns', play:'Play', pause:'Pause',
      time:'Time', altitude:'Altitude', azimuth:'Azimuth', below:'Below the horizon and outside the map.',
      sky:['Daylight','Twilight','Night'], daylight:'Most stars are too faint to see in a bright sky.',
      guide:'Face south and hold the map overhead with S in front of you. The rim is the horizon and the centre is directly overhead. The inner circles mark altitudes of 30° and 60°. The gold line shows the azimuth, measured from north towards east.',
      path:'Show the next two hours', later:'In two hours', belowLater:'below the horizon',
      challenge:'Choose a planet or a named star. Which way does it move in two hours?',
      polaris:'Polaris', poleHint:'Press play. Polaris barely moves because it lies close to the point where Earth’s rotation axis points.',
      diagram:'Positions of objects above the horizon. Symbols are not to scale.',
      patterns:['Big Dipper','Cassiopeia','Orion','Southern Cross','Northern Cross','Great Square of Pegasus'],
      credit:'Stars', caution:'Never look directly at the Sun!'
    },
    de: {
      compare:'Himmel rund um die Welt', alternative:'Anderes Ziel', upward:'Es steigt höher.', downward:'Es sinkt tiefer.', steady:'Die Höhe ändert sich kaum.',
      title:'Sternkarte', close:'Schließen', solar:'Sonnensystem', stars:'Sterne',
      sun:'Sonne', moon:'Mond', object:'Himmelskörper wählen', lines:'Sternfiguren', play:'Abspielen', pause:'Pause',
      time:'Uhrzeit', altitude:'Höhe', azimuth:'Azimut', below:'Unter dem Horizont und damit außerhalb der Karte.',
      sky:['Tag','Dämmerung','Nacht'], daylight:'Am hellen Himmel sind die meisten Sterne mit bloßem Auge nicht zu sehen.',
      guide:'Schau nach Süden und halte die Karte mit S nach vorne über den Kopf. Der Rand ist der Horizont, die Mitte der Punkt direkt über dir. Die inneren Kreise markieren 30° und 60° Höhe. Die goldene Linie zeigt das Azimut, gemessen von Norden in Richtung Osten.',
      path:'Bahn der nächsten zwei Stunden', later:'In zwei Stunden', belowLater:'unter dem Horizont',
      challenge:'Wähle einen Planeten oder einen benannten Stern. Wohin bewegt er sich in zwei Stunden?',
      polaris:'Polarstern', poleHint:'Drücke auf Start. Der Polarstern bewegt sich kaum, denn er liegt fast genau in Richtung der Erdachse.',
      diagram:'Positionen über dem Horizont. Die Symbole sind nicht maßstabsgetreu.',
      patterns:['Großer Wagen','Kassiopeia','Orion','Kreuz des Südens','Kreuz des Nordens','Pegasusquadrat'],
      credit:'Sterne', caution:'Schau niemals direkt in die Sonne!'
    }
  };

  const patterns = [
    ['Alkaid Mizar Alioth Megrez Phecda Merak Dubhe Megrez'],
    ['Caph Schedar Cih Ruchbah Segin'],
    ['Betelgeuse Bellatrix Mintaka Alnilam Alnitak Betelgeuse','Mintaka Rigel Saiph Alnitak'],
    ['Acrux Gacrux','Mimosa Imai'],
    ['Deneb Sadr Albireo','Fawaris Sadr Aljanah'],
    ['Markab Scheat Alpheratz Algenib Markab']
  ].map(lines => lines.map(line => line.split(' ')));

  // The left side of a chart held overhead is east when north is at the top.
  function project(alt, az, radius) {
    const r = (1-alt/90)*radius, a = az*Math.PI/180;
    return {x:-r*Math.sin(a), y:-r*Math.cos(a)};
  }

  // Sample the apparent path at ten-minute intervals, recomputing the
  // position rather than extrapolating in projected screen coordinates.
  function twoHourPath(A,object,when,obs) {
    return Array.from({length:13},(_,i)=>{
      const date=new Date(+when+i*600000);
      return object.vector
        ? starHorizon(A,object.vector,A.Rotation_EQJ_HOR(date,obs))
        : bodyHorizon(A,object.id,date,obs);
    });
  }

  function draw(canvas, points, showLines, active, light, path, skyline=null) {
    const size = canvas.getBoundingClientRect().width, scale = Math.min(devicePixelRatio,3);
    const center = size/2, radius = center-23;
    if (radius < 1) return [];
    if (canvas.width !== Math.round(size*scale)) canvas.width = canvas.height = Math.round(size*scale);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale,0,0,scale,center*scale,center*scale);
    ctx.clearRect(-center,-center,size,size);
    ctx.lineWidth=1;
    function circle(x,y,r,fill,stroke) {
      ctx.beginPath();
      ctx.arc(x,y,r,0,2*Math.PI);
      if (fill) {ctx.fillStyle=fill; ctx.fill();}
      if (stroke) {ctx.strokeStyle=stroke; ctx.stroke();}
    }
    const sky = ctx.createRadialGradient(0,0,0,0,0,radius);
    sky.addColorStop(0,['#143b69','#101d42','#050b20'][light]);
    sky.addColorStop(.79,['#245688','#213664','#101b39'][light]);
    sky.addColorStop(1,['#566f9e','#76506a','#24325a'][light]);
    circle(0,0,radius,sky,'#8495c5');
    ctx.setLineDash([2,4]);
    for (const fraction of [1/3,2/3]) circle(0,0,radius*fraction,null,'#acbfe561');
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='600 13px system-ui, sans-serif';
    for (let angle=0;angle<360;angle+=45) {
      const cardinal = angle%90===0, tick = project(0,angle,radius);
      const label = project(0,angle,radius+14);
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(tick.x,tick.y);
      ctx.strokeStyle='#acbfe538'; ctx.stroke();
      ctx.fillStyle=cardinal ? '#ffdb85' : '#a7b3d3';
      ctx.fillText(compass(angle),label.x,label.y);
    }
    ctx.setLineDash([]);
    if(skyline){
      // Shade the inaccessible area and clip both path and constellation
      // segments, including ones whose end points clear the same building.
      const contour=new Path2D();
      for(let deg=0;deg<360;deg++){
        const p=project(siteHorizon.at(skyline,deg),deg,radius);
        if(!deg) contour.moveTo(p.x,p.y); else contour.lineTo(p.x,p.y);
      }
      contour.closePath();
      const shade=new Path2D(contour);
      shade.moveTo(radius,0); shade.arc(0,0,radius,0,Math.PI*2);
      ctx.fillStyle='#594530e6'; ctx.fill(shade,'evenodd');
      ctx.strokeStyle='#ffdb85'; ctx.stroke(contour);
      ctx.save();
      ctx.clip(contour);
    }
    const visible = points.filter(o=>o.alt>=0 && (!skyline || o.alt>siteHorizon.at(skyline,o.az)));
    const names = new Map();
    for (const o of visible) {
      Object.assign(o,project(o.alt,o.az,radius));
      if (o.name) names.set(o.id,o);
    }
    // Drop the object's vertical circle onto the horizon to read its bearing.
    const activePoint = names.get(active);
    if (activePoint) {
      const bearing = project(0,activePoint.az,radius);
      ctx.beginPath(); ctx.moveTo(activePoint.x,activePoint.y); ctx.lineTo(bearing.x,bearing.y);
      ctx.strokeStyle='#ffdb85b0'; ctx.setLineDash([5,4]); ctx.stroke(); ctx.setLineDash([]);
      circle(bearing.x,bearing.y,3,'#ffdb85');
    }
    if (showLines) {
      ctx.strokeStyle='#8dbbfbad';
      ctx.lineWidth=1.1;
      for (const group of patterns) for (const line of group) {
        ctx.beginPath();
        let previous = false;
        for (const id of line) {
          const star = names.get(id);
          if (star) {
            if (previous) ctx.lineTo(star.x,star.y); else ctx.moveTo(star.x,star.y);
          }
          previous = !!star;
        }
        ctx.stroke();
      }
    }
    // Hide the part of the track below the horizon. Clipping also
    // preserves the short segment at the instant of rising or setting.
    if (path.length) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0,0,radius,0,2*Math.PI); ctx.clip();
      ctx.lineWidth=1.8;
      ctx.strokeStyle='#7bf4db';
      ctx.beginPath();
      path.forEach(({alt,az},i)=>{
        const {x,y}=project(alt,az,radius);
        if (!i || (path[i-1].alt<0 && alt<0)) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      });
      ctx.stroke();
      const last=path[path.length-1];
      if (last.alt>=0) {
        const {x,y}=project(last.alt,last.az,radius);
        circle(x,y,4.5,'#0d1b32','#7bf4db');
      }
      ctx.restore();
    }
    const targets = [];
    // Paint the dimmest stars first, then the solar system. Sizes indicate emphasis only.
    for (const o of visible.reverse()) {
      const {x,y,color,mag} = o, selected = o.id===active;
      const r = color ? (o.id==='Sun'||o.id==='Moon'?6:4) : Math.max(.58,2.4-mag*.39);
      if (color || mag<1.6 || selected) {
        const aura = ctx.createRadialGradient(x,y,0,x,y,r*3.4);
        aura.addColorStop(0,(color||'#cde3ff')+'88'); aura.addColorStop(1,'#aedcff00');
        circle(x,y,r*3.4,aura);
      }
      circle(x,y,r,color || (mag<2?'#ffffff':mag<4?'#d8e5ff':'#a7bce2a8'));
      if (selected) circle(x,y,r+5,null,'#ffdb85');
      if (o.name) targets.push(o);
    }
    // Place labels greedily, starting with the selected object. Reserve direction labels and bright dots.
    const priority = o=>o.id===active ? 4 : o.guide ? 3 : o.color ? 2 : o.id==='Polaris' ? 1 : 0;
    targets.sort((a,b)=>priority(b)-priority(a)||a.mag-b.mag);
    const obstacles = targets.filter(o=>priority(o)||o.mag<1.6)
      .map(o=>({x:o.x-5,y:o.y-5,w:10,h:10}));
    for (const point of path) {
      if (point.alt < 0) continue;
      const {x,y}=project(point.alt,point.az,radius);
      obstacles.push({x:x-5,y:y-5,w:10,h:10});
    }
    let count = 0;
    ctx.font='500 '+(size<380?11:12)+'px system-ui, sans-serif';
    ctx.textAlign='left';
    ctx.lineWidth=3.4;
    ctx.lineJoin='round';
    ctx.strokeStyle='#09152e';
    for (const star of targets) {
      const {id,x,y,name,color,mag}=star;
      if (!priority(star) && (mag>1.6 || count >= (size<380?6:11))) continue;
      const w=ctx.measureText(name).width+8, h=17, gap=id===active?12:7;
      const candidates = [[x+gap,y-h/2],[x-gap-w,y-h/2],[x-w/2,y+gap],[x-w/2,y-gap-h]];
      for (const [a,b] of candidates) {
        if (Math.hypot(Math.abs(a+w/2)+w/2,Math.abs(b+h/2)+h/2)>radius-1) continue;
        if (obstacles.some(rect=>a<rect.x+rect.w && a+w>rect.x && b<rect.y+rect.h && b+h>rect.y)) continue;
        ctx.fillStyle=id===active?'#ffdb85':color||'#dce7ff';
        ctx.strokeText(name,a+4,b+h/2); ctx.fillText(name,a+4,b+h/2);
        star.box={x:a,y:b,w,h};
        obstacles.push(star.box);
        count++;
        break;
      }
    }
    if(skyline) ctx.restore();
    return targets;
  }

  function bodyHorizon(A,id,when,obs,refraction='normal') {
    const eq = A.Equator(id,when,obs,true,true);
    const h = A.Horizon(when,obs,eq.ra,eq.dec,refraction);
    return {alt:h.altitude,az:h.azimuth};
  }

  function starHorizon(A,vector,rotation,refraction='normal') {
    const h = A.HorizonFromVector(A.RotateVector(rotation,vector),refraction);
    return {alt:h.lat,az:h.lon};
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {project,bodyHorizon,starHorizon,twoHourPath};
    return;
  }

  function starObject(A,[ra,dec,mag,name]) {
    const epoch = new Date('2000-01-01T12:00Z');
    return {name,id:name,mag,vector:A.VectorFromSphere(new A.Spherical(dec,ra*15,1),epoch)};
  }

  // The comparison exercises share the chart's coordinate and track calculations.
  window.skyChart = {project, twoHourPath, bodyHorizon, starHorizon, starObject, draw, patterns,
    text:()=>localized('map',labels)};
  window.openSkyMap = function openSkyMap(date = new Date(),targetId) {
    if (document.getElementById('sky-map')) return;
    const d = localized('map',labels);
    const dialog = document.createElement('dialog');
    dialog.id = 'sky-map';
    dialog.setAttribute('aria-labelledby','sky-map-title');
    dialog.innerHTML = `
      <div class="sm-top">
        <h2 id="sky-map-title">${d.title}</h2><span class="sm-place"></span>
        <button class="sm-close" aria-label="${d.close}" autofocus>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg>
        </button>
      </div>
      <div class="sm-main">
        <canvas aria-label="${d.diagram}" aria-describedby="sm-describe" role="img"></canvas>
        <div class="sm-control">
          <div class="sm-date">
            <time></time>
            <span class="sm-time"></span>
          </div>
          <div class="sm-range">
            <button type="button" class="sm-play" aria-label="${d.play}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L20 12L7 20Z"/></svg>
            </button>
            <input type="range" min="0" step="1" aria-label="${d.time}">
          </div>
          <div class="sm-study">
            <select aria-label="${d.object}" aria-describedby="sm-describe"></select>
            <div class="sm-angles">
              <div><span>${d.altitude}</span><b class="sm-alt"></b></div>
              <div><span>${d.azimuth}</span><b class="sm-az"></b></div>
            </div>
            <p class="sm-note"></p>
            <button type="button" class="sm-other" hidden></button>
            <span class="sm-sr" id="sm-describe" role="status" aria-atomic="true"></span>
          </div>
          <p class="sm-hint">${d.challenge}</p>
          <label><input class="sm-path" type="checkbox"> ${d.path}</label>
          <p class="sm-later" hidden></p>
          <label><input class="sm-lines" type="checkbox" checked> ${d.lines}</label>
          <button type="button" class="sm-compare" aria-haspopup="dialog">${d.compare}</button>
        </div>
      </div>
      <p class="sm-guide">${d.guide}</p>
      <div class="sm-credit">
        <span>${d.credit} · <a href="https://github.com/astronexus/HYG-Database" target="_blank" rel="noopener">HYG v4.1</a> · David Nash / Astronexus ·
          <a href="vendor/sky-stars-LICENSE.txt" target="_blank" rel="noopener">CC BY-SA 4.0</a></span>
        <span>Astronomy Engine</span>
      </div>`;
    const get = selector => dialog.querySelector(selector);
    get('.sm-close').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r=dialog.getBoundingClientRect();
      if (event.clientX<r.left || event.clientY<r.top || event.clientX>r.right || event.clientY>r.bottom) dialog.close();
    });
    get('.sm-place').textContent = displayPlaceName(LOC);
    document.body.append(dialog);
    dialog.showModal();
    if (!window.Astronomy) {
      get('.sm-main').textContent = t('err_astro_missing');
      dialog.onclose = () => dialog.remove();
      return;
    }

    const canvas = get('canvas'), select = get('select'), play = get('.sm-play');
    const slider = get('[type="range"]'), lines = get('.sm-lines'), track = get('.sm-path');
    const A = Astronomy, obs = observer();
    const stars = (window.skyStars || []).map(row=>starObject(A,row));
    const polar = stars.find(o=>o.id==='Polaris');
    if (polar) polar.name=d.polaris;
    const bodies = [
      ['Sun',d.sun,'#ffce61'],['Moon',d.moon,'#fff8e4'],
      ['Mercury',t('planet_mercury'),'#dfd0ba'],['Venus',t('planet_venus'),'#ffe9af'],
      ['Mars',t('planet_mars'),'#ffa38a'],['Jupiter',t('planet_jupiter'),'#ffcd9c'],['Saturn',t('planet_saturn'),'#f7d890']
    ].map(([id,name,color])=>({id,name,color,mag:0}));

    function addGroup(title, objects) {
      const group = document.createElement('optgroup');
      group.label = title;
      objects.forEach(o=>group.append(new Option(o.name,o.id)));
      select.append(group);
    }
    addGroup(d.solar,bodies);
    addGroup(d.stars,stars.filter(o=>o.name).sort((a,b)=>a.name.localeCompare(b.name,localeTag())));

    const day = skyExplorer.localDay(date);
    let at = date;
    if (!targetId) {
      const midnight = skyExplorer.atHour(day,0);
      const next = skyExplorer.atHour(skyExplorer.shiftDay(day,1),0);
      const dusk = searchAlt(A.Body.Sun, obs, -6, -1, midnight, (next-midnight)/86400000);
      at = skyExplorer.observingTime(day,dusk);
    }
    // Keep the correct observing night for eastern longitudes. Resolve noon
    // independently at both ends because DST changes the elapsed duration.
    const atDay = skyExplorer.localDay(at);
    const noonDay = at < skyExplorer.atHour(atDay) ? skyExplorer.shiftDay(atDay,-1) : atDay;
    const start = +skyExplorer.atHour(noonDay), end = +skyExplorer.atHour(skyExplorer.shiftDay(noonDay,1));
    slider.max = (end-start)/60000;
    slider.value = Math.floor((at-start)/60000);
    // Keep an exact recommendation instant until the user moves the minute slider.
    let exact = +at;
    const currentTime = () => new Date(exact ?? start+slider.value*60000);
    const fullDate = new Intl.DateTimeFormat(localeTag(), {timeZone:TZ,year:'numeric',month:'short',day:'numeric'});
    const clock = new Intl.DateTimeFormat(localeTag(), {timeZone:TZ,hour:'2-digit',minute:'2-digit',timeZoneName:'shortOffset'});
    const degrees = new Intl.NumberFormat(localeTag(), {minimumFractionDigits:1,maximumFractionDigits:1});
    let targets = [], timer = 0, first = true;

    function update() {
      const when = currentTime();
      const skyline=window.siteHorizon?.profile(obs.latitude,obs.longitude);
      const blocked=o=>skyline && o.alt<=siteHorizon.at(skyline,o.az);
      const obstruction=skyline && SkyLab.strings('horizon').hidden;
      const rotation = A.Rotation_EQJ_HOR(when,obs);
      const sky = bodies.map(body=>({...body,...bodyHorizon(A,body.id,when,obs)}));
      const sunAlt = bodyHorizon(A,'Sun',when,obs,null).alt;
      const light = sky[0].alt>=0 ? 0 : sunAlt>=-18 ? 1 : 2;
      for (const star of stars) {
        sky.push({...star,...starHorizon(A,star.vector,rotation)});
      }
      if (first) {
        // Prefer a high planet or the Moon, otherwise pick a bright star above the horizon.
        const candidate = sky.slice(1,7).sort((a,b)=>b.alt-a.alt).find(o=>o.alt>10 && !blocked(o))
          || sky.slice(7).find(o=>o.name&&o.alt>10 && !blocked(o))
          || sky.slice(1).find(o=>o.name && o.alt>10);
        select.value = targetId && sky.some(o=>o.id===targetId) ? targetId : candidate?.id || 'Sun';
        first = false;
      }
      const current = sky.find(o=>o.id===select.value);
      const path=track.checked ? twoHourPath(A,current,when,obs) : [];
      targets = draw(canvas,sky,lines.checked,current.id,light,path,skyline);
      const later=get('.sm-later');
      later.hidden=!track.checked;
      if (track.checked) {
        const last=path[path.length-1];
        const delta=last.alt-current.alt;
        const ending=new Date(+when+7200000);
        const timeLabel=(skyExplorer.localDay(when)===skyExplorer.localDay(ending)?'':fullDate.format(ending)+' ')+clock.format(ending);
        later.textContent=[d.later,timeLabel,last.alt<0 ? d.belowLater : blocked(last) ? obstruction : observing.bearing(last.az),
          d.altitude+' '+degrees.format(last.alt)+'°',Math.abs(delta)<1?d.steady:delta>0?d.upward:d.downward].join(' · ');
      }
      const dateText = fullDate.format(when), timeText = clock.format(when);
      get('time').dateTime = when.toISOString();
      get('time').textContent = dateText+' · '+d.sky[light];
      get('.sm-time').textContent = timeText+' · '+TZ.replaceAll('_',' ');
      slider.setAttribute('aria-valuetext',dateText+', '+timeText);
      get('.sm-alt').textContent = degrees.format(current.alt)+'°';
      get('.sm-az').textContent = degrees.format(Math.round(current.az*10)%3600/10)+'° · '+observing.bearing(current.az);
      const group = patterns.findIndex(group=>group.some(path=>path.includes(current.id)));
      const info = [];
      if (group>=0 && lines.checked) info.push(d.patterns[group]);
      if (current.alt<0) info.push(d.below);
      else if(blocked(current)) info.push(obstruction);
      if (current.id==='Sun') info.push(d.caution);
      else if (sunAlt>-6) info.push(d.daylight);
      get('.sm-note').textContent = info.join(' · ');
      const other = get('.sm-other');
      const replacement = (current.alt<0 || blocked(current)) && sky.find(o=>o.name && o.alt>15 && o.id!=='Sun' && !blocked(o));
      other.hidden=!replacement;
      if (replacement) {
        other.textContent=d.alternative+' · '+replacement.name;
        other.onclick=()=>{setPlaying(false); select.value=replacement.id; update(); select.focus();};
      }
      if (!timer) {
        get('#sm-describe').textContent=[current.name,timeText,d.altitude,get('.sm-alt').textContent,
          d.azimuth,get('.sm-az').textContent,...info,track.checked?later.textContent:''].filter(Boolean).join(', ');
      }
      get('.sm-hint').textContent = current.id==='Polaris' && current.alt>=0 ? d.poleHint : d.challenge;
    }

    function setPlaying(run) {
      clearInterval(timer);
      timer = 0;
      play.setAttribute('aria-label',run?d.pause:d.play);
      play.title = run?d.pause:d.play;
      play.querySelector('path').setAttribute('d',run?'M6 4H10V20H6ZM14 4H18V20H14Z':'M7 4L20 12L7 20Z');
      if (!run) {update();return;}
      exact=null;
      if (+slider.value===+slider.max) { slider.value=0; update(); }
      timer = setInterval(()=>{
        slider.stepUp(5);
        update();
        if (+slider.value>=+slider.max) setPlaying(false);
      },125);
    }

    play.onclick = () => setPlaying(!timer);
    slider.oninput = () => { exact=null; setPlaying(false); };
    get('.sm-compare').onclick=()=>{ setPlaying(false); window.openHemispheres(currentTime()); };
    select.onchange = lines.onchange = track.onchange = update;
    canvas.onclick = event => {
      const r = canvas.getBoundingClientRect();
      const x=event.clientX-r.left-r.width/2, y=event.clientY-r.top-r.height/2;
      const dist = o=>Math.hypot(o.x-x,o.y-y);
      const hit = targets.find(({box})=>box && x>=box.x && x<=box.x+box.w && y>=box.y && y<=box.y+box.h)
        || targets.filter(o=>dist(o)<11).sort((a,b)=>dist(a)-dist(b))[0];
      if (hit) {select.value=hit.id; update();}
    };
    const resize = new ResizeObserver(update);
    dialog.onclose = () => {
      clearInterval(timer);
      resize.disconnect();
      dialog.remove();
    };
    update();
    resize.observe(canvas);
  };
})();
