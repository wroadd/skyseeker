/* Compare observers without changing the saved location or the parent chart. */
(() => {
  'use strict';
  const labels = {
    hu: {
      title:'Égbolt más tájakon', close:'Bezárás', choose:'Válassz feladatot', back:'Két órával korábban', next:'Két órával később',
      steps:['Két félteke','Egyenlítő és sarkvidék','Dél Keresztje'],
      questions:[
        'Budapestről és Fokvárosból ugyanabban a pillanatban nézzük a Holdat. Mi történik a fázisával?',
        'Az Egyenlítőn és az Északi-sarkvidéken is észak felé nézünk. Hol áll magasabban a Sarkcsillag?',
        'Rio de Janeiróból a Dél Keresztjét figyeljük. Két óra múlva magasabban vagy alacsonyabban lesz az Acrux, a kereszt egyik végpontja?'
      ],
      moonOptions:['Ugyanaz a fázis','Ellentétes a fázis'],
      poleOptions:['Az Egyenlítőn','Az Északi-sarkvidéken'],
      crossOptions:['Magasabban','Alacsonyabban','Alig változik (1°-on belül)'],
      why:[
        'A két helyről a Hold napos felének közel ugyanakkora részét látjuk. A korong elfordulhat a látóhatárhoz képest. Az ábrák a két félteke nézetét egyszerűsítve, egymáshoz képest fél fordulattal mutatják.',
        'A Sarkcsillag közel van az északi égi pólushoz. Magassága nagyjából az északi földrajzi szélességgel egyezik meg. Az Egyenlítőn a látóhatár közelében keresd.',
        'A Föld forgása miatt a kereszt a déli égi pólus körül látszik elfordulni. A hosszú szár a Gacruxtól az Acrux felé nagyjából a pólusra mutat. A pólus alatt a látóhatáron van dél.'
      ],
      right:'Eltaláltad!', wrong:'Nézd meg a mérést!', compare:'A számítás eredménye', answer:'Helyes válasz',
      site:['Budapest','Fokváros','Egyenlítő','Északi-sarkvidék','Rio de Janeiro'],
      begin:'Kezdetben', after:'Két óra múlva', altitude:'Magasság', sun:'Nappal vagy szürkületben a csillagok nehezen láthatók.',
      below:'A célpont legalább az egyik nézetben a látóhatár alatt van.', alternative:'Ugrás olyan időpontra, amikor fent van',
      heightGuide:'A grafikon a látóhatártól mért magasságot mutatja két órán át, tízpercenként.', phase:'Megvilágítottság',
      question:'Tippelj, majd nézd meg a számított helyzetet.', more:'Következő feladat', retry:'Újra megpróbálom',
      orientation:'A Hold képe a látóhatár alatt csak szemléltetés.', northStar:'Sarkcsillag'
    },
    en: {
      title:'Skies around the world', close:'Close', choose:'Choose an exercise', back:'Two hours earlier', next:'Two hours later',
      steps:['Two hemispheres','Equator and Arctic','Southern Cross'],
      questions:[
        'Compare the Moon from Budapest and Cape Town at the same instant. What happens to its phase?',
        'Look north from the equator and the Arctic. Where is Polaris higher in the sky?',
        'From Rio de Janeiro, watch the Southern Cross. Will Acrux, one end of the cross, be higher or lower in two hours?'
      ],
      moonOptions:['The same phase','Opposite phases'],
      poleOptions:['At the equator','In the Arctic'],
      crossOptions:['Higher','Lower','Almost unchanged (within 1°)'],
      why:[
        'Both observers see nearly the same fraction of the Moon’s sunlit half. The disk can appear rotated relative to the horizon. The diagrams simplify the two views by rotating one half a turn.',
        'Polaris is close to the north celestial pole. Its altitude roughly matches your northern latitude. At the equator, look for it near the horizon.',
        'As Earth spins, the cross seems to turn around the south celestial pole. Follow the long arm from Gacrux through Acrux to find the approximate direction of the pole. South is on the horizon below it.'
      ],
      right:'Correct!', wrong:'Check the measurements.', compare:'Calculated positions', answer:'Correct answer',
      site:['Budapest','Cape Town','Equator','Arctic','Rio de Janeiro'],
      begin:'At the start', after:'Two hours later', altitude:'Altitude', sun:'In daylight or twilight, stars may be difficult to see.',
      below:'The target is below the horizon in at least one view.', alternative:'Jump to a time above the horizon',
      heightGuide:'The graph shows altitude above the horizon every ten minutes for two hours.', phase:'Illumination',
      question:'Make a prediction, then check the calculated positions.', more:'Next exercise', retry:'Try again',
      orientation:'A Moon below the horizon is shown for illustration only.', northStar:'Polaris'
    },
    de: {
      title:'Himmel rund um die Welt', close:'Schließen', choose:'Aufgabe auswählen', back:'Zwei Stunden früher', next:'Zwei Stunden später',
      steps:['Zwei Halbkugeln','Äquator und Arktis','Kreuz des Südens'],
      questions:[
        'Vergleiche den Mond von Budapest und Kapstadt aus im selben Augenblick. Was passiert mit seiner Phase?',
        'Schau vom Äquator und von der Arktis aus nach Norden. Wo steht der Polarstern höher?',
        'Beobachte das Kreuz des Südens von Rio de Janeiro aus. Steht Acrux, ein Ende des Kreuzes, in zwei Stunden höher oder tiefer?'
      ],
      moonOptions:['Dieselbe Phase','Entgegengesetzte Phasen'],
      poleOptions:['Am Äquator','In der Arktis'],
      crossOptions:['Höher','Tiefer','Fast unverändert (innerhalb von 1°)'],
      why:[
        'Von beiden Orten aus sehen wir fast den gleichen Anteil der beleuchteten Mondhälfte. Die Scheibe kann zum Horizont gedreht erscheinen. Die Bilder zeigen die beiden Ansichten vereinfacht um eine halbe Drehung versetzt.',
        'Der Polarstern steht nahe am nördlichen Himmelspol. Seine Höhe entspricht ungefähr der nördlichen geografischen Breite. Am Äquator steht er nahe am Horizont.',
        'Durch die Erdrotation scheint sich das Kreuz um den südlichen Himmelspol zu drehen. Der lange Arm von Gacrux über Acrux zeigt ungefähr zum Pol. Darunter liegt am Horizont Süden.'
      ],
      right:'Richtig!', wrong:'Vergleiche die Messwerte.', compare:'Berechnete Positionen', answer:'Richtige Antwort',
      site:['Budapest','Kapstadt','Äquator','Arktis','Rio de Janeiro'],
      begin:'Zu Beginn', after:'Zwei Stunden später', altitude:'Höhe', sun:'Bei Tageslicht oder in der Dämmerung sind Sterne schwer zu sehen.',
      below:'In mindestens einer Ansicht steht das Ziel unter dem Horizont.', alternative:'Zu einer Zeit über dem Horizont springen',
      heightGuide:'Die Grafik zeigt zwei Stunden lang alle zehn Minuten die Höhe über dem Horizont.', phase:'Beleuchtung',
      question:'Gib einen Tipp ab und prüfe dann die berechneten Positionen.', more:'Nächste Aufgabe', retry:'Noch einmal versuchen',
      orientation:'Unter dem Horizont dient das Bild des Mondes nur zur Veranschaulichung.', northStar:'Polarstern'
    }
  };

  const twoHours = 7200000;
  const sites = [[47.4979,19.0402],[-33.9249,18.4241],[0,19],[70,19],[-22.9068,-43.1729]];
  const crossIds = ['Acrux','Gacrux','Mimosa','Imai'];
  const sources = [
    ['NASA','https://science.nasa.gov/moon/moon-phases/'],
    ['NASA','https://science.nasa.gov/solar-system/what-is-the-north-star-and-how-do-you-find-it/'],
    ['Australian National University','https://rsaa.anu.edu.au/observatories/mount-stromlo-observatory/stromlo-adopt-a-star-program/corvus-crater-crux-cygnus']
  ];
  const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

  function altitudeChart(path) {
    // Both latitudes use exactly the same scale. The baseline is the local horizon.
    const y = alt => 108-alt;
    const points = path.map(({alt},i)=>(27+14*i)+','+y(alt)).join(' ');
    return `<svg viewBox="0 0 212 126" aria-hidden="true">
      ${[0,30,60,90].map(alt=>`<text x="0" y="${y(alt)+4}">${alt}°</text>
      <path d="M27 ${y(alt)}h168" stroke="#607196" stroke-dasharray="${alt?'3 3':'none'}"/>`).join('')}
      <polyline fill="none" points="${points}" stroke="#79e3d3" stroke-width="2.5"/>
      <circle cx="27" cy="${y(path[0].alt)}" r="4" fill="#ffdb85"/>
      <circle cx="195" cy="${y(path.at(-1).alt)}" r="4" stroke="#79e3d3" stroke-width="2" fill="#151d3e"/>
    </svg>`;
  }

  // Local tangent plane around Acrux, with up towards the zenith. The true
  // orientation changes as the sky rotates, even though the stars stay together.
  function crossChart(points) {
    const rad = Math.PI/180;
    const a = points[0].alt*rad;
    const coords = points.map(({alt,az})=>{
      const b=alt*rad, da=(az-points[0].az)*rad;
      return [Math.sin(da)*Math.cos(b), Math.sin(a)*Math.cos(b)*Math.cos(da)-Math.cos(a)*Math.sin(b)];
    });
    const stars = coords.map(([x,y])=>[110+(x-coords[1][0]/2)*765,65+(y-coords[1][1]/2)*765]);
    return `<svg viewBox="0 0 220 130" aria-hidden="true">
      <path d="M${stars[0]}L${stars[1]}M${stars[2]}L${stars[3]}" stroke="#83a6da" stroke-width="1.5"/>
      ${stars.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===0?5:3.5}" fill="${i===0?'#ffdb85':'#eef4ff'}"/>`).join('')}
      ${stars.slice(0,2).map(([x,y],i)=>`<text x="${x+(x<110?-9:9)}" y="${y+4}" text-anchor="${x<110?'end':'start'}">${crossIds[i]}</text>`).join('')}
    </svg>`;
  }

  window.openHemispheres = function openHemispheres(initial=new Date()) {
    if (document.getElementById('hemispheres')) return;
    const d = localized('hemispheres',labels);
    const A = Astronomy, chart = window.skyChart;
    const observers = sites.map(([lat,lon])=>new A.Observer(lat,lon,0));
    const star = name=>chart.starObject(A,window.skyStars.find(row=>row[3]===name));
    const north = star('Polaris'), cross = crossIds.map(star);
    const clock = new Intl.DateTimeFormat(localeTag(), {timeZone:TZ,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'shortOffset'});
    const decimal = new Intl.NumberFormat(localeTag(),{minimumFractionDigits:1,maximumFractionDigits:1});
    const angle = n=>decimal.format(n)+'°';
    const where = p=>angle(p.alt)+' · '+observing.bearing(p.az);
    const options = [d.moonOptions,d.poleOptions,d.crossOptions];
    const dialog = document.createElement('dialog');
    dialog.id='hemispheres';
    dialog.setAttribute('aria-labelledby','he-title');
    dialog.innerHTML = `
      <div class="he-top">
        <h2 id="he-title">${d.title}</h2>
        <button class="he-close" aria-label="${d.close}" autofocus>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg>
        </button>
      </div>
      <div class="he-tabs" role="group" aria-label="${d.choose}">
        ${d.steps.map((name,i)=>`<button aria-pressed="false">${i+1}. ${name}</button>`).join('')}
      </div>
      <div class="he-date">
        <button class="he-prev" aria-label="${d.back}" title="${d.back}">${arrow}</button>
        <time aria-live="polite"></time>
        <button class="he-next" aria-label="${d.next}" title="${d.next}">${arrow}</button>
      </div>
      <h3 id="he-question" tabindex="-1"></h3>
      <p class="he-advice"></p>
      <button class="he-alt" hidden></button>
      <p class="he-instruction">${d.question}</p>
      <div class="he-options" role="group" aria-labelledby="he-question"></div>
      <div class="he-result" hidden>
        <div class="he-feedback" tabindex="-1" role="status" aria-atomic="true"></div>
        <div class="he-views" role="group" aria-label="${d.compare}"></div>
        <p class="he-how"></p>
        <p class="he-why"></p>
        <div class="he-actions"><button class="he-retry">${d.retry}</button><button class="he-more">${d.more}</button></div>
        <a target="_blank" rel="noopener noreferrer"></a>
      </div>`;
    const el = selector=>dialog.querySelector(selector);
    const tabs = Array.from(dialog.querySelectorAll('.he-tabs button'));
    let index=0, when=new Date(initial), example;

    function positions(task, date) {
      const after=new Date(+date+twoHours);
      const moon = i=>chart.bodyHorizon(A,'Moon',date,observers[i]);
      const stars = (i,time,objects)=>{
        const rotation=A.Rotation_EQJ_HOR(time,observers[i]);
        return objects.map(body=>chart.starHorizon(A,body.vector,rotation));
      };
      if (task===0) return [[moon(0)],[moon(1)]];
      if (task===1) return [stars(2,date,[north]),stars(3,date,[north])];
      return [stars(4,date,cross),stars(4,after,cross)];
    }

    function present(task,date) {
      const pair = positions(task,date);
      const places = [[0,1],[2,3],[4,4]][task];
      const times = [date, task===2?new Date(+date+twoHours):date];
      const light = task>0 && places.some((i,k)=>chart.bodyHorizon(A,'Sun',times[k],observers[i],null).alt>-6);
      const below = pair.flat().some(p=>p.alt<0);
      // The exercise and chart report one decimal place. Grade the same values the learner sees.
      const heights = pair.map(points=>Math.round(points[0].alt*10));
      const change=heights[1]-heights[0];
      const answer=task===0 ? 0 : task===1 ? 1 : Math.abs(change)<=10 ? 2 : change>0 ? 0 : 1;
      return {pair,places,times,light,below,answer};
    }

    function alternative() {
      // Prefer a dark time for the Southern Cross. At high latitudes daylight
      // may last for months, so the altitude exercise only needs a clear horizon.
      let first;
      for(let step=1;step<=96;step++) {
        const candidate=new Date(+when+step*1800000);
        const state=present(index,candidate);
        if (state.below) continue;
        first ??= candidate;
        if (index!==2 || !state.light) return candidate;
      }
      return first;
    }

    function showResult(choice) {
      const {pair,places,times,answer,below}=example;
      const correct=answer===choice;
      el('.he-feedback').textContent=(correct?d.right:d.wrong)+' '+d.answer+' · '+options[index][answer];
      el('.he-feedback').dataset.correct=String(correct);
      const container=el('.he-views');
      container.replaceChildren();
      const fraction=index===0?A.Illumination('Moon',when).phase_fraction:0;
      for (let k=0;k<2;k++) {
        const site=places[k], point=pair[k][0], card=document.createElement('section');
        const title=d.site[site]+' · '+angle(sites[site][0]);
        const header = index===2 ? (k===0?d.begin:d.after) : title;
        let picture, text;
        if(index===0) {
          picture='<canvas width="248" height="248" aria-hidden="true"></canvas>';
          text=[d.phase+' '+percentLabel(decimal.format(fraction*100)),d.altitude+' '+where(point)];
        } else if(index===1) {
          const path=chart.twoHourPath(A,north,when,observers[site]);
          picture=altitudeChart(path);
          text=[d.begin+' · '+where(path[0]), d.after+' · '+where(path.at(-1))];
        } else {
          picture=crossChart(pair[k]);
          text=[clock.format(times[k]),...pair[k].slice(0,2).map((p,i)=>crossIds[i]+' · '+where(p))];
        }
        card.innerHTML=`<h4>${header}</h4>${picture}${text.map(line=>`<p>${line}</p>`).join('')}`;
        container.append(card);
        if(index===0) window.paintMoon(card.querySelector('canvas'),A.MoonPhase(when),fraction);
      }
      el('.he-how').textContent=index===0 ? (below?d.orientation:'') : index===1 ? d.northStar+' · '+d.heightGuide : d.site[4]+' · '+d.altitude;
      el('.he-why').textContent=d.why[index];
      const [source,url]=sources[index];
      el('.he-result a').textContent=source;
      el('.he-result a').href=url;
      el('.he-result').hidden=false;
      el('.he-feedback').focus();
    }

    function refresh() {
      tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
      example=present(index,when);
      el('time').textContent=clock.format(when);
      el('time').dateTime=when.toISOString();
      el('#he-question').textContent=d.questions[index];
      el('.he-result').hidden=true;
      el('.he-advice').textContent=[example.below?d.below:'',example.light?d.sun:''].filter(Boolean).join(' ');
      const candidate=example.below && alternative();
      el('.he-alt').hidden=!candidate;
      if (candidate) {
        el('.he-alt').textContent=d.alternative+' · '+clock.format(candidate);
        el('.he-alt').onclick=()=>{when=candidate;refresh();el('#he-question').focus();};
      }
      const buttons=options[index].map((choice,i)=>{
        const button=document.createElement('button');
        button.textContent=choice;
        button.setAttribute('aria-pressed','false');
        button.onclick=()=>{
          buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
          showResult(i);
        };
        return button;
      });
      el('.he-options').replaceChildren(...buttons);
    }

    tabs.forEach((tab,i)=>tab.onclick=()=>{index=i;refresh();});
    el('.he-next').onclick=()=>{when=new Date(+when+twoHours);refresh();};
    el('.he-prev').onclick=()=>{when=new Date(+when-twoHours);refresh();};
    el('.he-retry').onclick=()=>{refresh();el('#he-question').focus();};
    el('.he-more').onclick=()=>{index=(index+1)%3;refresh();tabs[index].focus();};
    el('.he-close').onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);
    refresh();
    dialog.showModal();
  };
})();
