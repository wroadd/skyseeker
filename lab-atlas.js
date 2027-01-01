/* Lunar north up, east right. All surface coordinates are east-positive
   selenographic degrees, referred to the mean Earth / polar axis system.
   https://planetarynames.wr.usgs.gov/ (IAU centres and diameters)
   https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html (module sites) */
(() => {
  'use strict';
  const sites=[
    // name, latitude, longitude, diameter in km, minimum suggested equipment
    ['Mare Imbrium',34.72,-14.91,1145.53,0],
    ['Mare Tranquillitatis',8.35,30.83,875.75,0],
    ['Mare Serenitatis',27.29,18.36,674.28,0],
    ['Mare Humorum',-24.48,-38.57,419.67,0],
    ['Mare Crisium',16.18,59.10,555.92,0],
    ['Tycho',-43.30,-11.22,85.29,1],
    ['Copernicus',9.62,-20.08,96.07,1],
    ['Clavius',-58.62,-14.73,230.77,1],
    ['Plato',51.62,-9.38,100.68,2],
    ['Aristarchus',23.73,-47.49,39.99,2],
    ['Apollo 11',0.67416,23.47314,0,3],
    ['Apollo 12',-3.0128,-23.4219,0,3],
    ['Apollo 14',-3.64589,-17.47194,0,3],
    ['Apollo 15',26.13239,3.63330,0,3],
    ['Apollo 16',-8.9734,15.5011,0,3],
    ['Apollo 17',20.19,30.77,0,3]
  ];
  const rad=Math.PI/180;
  const unit=(x,y,z)=>{const len=Math.hypot(x,y,z);return [x/len,y/len,z/len];};
  const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const cross=(u,v)=>unit(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);
  const clamp=x=>Math.min(1,Math.max(-1,x));

  function geometry(A,date) {
    const {elat,elon}=A.Libration(date);
    const B=elat*rad, L=elon*rad, sb=Math.sin(B), cb=Math.cos(B);
    // Moon-to-Earth and Moon-to-Sun vectors in J2000 equatorial coordinates.
    const {gc,hc,phase_fraction}=A.Illumination('Moon',date);
    const axis=A.RotationAxis('Moon',date).north;
    const front=unit(-gc.x,-gc.y,-gc.z), sun=unit(-hc.x,-hc.y,-hc.z);
    const east=cross([axis.x,axis.y,axis.z],front), north=cross(front,east);
    const sx=dot(east,sun),sy=dot(north,sun),sz=dot(front,sun);
    function project(lat,lon) {
      const b=lat*rad,l=lon*rad-L;
      const along=Math.cos(b)*Math.cos(l);
      const x=Math.cos(b)*Math.sin(l),y=cb*Math.sin(b)-sb*along,z=sb*Math.sin(b)+cb*along;
      return {x,y,z,sunAlt:Math.asin(clamp(sx*x+sy*y+sz*z))/rad};
    }
    function inverse(x,y,z) {
      const lon=L+Math.atan2(x,cb*z-sb*y);
      return {lat:Math.asin(clamp(cb*y+sb*z))/rad,lon:(lon/rad+540)%360-180};
    }
    return {elat,elon,sx,sy,sz,sb,cb,L,phase:phase_fraction,project,inverse};
  }
  if(typeof module!=='undefined' && module.exports) {
    module.exports={sites,geometry};
    return;
  }

  // Inverse orthographic projection. Apply the same transform to the NASA
  // texture and the pins. Night-side contrast is enhanced for teaching.
  function paint(canvas,model,texture) {
    const ctx=canvas.getContext('2d'),size=canvas.width;
    const frame=ctx.createImageData(size,size);
    const {sx,sy,sz,L,sb,cb}=model;
    for(let j=0;j<size;++j) for(let i=0;i<size;++i) {
      const x=(i+.5)*2/size-1,y=1-(j+.5)*2/size;
      const z2=1-x*x-y*y;
      if(z2<=0) continue;
      const z=Math.sqrt(z2);
      let surface=177;
      if(texture) {
        const {pixels,width,height}=texture;
        const lon=L+Math.atan2(x,cb*z-sb*y);
        const u=Math.floor(width*(1.5+lon/(2*Math.PI)))%width;
        const v=Math.min(height-1,Math.floor(height*(.5-Math.asin(clamp(cb*y+sb*z))/Math.PI)));
        surface=192+1.48*(pixels[(v*width+u)*4+1]-172);
      }
      const incidence=Math.max(0,sx*x+sy*y+sz*z);
      const value=surface*(.18+.96*Math.pow(incidence,.30));
      const k=(j*size+i)*4;
      frame.data[k]=value;
      frame.data[k+1]=value+2;
      frame.data[k+2]=value+(incidence?7:19);
      frame.data[k+3]=255*Math.min(1,z2*size/4);
    }
    ctx.putImageData(frame,0,0);
  }

  SkyLab.register('atlas',{
    hu:{
      guide:'Válassz egy jelölőt a Holdon! Hasonlítsd össze ugyanazt a helyet a két napon. A holdi észak felül van.',
      gear:'Mivel figyeled meg a Holdat?',eye:'Szabad szem',bin:'Kézi látcső',scope:'Távcső',feature:'Hely a Holdon',other:'Összehasonlítás dátuma',
      light:'Napfényben',dark:'Éjszakai oldal',low:'Súroló fény, hosszú árnyékok',
      sea:'A sötét síkságot régen láva borította. Figyeld meg a körvonalát!',
      crater:'Becsapódási kráter. Alacsony napállásnál a perem hosszú árnyékot vet.',
      land:'Az Apollo leszállóhelyét jelöltük. A hátrahagyott felszerelés földi távcsővel nem látható.',
      distance:'Ennyi ideig tartana átszelni 100 km/h sebességgel',sun:'A Nap magassága a kiválasztott holdi ponton',
      pick:'Megvilágított célpontok az első képen',hidden:'A Hold innen most takarásban van vagy a látóhatár alatt jár.',
      method:'A Föld középpontjából számolt nézet követi a Hold látszólagos billegését. Az éjszakai oldalt kivilágosítottuk. A domborzati árnyékokat és a fogyatkozásokat nem ábrázoljuk.',
      texture:'A felszíni kép nem töltődött be. A jelölők a helyükön maradtak.'
    },
    en:{
      guide:'Choose a marker on the Moon. Compare the same spot on two dates. Lunar north is up.',
      gear:'What will you observe with?',eye:'Naked eye',bin:'Binoculars',scope:'Telescope',feature:'Lunar feature',other:'Comparison date',
      light:'In sunlight',dark:'Night side',low:'Low sunlight, long shadows',
      sea:'Lava once flooded this dark plain. Look for its outline.',
      crater:'Impact crater. The rim casts a long shadow when the Sun is low.',
      land:'The marker shows the Apollo landing site. The equipment left behind is too small to see with a telescope on Earth.',
      distance:'Time to cross at 100 km/h',sun:'Height of the Sun at the selected lunar site',
      pick:'Sunlit targets in the first view',hidden:'The Moon is obstructed or below your horizon at this time.',
      method:'The view from Earth’s centre includes the Moon’s apparent rocking. The night side is brightened. Terrain shadows and eclipses are omitted.',
      texture:'The surface image did not load. The markers remain in place.'
    },
    de:{
      guide:'Wähle eine Markierung auf dem Mond. Vergleiche denselben Ort an beiden Tagen. Mondnorden ist oben.',
      gear:'Womit beobachtest du den Mond?',eye:'Bloßes Auge',bin:'Fernglas',scope:'Teleskop',feature:'Ort auf dem Mond',other:'Vergleichsdatum',
      light:'Im Sonnenlicht',dark:'Nachtseite',low:'Flaches Licht, lange Schatten',
      sea:'Lava bedeckte einst diese dunkle Ebene. Achte auf ihre Umrisse.',
      crater:'Einschlagkrater. Bei tief stehender Sonne wirft der Rand lange Schatten.',
      land:'Die Markierung zeigt die Apollo-Landestelle. Die Geräte dort sind mit einem Teleskop von der Erde aus nicht erkennbar.',
      distance:'Fahrzeit bei 100 km/h',sun:'Sonnenhöhe am gewählten Ort auf dem Mond',
      pick:'Beleuchtete Ziele im ersten Bild',hidden:'Der Mond ist hier verdeckt oder unter dem Horizont.',
      method:'Die Ansicht vom Erdmittelpunkt zeigt die scheinbare Taumelbewegung des Mondes. Die Nachtseite ist aufgehellt. Geländeschatten und Finsternisse sind nicht abgebildet.',
      texture:'Das Oberflächenbild konnte nicht geladen werden. Die Markierungen sind weiterhin sichtbar.'
    }
  }, (root,L,ctx)=>{
    const $=selector=>root.querySelector(selector);
    const angle=n=>n.toLocaleString(ctx.tag,{maximumFractionDigits:1})+'°';
    const date=ctx.date.toLocaleDateString('sv-SE',{timeZone:ctx.zone});
    const clock=ctx.date.toLocaleTimeString('en-GB',{timeZone:ctx.zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
    const hour=+clock.slice(0,2)+Number(clock.slice(3))/60;
    const gear=[L.eye,L.bin,L.scope];
    const start='1900-01-01', end='2100-12-31';
    root.innerHTML=`
      <p>${L.guide}</p>
      <div class="lab-grid">
        <label>${t('choose_date')}<input id="atlas-start" type="date" min="${start}" max="${end}" required></label>
        <label>${L.other}<input id="atlas-end" type="date" min="${start}" max="${end}" required></label>
      </div>
      <div id="atlas-pair" class="lab-grid" dir="ltr"></div>
      <p class="lab-note" id="atlas-fallback" hidden>${L.texture}</p>
      <div class="lab-row">
        <label>${L.feature}<select id="atlas-feature"></select></label>
        <label>${L.gear}<select id="atlas-gear"></select></label>
      </div>
      <section id="atlas-info" class="lab-panel" aria-live="polite"></section>
      <div><h3>${L.pick}</h3><div id="atlas-picks" class="lab-row"></div></div>
      <details>
        <summary>${t('libration')}</summary><p>${L.method}</p>
        <p><a href="https://science.nasa.gov/moon/daily-moon-guide/" target="_blank" rel="noopener noreferrer">NASA</a> ·
          <a href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noopener noreferrer">LRO</a> ·
          <a href="https://planetarynames.wr.usgs.gov/" target="_blank" rel="noopener noreferrer">IAU / USGS</a> ·
          <a href="https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html" target="_blank" rel="noopener noreferrer">Apollo</a></p>
      </details>`;
    const select=$('#atlas-feature'),equipment=$('#atlas-gear'),pair=$('#atlas-pair');
    for(const [i,[name]] of sites.entries()) select.add(new Option(name,i));
    for(const [i,name] of gear.entries()) equipment.add(new Option(name,i));
    $('#atlas-start').value=date;
    $('#atlas-end').value=skyExplorer.shiftDay(date,date>'2100-12-24'?-7:7);
    let views=[],texture,ready=false;
    const describe=alt=>alt<=0?L.dark:alt<15?L.low:L.light;
    function recommended() {
      const first=views[0],level=+equipment.value;
      return first.points.map((p,i)=>({i,score:sites[i][4]===0?p.sunAlt*0.25:50-Math.abs(15-p.sunAlt)}))
        .filter(({i})=>sites[i][4]<=level && first.points[i].sunAlt>0 && first.points[i].z>0)
        .sort((a,b)=>b.score-a.score).slice(0,3);
    }
    function describeSelection() {
      if(!views.length) return;
      const index=+select.value;
      const [name,lat,lon,km,level]=sites[index];
      const min=Math.round(km*.6);
      const info=$('#atlas-info');
      info.innerHTML=`<h3>${name}</h3>
        <p>${level===3?L.land:level===0?L.sea:L.crater}</p>
        ${km?`<p>${gear[level]} · ${Math.round(km).toLocaleString(ctx.tag)} km · ${L.distance} ≈ ${tf('fmt_hm',{h:Math.floor(min/60),m:min%60})}</p>`:''}
        <small>${t('manual_lat')} ${angle(lat)} · ${t('manual_lon')} ${angle(lon)}</small>
        <p>${L.sun} · A ${angle(views[0].points[index].sunAlt)} · B ${angle(views[1].points[index].sunAlt)}</p>`;
      for(const {card,points} of views){
        card.querySelectorAll('.edu-pin').forEach(button=>{
          button.setAttribute('aria-pressed',String(+button.dataset.feature===index));
        });
        card.querySelector('output').textContent=name+' · '+describe(points[index].sunAlt);
      }
      const picks=$('#atlas-picks');
      picks.replaceChildren();
      for(const [rank,{i}] of recommended().entries()){
        const btn=document.createElement('button');
        btn.textContent=sites[i][0];
        btn.setAttribute('aria-pressed',String(index===i));
        btn.onclick=()=>{select.value=i;describeSelection();picks.children[rank]?.focus();};
        picks.append(btn);
      }
      if(!picks.childElementCount){
        const change=document.createElement('button'), input=$('#atlas-start');
        change.textContent=t('next_day');
        change.disabled=input.value===end;
        change.onclick=()=>{
          if(!input.reportValidity() || input.value>=end)return;
          input.value=skyExplorer.shiftDay(input.value,1);
          refresh(true);
          input.focus();
        };
        picks.append((0).toLocaleString(ctx.tag),change);
      }
    }

    function build(day,i) {
      const when=zonePicker.atHour(day,hour,ctx.zone);
      const model=geometry(Astronomy,when);
      const points=sites.map(([,lat,lon])=>model.project(lat,lon));
      const p=skyChart.bodyHorizon(Astronomy,'Moon',when,ctx.obs);
      const card=document.createElement('section');
      card.dir=document.documentElement.dir || 'ltr';
      card.className='lab-panel edu-lunar';
      card.innerHTML=`<strong>${i===0?'A':'B'} · ${when.toLocaleString(ctx.tag,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:ctx.zone})}</strong>
        <p>${t('illumination')} · ${percentLabel(Math.round(model.phase*100))}</p>
        <div class="edu-disk" dir="ltr"><canvas width="520" height="520" aria-hidden="true"></canvas></div>
        <output></output>
        <small>${p.alt<=SkyLab.mask(p.az,ctx.obs)?L.hidden:t('altitude')+' '+angle(p.alt)+' · '+observing.bearing(p.az)}</small>`;
      const disk=card.querySelector('.edu-disk'),canvas=disk.querySelector('canvas');
      if(ready) paint(canvas,model,texture);
      for(const [j,point] of points.entries()){
        if(point.z<0) continue;
        const btn=document.createElement('button');
        btn.className='edu-pin';
        btn.dataset.feature=j;
        btn.dataset.kind=sites[j][4]===3?'landing':'landmark';
        btn.setAttribute('aria-label',sites[j][0]+' · '+describe(point.sunAlt));
        btn.title=btn.getAttribute('aria-label');
        btn.style.left=(50+50*point.x)+'%';
        btn.style.top=(50-50*point.y)+'%';
        btn.onclick=()=>{select.value=j;describeSelection();};
        disk.append(btn);
      }
      return {card,canvas,points,model};
    }
    function refresh(auto=false){
      const inputs=[$('#atlas-start'),$('#atlas-end')];
      if(inputs.some(input=>!input.validity.valid)) return;
      views=inputs.map((input,i)=>build(input.value,i));
      pair.replaceChildren(...views.map(v=>v.card));
      if(auto) select.value=recommended()[0]?.i??0;
      describeSelection();
    }
    $('#atlas-start').onchange=$('#atlas-end').onchange=()=>refresh();
    select.onchange=describeSelection;
    equipment.onchange=()=>{
      select.value=recommended()[0]?.i??select.value;
      describeSelection();
    };
    refresh(true);
    window.lunarTexture.then(data=>{
      if(ctx.signal.aborted) return;
      texture=data;
      ready=true;
      $('#atlas-fallback').hidden=!!data;
      for(const {canvas,model} of views) paint(canvas,model,data);
    });
  });
})();
