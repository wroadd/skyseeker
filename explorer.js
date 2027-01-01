/* The selected observation instant drives the Moon, daily tables and map.
   Forecasts, ISS passes and the upcoming-event calendar keep their own clocks. */
const skyExplorer = (() => {
  const byId = id => document.getElementById(id);
  const keys = ['new','wax_cres','first','wax_gib','full','wan_gib','last','wan_cres'];
  const day = 86400000;
  let selectedDay=null;
  let selected = null, phaseIndex = 0, cycleStart, milestones = [], sample = null;
  const instant = () => selected || new Date();
  const live = () => selected === null;
  const localDay = date => date.toLocaleDateString('sv-SE',{ timeZone:TZ });
  const shortDate = date => date.toLocaleDateString(localeTag(), {timeZone:TZ,month:'short',day:'numeric'});

  // Convert a calendar day in the app's display zone without assuming the
  // browser's zone or a fixed UTC offset (including the day of a DST change).
  function atHour(ymd, hour = 12) {
    const nominal = Date.parse(ymd + 'T00:00:00Z') + hour * 3600000;
    let utc = nominal;
    const fmt = new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'numeric',day:'numeric',
      hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
    let previous;
    for (let i=0; i<4; i++) {
      const parts=Object.fromEntries(fmt.formatToParts(utc).map(p=>[p.type,+p.value]));
      const wall=Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute,parts.second);
      if (nominal === wall) break;
      const next = utc + nominal - wall;
      // The requested time can fall in a spring-forward gap. Choose the
      // later of the two instants instead of oscillating across the gap.
      if(next===previous) return new Date(Math.max(next,utc));
      previous=utc;
      utc=next;
    }
    return new Date(utc);
  }
  function shiftDay(ymd, days) {
    return new Date(Date.parse(ymd+'T12:00Z') + days * day).toISOString().slice(0,10);
  }

  // The planet table and chart share the same instant, even when local
  // dusk is before noon in the display zone or the Sun never crosses -6°.
  function observingTime(ymd, civilDusk) {
    if (!civilDusk) return atHour(ymd,21);
    return new Date(Math.floor(+civilDusk.date / 60000 + 30) * 60000);
  }

  function switchZone(next){
    if(next===TZ) return;
    // Keep an explicitly selected calendar day local. A chosen phase is an
    // astronomical instant and stays fixed even when its local date changes.
    TZ=next;
    if(selectedDay) selected=atHour(selectedDay);
  }

  function choose(date, fromStrip=false) {
    const input=byId('date-input');
    if (date && (localDay(date)<input.min || localDay(date)>input.max)) return;
    selectedDay=date && !fromStrip ? localDay(date) : null;
    selected=date;
    if (!fromStrip) sample=null;
    closeTerm();
    refresh();
    renderLocalSky();
  }

  // The principal phases are instants. Give their names to a narrow window
  // (about half a day either side); the remaining days are crescents or gibbous.
  function phaseFor(angle) {
    const quarter = Math.round(angle/90);
    if (Math.abs(angle-quarter*90) <= 6) return quarter*2 % 8;
    return Math.floor(angle/90)*2 + 1;
  }
  function updateStrip(date, angle, light) {
    // When close to the upcoming new moon show the new cycle. Adding 1s to
    // an exact phase avoids numerical noise when looking back for that instant.
    const start = angle>=354
      ? Astronomy.SearchMoonPhase(0,date,2).date
      : Astronomy.SearchMoonPhase(0,new Date(+date+1000),-32).date;
    if (!cycleStart || Math.abs(start-cycleStart)>1000) {
      cycleStart=start;
      sample=null;
      milestones=keys.map((_,i)=> i===0 ? start :
        Astronomy.SearchMoonPhase(i*45,start,32).date);
    }
    // A crescent or gibbous phase lasts several days. Use the actual observation
    // as its example, and keep it available when exploring neighbouring phases.
    if (phaseIndex%2 && (!sample || live())) {
      sample={index:phaseIndex,date,angle,fraction:light.phase_fraction};
    }
    const input=byId('date-input');
    [...byId('phase-strip').children].forEach((btn,i)=>{
      const actual=sample?.index===i;
      const time=actual ? sample.date : milestones[i];
      if (btn.dataset.instant!==time.toISOString()) {
        const light=actual ? sample.fraction : Astronomy.Illumination('Moon',time).phase_fraction;
        paintMoon(btn.firstChild,actual ? sample.angle : i*45,light);
        btn.dataset.instant=time.toISOString();
      }
      btn.setAttribute('aria-pressed',String(i===phaseIndex));
      btn.disabled=localDay(time)<input.min || localDay(time)>input.max;
      btn.querySelector('b').textContent=t('phase_'+keys[i]);
      btn.querySelector('time').textContent=shortDate(time);
      btn.querySelector('time').dateTime=time.toISOString();
      btn.title=fmtD(time)+' · '+fmtT(time)+' '+TZ;
    });
  }

  function refresh() {
    const date=instant(), ymd=localDay(date), input=byId('date-input');
    input.value=ymd;
    byId('selected-date').textContent=fmtD(date);
    byId('selected-date').parentElement.title=tf('selected_time',{time:fmtT(date),zone:TZ});
    byId('prev-date').disabled=ymd<=input.min;
    byId('next-date').disabled=ymd>=input.max;
    byId('reset-date').hidden=live();
    byId('sky-heading').textContent=live()?t('tonight'):tf('sky_date',{date:shortDate(date)});
    if (typeof Astronomy==='undefined') {
      byId('phname').textContent=t('err_astro_missing');
      document.querySelectorAll('.sky-open,#explain,#guide-lesson,#phase-strip button').forEach(el=>el.disabled=true);
      return;
    }
    const angle=Astronomy.MoonPhase(date);
    const light=Astronomy.Illumination('Moon',date);
    phaseIndex=phaseFor(angle);
    updateStrip(date,angle,light);
    const prev=cycleStart-date>1000 ? Astronomy.SearchMoonPhase(0,date,-32).date : cycleStart;
    const decimal=n=>n.toLocaleString(localeTag(),{minimumFractionDigits:1, maximumFractionDigits:1});
    const age=Math.max(0,(date-prev)/day);
    const title=t('phase_'+keys[phaseIndex]);
    byId('phname').textContent=title;
    byId('phase-tip').textContent=t('tips')[phaseIndex];
    byId('illum').textContent=percentLabel(decimal(100*light.phase_fraction));
    byId('age').textContent=decimal(age)+' '+t('age_suffix');
    byId('mdist').textContent=Math.round(light.geo_dist*Astronomy.KM_PER_AU).toLocaleString(localeTag())+' km';
    const disk=byId('moon-disk');
    const south=LOC.lat<0;
    byId('lunar').classList.toggle('southern',south);
    const view=t(south?'phase_hemisphere_s':'phase_hemisphere_n');
    disk.setAttribute('aria-label',title+', '+view);
    disk.title=view;
    paintMoon(disk,angle,light.phase_fraction);

    const nextNew=Astronomy.SearchMoonPhase(0,new Date(+date+1000),32).date;
    const nextFull=Astronomy.SearchMoonPhase(180,new Date(+date+1000),32).date;
    for(const [id,when] of [['nm',nextNew],['nf',nextFull]]) {
      byId(id).textContent=shortDate(when)+' · '+fmtT(when);
      byId(id).title=fmtD(when)+' · '+fmtCountdown(when-date);
    }
    byId('lunation-label').textContent=tf('lunation_of',{pct:Math.round(100*age/((nextNew-prev)/day))});
    byId('moon-instant').textContent=tf('selected_time',{time:fmtT(date),zone:TZ});
  }

  function observationHint(sunrise,sunset,obs) {
    if (phaseIndex!==1 && phaseIndex!==7) return;
    const morning=phaseIndex===7;
    const event=morning?sunrise:sunset;
    if (!event) return;
    const when=new Date(+event.date+(morning?-1:1)*1800000);
    const eq=Astronomy.Equator('Moon',when,obs,true,true);
    const h=Astronomy.Horizon(when,obs,eq.ra,eq.dec,'normal');
    // Do not suggest a sighting if the crescent is too low or near conjunction.
    if (h.altitude<5 || Astronomy.Illumination('Moon',when).phase_fraction<.03) return;
    const dir=t('bearings')[Math.round(h.azimuth/45)%8];
    byId('phase-tip').textContent=tf(morning?'before_sunrise':'after_sunset',{dir,alt:Math.round(h.altitude)});
  }

  function openGuide() {
    const dialog=byId('guide'), search=dialog.querySelector('input');
    const list=byId('definitions');
    list.replaceChildren();
    const fold=s=>s.toLocaleLowerCase(localeTag()).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const entries=Object.values(GLOSSARY).sort((a,b)=>a.title.localeCompare(b.title,localeTag()));
    const items=entries.map(item=>{
      const row=document.createElement('details');
      const heading=document.createElement('summary'), body=document.createElement('p');
      heading.textContent=item.title;
      body.textContent=item.text;
      row.append(heading,body);
      if (item.wiki?.url) {
        const a=document.createElement('a');
        a.href=item.wiki.url;
        a.target='_blank';
        a.rel='noopener noreferrer';
        a.textContent=item.wiki.label || 'Wikipedia';
        body.append(' ',a);
      }
      list.append(row);
      return {row,terms:fold([item.title,...item.aliases].join(' '))};
    });
    search.value='';
    search.oninput=()=>{
      const q=fold(search.value.trim());
      for (const {row,terms} of items) row.hidden=!terms.includes(q);
      byId('no-results').hidden=items.some(item=>!item.row.hidden);
    };
    search.oninput();
    dialog.showModal();
    dialog.scrollTop=0;
    search.focus();
  }

  function init() {
    for (let i=0;i<8;i++) {
      const btn=document.createElement('button');
      btn.innerHTML='<canvas width="184" height="184" aria-hidden="true"></canvas><b></b><time></time>';
      btn.onclick=()=>choose(new Date(btn.dataset.instant),true);
      byId('phase-strip').append(btn);
    }
    for (const [id,delta] of [['prev-date',-1],['next-date',1]]) {
      byId(id).onclick=()=>choose(atHour(shiftDay(localDay(instant()),delta)));
    }
    const input=byId('date-input');
    input.addEventListener('keydown',e=>{
      if ((e.key==='Enter'||e.key===' ') && input.showPicker) {
        e.preventDefault();
        input.showPicker();
      }
    });
    input.onchange=()=>{
      if (input.value && input.validity.valid) choose(atHour(input.value));
      else input.value=localDay(instant());
    };
    byId('reset-date').onclick=()=>choose(null);
    document.querySelectorAll('.sky-open').forEach(btn=>btn.onclick=()=>openSkyMap(instant()));
    byId('explain').onclick=()=>openMoonLesson(instant(),phaseIndex);
    byId('guide-open').onclick=openGuide;
    const guide=byId('guide');
    guide.querySelector('.round').onclick=()=>guide.close();
    byId('guide-lesson').onclick=()=>{ guide.close(); byId('explain').click(); };
  }
  return {init, refresh, choose, instant, live, switchZone, observationHint, observingTime, atHour, localDay, shiftDay};
})();
