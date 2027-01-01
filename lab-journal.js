/* Local observing journal. Keep site coordinates out of the database.
   Anonymous exports use an allowlist, never arbitrary text or attachments. */
(() => {
  'use strict';
  const fields=[
    'Alkaid Mizar Alioth Megrez Phecda Merak Dubhe',
    'Caph Schedar Cih Ruchbah Segin',
    'Betelgeuse Bellatrix Mintaka Alnilam Alnitak Rigel Saiph',
    'Acrux Gacrux Mimosa Imai Ginan',
    'Deneb Sadr Albireo Fawaris Aljanah',
    'Markab Scheat Alpheratz Algenib'
  ].map(names=>names.split(' '));
  function anonymous({time,site,field,guess,seen,cloud,moonLight,moonAltitude,sunAltitude,above}) {
    return {time,site,field:fields[field],guess,seen,cloud,moonLight,moonAltitude,sunAltitude,above};
  }
  function connect(){
    return new Promise((resolve,reject)=>{
      const db=indexedDB.open('skyseeker.journal.v1',1);
      db.onupgradeneeded=()=>db.result.createObjectStore('entries',{keyPath:'id',autoIncrement:true});
      db.onerror=()=>reject(db.error);
      db.onsuccess=()=>{db.result.onversionchange=()=>db.result.close();resolve(db.result);};
    });
  }
  function transact(db,action,value){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('entries',action==='getAll'?'readonly':'readwrite');
      const store=tx.objectStore('entries');
      const req=action==='getAll'?store.getAll():store[action](value);
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={fields,anonymous};return;}
  SkyLab.register('journal',{
    hu:{
      start:'Hány csillagot látsz szabad szemmel? Tippelj, majd jelöld be a látottakat. Ha egyet sem találsz, hagyd üresen a jelölőnégyzeteket, és mentsd el a próbát.',
      site:'Hely típusa',city:'Város',rural:'Vidék',field:'Csillagcsoport',guess:'Hányat vársz?',seen:'Látott csillagok',
      dark:'A halványabb csillagok könnyebben eltűnnek a világos égen. Minél nagyobb a fényességet jelző szám, annál halványabb a csillag. A szürke pontok a látóhatár alatt vagy takarásban vannak.',
      bright:'Még világos lehet. A sötétebb éghez várd meg, amíg a Nap legalább 18 fokkal a látóhatár alá kerül.',
      note:'Mire figyeltél fel?',draw:'Helyi fénykép vagy rajz',clear:'Kép törlése',
      privacy:'A napló csak ebben a böngészőben marad meg. A böngészőadatok törlésével elveszik. Az exportból kimaradnak a koordináták, a képek és a jegyzetek.',
      compare:'Város és vidék',match:'Ugyanazt a csillagcsoportot figyeld meg mindkét helyen. Hasonló felhőzet, holdfény és látómagasság mellett hasonlítsd össze a két eredményt.',
      history:'Korábbi próbák',export:'Mérések letöltése',remove:'Bejegyzés törlése',saved:'A megfigyelést elmentettem.',failed:'A böngésző nem tudta elérni a naplót. Ellenőrizd a tárhelyet és az engedélyeket.',
      fileError:'Válassz kisebb képet JPEG, PNG vagy WebP formátumban.',invalid:'Ez a helyi időpont nem létezik. Válassz másikat.'
    },
    en:{
      start:'How many stars can you see with the naked eye? Guess, then tick the ones you spot. If you see none, leave all the boxes empty and save the attempt.',
      site:'Site type',city:'City',rural:'Countryside',field:'Star pattern',guess:'How many do you expect?',seen:'Stars seen',
      dark:'A bright sky hides faint stars first. A larger magnitude means a fainter star. Grey points are below the horizon or obstructed.',
      bright:'The sky may still be bright. For a darker sky wait until the Sun is at least 18 degrees below the horizon.',
      note:'What did you notice?',draw:'Local photo or sketch',clear:'Clear image',
      privacy:'Entries stay in this browser only. Clearing browser data removes them. Exports omit coordinates, images and notes.',
      compare:'City and countryside',match:'Observe the same star pattern in both places. Compare results with similar cloud cover, moonlight and height above the horizon.',
      history:'Previous attempts',export:'Download observations',remove:'Delete entry',saved:'Observation saved.',failed:'The browser could not access the journal. Check storage and permissions.',
      fileError:'Choose a smaller JPEG, PNG or WebP image.',invalid:'This local time does not exist. Choose a different time.'
    },
    de:{
      start:'Wie viele Sterne siehst du mit bloßem Auge? Schätze zuerst und markiere dann alle entdeckten Sterne. Siehst du keinen, lass die Kästchen leer und speichere den Versuch.',
      site:'Standorttyp',city:'Stadt',rural:'Land',field:'Sternmuster',guess:'Wie viele erwartest du?',seen:'Gesehene Sterne',
      dark:'Schwache Sterne verschwinden zuerst am hellen Himmel. Je größer die Helligkeitszahl, desto schwächer der Stern. Graue Punkte liegen unter dem Horizont oder sind verdeckt.',
      bright:'Es könnte noch hell sein. Für einen dunkleren Himmel warte, bis die Sonne mindestens 18 Grad unter dem Horizont steht.',
      note:'Was ist dir aufgefallen?',draw:'Lokales Foto oder Skizze',clear:'Bild löschen',
      privacy:'Die Einträge bleiben in diesem Browser. Beim Löschen der Browserdaten gehen sie verloren. Der Export enthält keine Koordinaten, Bilder oder Notizen.',
      compare:'Stadt und Land',match:'Beobachte dasselbe Sternmuster an beiden Orten. Vergleiche die Ergebnisse bei ähnlicher Bewölkung, ähnlichem Mondlicht und ähnlicher Höhe über dem Horizont.',
      history:'Frühere Versuche',export:'Beobachtungen herunterladen',remove:'Eintrag löschen',saved:'Beobachtung gespeichert.',failed:'Das Tagebuch ist nicht verfügbar. Prüfe Speicherplatz und Berechtigungen.',
      fileError:'Wähle ein kleineres Bild im JPEG-, PNG- oder WebP-Format.',invalid:'Diese Ortszeit existiert nicht. Wähle eine andere Zeit.'
    }
  }, (root,L,ctx)=>{
    const $=selector=>root.querySelector(selector);
    const A=Astronomy, catalogue=fields.map(f=>f.map(name=>skyChart.starObject(A,window.skyStars.find(row=>row[3]===name))));
    const map=skyChart.text();
    const fieldName=i=>map.patterns[i];
    const label=key=>L[key]||t(key);
    const dateString=date=>date.toLocaleDateString('sv-SE',{timeZone:ctx.zone})+'T'+date.toLocaleTimeString('en-GB',{timeZone:ctx.zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
    const percent=x=>x==null?'—':percentLabel(x);
    const moonText=r=>t('lbl_moon_local')+' · '+t('illumination')+' '+percent(r.moonLight)+' · '+t('plan_height')+' '+r.moonAltitude+'°';
    root.innerHTML=`
      <p class="lab-answer">${L.start}</p>
      <form id="journal-form">
        <div class="lab-row">
          <label>${t('choose_date')} · ${ctx.zone}<input id="journal-time" type="datetime-local" required min="1900-01-01T00:00" max="2099-12-31T23:59"></label>
          <label>${L.site}<select id="journal-site"><option value="city">${L.city}</option><option value="rural">${L.rural}</option></select></label>
          <label>${t('plan_weather')} (%)<input type="number" placeholder="—" id="journal-cloud" min="0" max="100"></label>
        </div>
        <div class="lab-row">
          <label>${L.field}<select id="journal-field"></select></label>
          <label>${L.guess}<input type="number" id="journal-guess" min="0" required></label>
        </div>
        <p id="journal-conditions"></p><small id="journal-day" hidden>${L.bright}</small>
        <div class="lab-grid lab-panel">
          <div><svg id="journal-sky" viewBox="0 0 310 235" aria-hidden="true"></svg>
          <small>${L.dark}</small></div>
          <div><strong id="journal-count"></strong><div id="journal-stars"></div></div>
        </div>
        <label>${L.note}<textarea rows="2" id="journal-note" maxlength="1500"></textarea></label>
        <details><summary>${L.draw}</summary>
          <input id="journal-photo" type="file" accept="image/jpeg,image/png,image/webp" aria-label="${L.draw}">
          <canvas width="720" height="420" id="journal-pad" aria-label="${L.draw}"></canvas>
          <button type="button" id="journal-clear">${L.clear}</button>
        </details>
        <p class="lab-note">${L.privacy}</p>
        <div class="lab-row"><button type="submit" class="primary" id="journal-save" disabled>${t('loc_save')}</button><output id="journal-status" aria-live="polite"></output></div>
      </form>
      <h3>${L.compare}</h3><p>${L.match}</p>
      <div class="lab-grid" id="journal-compare"></div>
      <div class="lab-row"><h3>${L.history}</h3><button id="journal-export" disabled>${L.export} · JSON</button></div>
      <div id="journal-history"></div>
      <small><a href="https://globeatnight.org/campaigns/" target="_blank" rel="noopener">Globe at Night</a> · <a href="https://science.nasa.gov/resource/moon-observation-journal/" target="_blank" rel="noopener">NASA</a> · <a href="vendor/sky-stars-LICENSE.txt">HYG</a></small>`;
    const form=$('#journal-form'), save=$('#journal-save'), status=$('#journal-status'),download=$('#journal-export');
    const date=$('#journal-time'), field=$('#journal-field'), guess=$('#journal-guess'), cloud=$('#journal-cloud');
    fields.forEach((f,i)=>field.add(new Option(fieldName(i),i)));
    const list=$('#journal-stars'), sky=$('#journal-sky'), note=$('#journal-note');
    const pad=$('#journal-pad'), pen=pad.getContext('2d'), photo=$('#journal-photo');
    let db, records=[], conditions, stars, drawing=false, hasImage=false, imageVersion=0, busy=false;
    const message=text=>{status.textContent=text;};
    function measure(f,when){
      const rot=A.Rotation_EQJ_HOR(when,ctx.obs);
      return catalogue[f].map(star=>{
        const {alt,az}=skyChart.starHorizon(A,star.vector,rot);
        const a=az*Math.PI/180, h=alt*Math.PI/180;
        return {...star,alt,az,above:alt>SkyLab.mask(az,ctx.obs),
          vector:[Math.cos(h)*Math.cos(a),Math.cos(h)*Math.sin(a),Math.sin(h)]};
      });
    }
    function selected(){
      return [...list.querySelectorAll('input:checked')].map(input=>input.value);
    }
    function update(){
      const seen=selected();
      $('#journal-count').textContent=L.seen+' · '+seen.length+' / '+stars.length;
      sky.querySelectorAll('g').forEach((el,i)=>el.classList.toggle('checked',seen.includes(stars[i].name)));
    }
    function diagram(){
      // Gnomonic projection on the centre of the field with the zenith up.
      const centre=[0,1,2].map(j=>stars.reduce((s,p)=>s+p.vector[j],0));
      const az=Math.atan2(centre[1],centre[0]), alt=Math.atan2(centre[2],Math.hypot(centre[0],centre[1]));
      const points=stars.map(({vector:[n,e,u]})=>{
        const f=n*Math.cos(az)+e*Math.sin(az), z=Math.sin(alt)*u+Math.cos(alt)*f;
        return [(e*Math.cos(az)-n*Math.sin(az))/z,(Math.sin(alt)*f-Math.cos(alt)*u)/z];
      });
      const scale=1/Math.max(...points.map(([x,y])=>Math.max(Math.abs(x)/130,Math.abs(y)/96)));
      const positions=points.map(([x,y])=>[155+scale*x,117+scale*y]);
      const lines=skyChart.patterns[field.value].map(path=>{
        const pathPoints=path.map(name=>positions[fields[field.value].indexOf(name)]).join(' ');
        return `<polyline points="${pathPoints}" fill="none" stroke="#647591" stroke-width=".8" stroke-dasharray="3 4"/>`;
      });
      sky.innerHTML=lines.join('')+positions.map(([x,y],i)=>`<g transform="translate(${x} ${y})" class="${stars[i].above?'':'hidden-star'}">
        <circle r="14" fill="transparent"/><circle r="${Math.max(1.7,5-stars[i].mag)}"/>
        <text y="-7" text-anchor="middle">${i+1}</text></g>`).join('');
      sky.querySelectorAll('g').forEach((el,i)=>{el.onclick=()=>list.querySelectorAll('input')[i].click();});
    }
    function prepare(auto=false){
      date.setCustomValidity('');
      if(!date.validity.valid)return;
      const [day,hm]=date.value.split('T'), [h,m]=hm.split(':').map(Number);
      const when=zonePicker.atHour(day,h+m/60,ctx.zone);
      if(dateString(when)!==date.value){date.setCustomValidity(L.invalid);return;}
      if(auto){
        const scores=fields.map((f,i)=>Math.min(...measure(i,when).map(s=>s.alt-SkyLab.mask(s.az,ctx.obs))));
        field.value=scores.indexOf(Math.max(...scores));
      }
      stars=measure(field.value,when);
      guess.max=stars.length;
      guess.value='';
      list.replaceChildren();
      for(const [i,s] of stars.entries()){
        const row=document.createElement('label'), box=document.createElement('input');
        box.type='checkbox';box.value=s.name;box.disabled=!s.above;
        row.append(box,`${i+1} · ${s.name} · ${Math.round(s.alt)}° ${observing.bearing(s.az)} · ${s.mag.toLocaleString(ctx.tag)} ${t('magnitude_unit')}`);
        list.append(row);
      }
      conditions={time:when.toISOString(),field:+field.value,above:stars.filter(s=>s.above).map(s=>s.name),
        moonLight:Math.round(100*A.Illumination('Moon',when).phase_fraction),
        moonAltitude:Math.round(skyChart.bodyHorizon(A,'Moon',when,ctx.obs).alt),
        sunAltitude:Math.round(skyChart.bodyHorizon(A,'Sun',when,ctx.obs).alt)};
      $('#journal-conditions').textContent=moonText(conditions);
      $('#journal-day').hidden=conditions.sunAltitude<=-18;
      diagram();update();comparison();message('');
    }
    list.onchange=update;
    date.value=dateString(ctx.date);
    date.oninput=field.onchange=()=>prepare();
    prepare(true);

    function clear(){
      imageVersion++;drawing=hasImage=false;photo.value='';
      pen.fillStyle='#0a1124';pen.fillRect(0,0,pad.width,pad.height);
      save.disabled=!db||busy;
    }
    $('#journal-clear').onclick=clear;
    clear();
    function draw(e){
      const rect=pad.getBoundingClientRect();
      const x=(e.clientX-rect.left)*pad.width/rect.width,y=(e.clientY-rect.top)*pad.height/rect.height;
      if(e.type==='pointerdown'){
        pad.setPointerCapture(e.pointerId);
        drawing=hasImage=true;
        pen.strokeStyle='#ffecb4';pen.lineCap='round';pen.lineWidth=4;
        pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+.1,y);
      }
      if(drawing&&pad.hasPointerCapture(e.pointerId)){pen.lineTo(x,y);pen.stroke();}
    }
    pad.onpointerdown=pad.onpointermove=draw;
    pad.onlostpointercapture=()=>{drawing=false;};
    photo.onchange=async()=>{
      const file=photo.files[0];
      if(!file)return;
      const version=++imageVersion;
      save.disabled=true;
      try{
        if(file.size>20*1024*1024||!['image/jpeg','image/webp','image/png'].includes(file.type)) throw Error();
        const img=await createImageBitmap(file);
        if(version===imageVersion){
          clear();
          const scale=Math.min(pad.width/img.width,pad.height/img.height);
          const w=img.width*scale,h=img.height*scale;
          pen.drawImage(img,(pad.width-w)/2,(pad.height-h)/2,w,h);
          hasImage=true;message('');
        }
        img.close();
      }catch{if(version===imageVersion){message(L.fileError);save.disabled=!db||busy;}}
    };

    function describe(entry){
      const date=new Date(entry.time).toLocaleString(ctx.tag,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
      return [date+' UTC',L.guess+' '+entry.guess+' · '+L.seen+' '+entry.seen.length+' / '+fields[entry.field].length,
        t('plan_weather')+' '+percent(entry.cloud)+' · '+moonText(entry),entry.seen.join(' · ')||'—'].join('\n');
    }
    function comparison(){
      const area=$('#journal-compare');
      area.replaceChildren();
      for(const site of ['city','rural']){
        const matches=records.filter(r=>r.site===site&&r.field===+field.value);
        const card=document.createElement('section'), heading=document.createElement('strong');
        const text=document.createElement('p');
        card.className='lab-panel';
        heading.textContent=label(site)+' · '+fieldName(field.value);
        card.append(heading);
        if(matches.length>1){
          const choose=document.createElement('select');
          choose.setAttribute('aria-label',label(site));
          matches.forEach((r,i)=>choose.add(new Option(r.time.slice(0,16).replace('T',' ')+' UTC · '+r.seen.length,i)));
          choose.onchange=()=>{text.textContent=describe(matches[choose.value]);};
          card.append(choose);
        }
        text.textContent=matches.length?describe(matches[0]):'—';
        card.append(text);area.append(card);
      }
    }
    function render(){
      const area=$('#journal-history');
      area.replaceChildren();
      for(const entry of records){
        const details=document.createElement('details'), summary=document.createElement('summary');
        const text=document.createElement('p'), remove=document.createElement('button');
        summary.textContent=entry.time.slice(0,16).replace('T',' ')+' UTC · '+label(entry.site)+' · '+fieldName(entry.field)+' · '+entry.seen.length+' / '+fields[entry.field].length;
        text.textContent=describe(entry)+'\n'+entry.note;
        details.append(summary,text);
        if(entry.image){
          const img=new Image();
          img.src=entry.image;img.alt=L.draw;img.loading='lazy';
          details.append(img);
        }
        remove.textContent=L.remove;
        remove.onclick=async()=>{
          if(busy||!confirm(L.remove+'?'))return;
          try{
            await transact(db,'delete',entry.id);
            records=records.filter(r=>r.id!==entry.id);
            render();message('');
          }catch{message(L.failed);}
        };
        details.append(remove); area.append(details);
      }
      download.disabled=!records.length;
      comparison();
    }
    form.onsubmit=async e=>{
      e.preventDefault();
      if(!db||busy||save.disabled)return;
      save.disabled=busy=true;
      try{
        const entry={...conditions,site:$('#journal-site').value,guess:+guess.value,
          seen:selected(),cloud:cloud.value===''?null:+cloud.value,note:note.value.trim(),
          image:hasImage?pad.toDataURL('image/jpeg',.87):null};
        entry.id=await transact(db,'add',entry);
        records.unshift(entry);render();
        list.querySelectorAll('input').forEach(box=>{box.checked=false;});
        update();note.value=guess.value=cloud.value='';clear();message(L.saved);
      }catch{message(L.failed);}
      finally{save.disabled=busy=false;}
    };
    download.onclick=()=>{
      const data=JSON.stringify(records.map(anonymous),null,2);
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
      a.download='skyseeker-observations.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    };
    connect().then(async connection=>{
      db=connection;
      if(ctx.signal.aborted){db.close();return;}
      records=(await transact(db,'getAll')).reverse();
      save.disabled=false;
      render();
    }).catch(()=>message(L.failed));
    return ()=>db?.close();
  });
})();
