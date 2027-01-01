/* Plain-language answers always use the same positions and instants as the
   details below them. The forecast panels use wall-clock time, not the picker. */
const observing = (() => {
  const copy = {
    hu: {
      evening: (set,dark) => set+' körül nyugszik le a Nap. '+dark+' után az alkonyi fény már nem zavarja a halvány csillagok megfigyelését.',
      sunset: time => 'A Nap '+time+' körül nyugszik le. A halvány csillagokhoz érdemes megvárni a sötétebb eget.',
      noSet: 'Erre a naptári napra itt nem esik napnyugta.',
      dark: time => 'A halvány csillagokat '+time+' után már nem nyomja el az alkonyi fény.',
      above: dir => 'A Holdat '+dir+' felé keresd.',
      below: 'A Hold ekkor a látóhatár alatt van, innen nem látható.',
      thin: 'A Hold ekkor a látóhatár fölött van, de a megvilágított része túl vékony lehet ahhoz, hogy észrevedd.',
      planet: (name,dir,time) => time+' körül '+dir+' felé nézz. A látóhatár feletti bolygók közül a legfényesebb a '+name+'.',
      day: time => time+' körül még világos az ég, a bolygókat nehéz lehet észrevenni.',
      none: time => time+' körül az öt felsorolt bolygó közül egyik sincs a látóhatár fölött.',
      night: (a,b) => a+' és '+b+' között már sötét az ég, és a Hold fénye sem zavarja a csillagnézést.',
      moonlit: 'Ezen az éjszakán kevés a holdfény nélküli idő. Keresd inkább a fényes csillagokat és bolygókat.',
      noNight: 'Erre az éjszakára itt nem határozható meg a teljes sötétség kezdete és vége.',
      cloudy: 'A felhők az éjszaka nagy részében zavarhatják a megfigyelést.',
      sunSource: 'Hogyan számítják az alkonyatot?', moonSource: 'Miért változik a Hold alakja?',
      planetsSource: 'Útmutató a bolygók megfigyeléséhez', nightSource: 'Mit jelent a felhőzet?',
      calc: 'A számítások leírása'
    },
    en: {
      evening: (set,dark) => 'The Sun sets at '+set+'. After '+dark+', twilight no longer hides faint stars.',
      sunset: time => 'The Sun sets around '+time+'. Give the sky time to darken before looking for faint stars.',
      noSet: 'There is no sunset here on this calendar date.',
      dark: time => 'After '+time+', twilight no longer hides faint stars.',
      above: dir => 'Look '+dir+' for the Moon.',
      below: 'The Moon is below the horizon at this time. You cannot see it from here.',
      thin: 'The Moon is above the horizon, but the sunlit part may be too thin to see.',
      planet: (name,dir,time) => 'Around '+time+', look '+dir+' for '+name+', the brightest planet above the horizon.',
      day: time => 'The sky is bright around '+time+', so planets may be hard to spot.',
      none: time => 'Around '+time+', all five planets listed below are below the horizon.',
      night: (a,b) => 'Between '+a+' and '+b+', the sky is dark and the Moon is below the horizon. Try looking for faint stars.',
      moonlit: 'There is little time without moonlight tonight. Try bright stars and planets.',
      noNight: 'The start and end of full darkness cannot both be determined here for this night.',
      cloudy: 'Clouds may obscure the view for much of the night.',
      sunSource: 'How is twilight defined?', moonSource: 'Why does the Moon change shape?',
      planetsSource: 'A guide to spotting planets', nightSource: 'How is cloud cover measured?',
      calc: 'How positions are calculated'
    },
    de: {
      evening: (set,dark) => 'Die Sonne geht um '+set+' Uhr unter. Ab '+dark+' Uhr stört die Dämmerung beim Beobachten schwacher Sterne nicht mehr.',
      sunset: time => 'Die Sonne geht gegen '+time+' Uhr unter. Warte auf einen dunkleren Himmel, um schwache Sterne zu sehen.',
      noSet: 'An diesem Kalendertag gibt es hier keinen Sonnenuntergang.',
      dark: time => 'Ab '+time+' Uhr stört die Dämmerung beim Beobachten schwacher Sterne nicht mehr.',
      above: dir => 'Schau nach '+dir+', um den Mond zu finden.',
      below: 'Der Mond steht zu diesem Zeitpunkt unter dem Horizont. Von hier aus kannst du ihn nicht sehen.',
      thin: 'Der Mond steht über dem Horizont, doch der beleuchtete Teil ist vielleicht zu schmal, um ihn zu erkennen.',
      planet: (name,dir,time) => 'Schau gegen '+time+' Uhr nach '+dir+'. Der hellste Planet über dem Horizont ist '+name+'.',
      day: time => 'Gegen '+time+' Uhr ist der Himmel hell. Planeten sind dann schwer zu erkennen.',
      none: time => 'Gegen '+time+' Uhr stehen alle fünf aufgeführten Planeten unter dem Horizont.',
      night: (a,b) => 'Zwischen '+a+' und '+b+' Uhr ist es dunkel und der Mond steht unter dem Horizont. Halte nach schwachen Sternen Ausschau.',
      moonlit: 'In dieser Nacht bleibt wenig Zeit ohne Mondlicht. Suche nach hellen Sternen und Planeten.',
      noNight: 'Beginn und Ende der völligen Dunkelheit lassen sich hier für diese Nacht nicht beide bestimmen.',
      cloudy: 'Wolken können die Sicht für einen Großteil der Nacht verdecken.',
      sunSource: 'Wie ist die Dämmerung definiert?', moonSource: 'Warum ändert der Mond seine Form?',
      planetsSource: 'Tipps zur Planetenbeobachtung', nightSource: 'Was bedeutet Bewölkung?',
      calc: 'Berechnung der Positionen'
    }
  };
  const labels = () => localized('observing',copy);
  const bearing = az => t('bearings')[Math.round(az / 45) % 8];
  const say = (id, text) => document.getElementById(id+'-summary').textContent = text;
  function sun(set, dark) {
    const l=labels();
    if (set && dark && dark.date >= set.date) {
      say('sun', l.evening(fmtT(set.date),fmtT(dark.date)));
    } else {
      say('sun', dark ? l.dark(fmtT(dark.date)) : set ? l.sunset(fmtT(set.date)) : l.noSet);
    }
  }
  function moon(h,frac) {
    const l=labels();
    say('moonloc', h.altitude<=0 ? l.below : frac<.02 ? l.thin : l.above(bearing(h.azimuth)));
  }
  function planets(rows,date,obs) {
    const l=labels(), time=fmtT(date), p=rows.find(r=>r.vis);
    const eq=Astronomy.Equator('Sun',date,obs,true,true);
    const light=Astronomy.Horizon(date,obs,eq.ra,eq.dec,'normal').altitude > -6;
    say('planets', !p ? l.none(time) : light ? l.day(time) : l.planet(p.name,bearing(p.az),time));
  }
  function night(start,end) {
    const l=labels();
    say('night', start ? l.night(nightTime(start),nightTime(end)) : start===null ? l.moonlit : l.noNight);
  }
  function cloudAdvice(avg) {
    if (avg>=70) document.getElementById('night-summary').append(' '+labels().cloudy);
  }
  function sources() {
    const l=labels();
    // Keep the live forecast independent of the selected night, even during
    // polar daylight when there is no night window or station pass.
    clouds().catch(()=>{}); // Health and the individual consumers report errors.
    for(const [id,org,url] of [
      ['sun','US Naval Observatory','https://aa.usno.navy.mil/faq/RST_defs'],
      ['moonloc','NASA','https://science.nasa.gov/moon/moon-phases/'],
      ['planets','NASA','https://science.nasa.gov/skywatching/'],
      ['night','Open-Meteo','https://open-meteo.com/en/docs#hourly_parameter_definition']
    ]){
      say(id,'');
      const list=document.getElementById(id+'-sources');
      list.replaceChildren();
      for(const [label,href] of [[l[(id==='moonloc'?'moon':id)+'Source']+' · '+org,url],
                                [l.calc,'https://github.com/cosinekitty/astronomy/tree/master/source/js']]){
        const a=document.createElement('a');
        a.href=href;
        a.textContent=label;
        a.target='_blank';
        a.rel='noopener noreferrer';
        list.append(a);
      }
    }
  }

  // The station and night panels can share a request. Times are Unix seconds,
  // so even the repeated autumn hour is unambiguous. Never assume a clear sky.
  let forecast;
  async function loadClouds(entry) {
    let response;
    try {
      response=await fetch(entry.url,{signal:AbortSignal.timeout(10000)});
    } catch { return {state:'missing'}; }
    if (!response.ok) return {state:'missing'};
    let hourly;
    try {
      ({hourly}=await response.json());
    } catch { return {state:'invalid'}; }
    const checked=Date.now();
    const times=hourly?.time, covers=hourly?.cloud_cover;
    if (!Array.isArray(times) || !Array.isArray(covers) || !times.length || times.length!==covers.length)
      return {state:'invalid'};
    const rows=[];
    for (let i=0;i<times.length;i++) {
      const sec=times[i], cover=covers[i];
      if (!Number.isSafeInteger(sec) || sec<=0 || sec>8640000000000 ||
          (i && sec-times[i-1]!==3600) || !Number.isFinite(cover) || cover<0 || cover>100)
        return {state:'invalid'};
      rows.push({at:sec*1000,cover});
    }
    const valid=rows[rows.length-1].at;
    if (valid<checked) return {state:'expired',checked,valid};
    if (rows[0].at>checked) return {state:'invalid'};
    return {state:'fresh',checked,valid,rows};
  }

  function showWeather(entry) {
    if (entry!==forecast) return; // A late response from the previous location.
    freshness.show('weather',entry.result,()=>{
      if (entry!==forecast) return;
      forecast=null;
      renderLocalSky(); // Drop the now-expired values before starting a new request.
    });
  }

  // The station stays on screen for 30 minutes between orbital refreshes.
  // It must see intervening forecast changes and discard expired values.
  function currentClouds() {
    const result=forecast?.result;
    return result?.state==='fresh' && result.valid>=Date.now() ? result.rows : null;
  }

  function clouds() {
    const url='https://api.open-meteo.com/v1/forecast?latitude='+LOC.lat.toFixed(4)+'&longitude='+LOC.lon.toFixed(4)+
      '&hourly=cloud_cover&timeformat=unixtime&timezone='+encodeURIComponent(TZ)+'&forecast_days=3';
    const now=Date.now();
    if (forecast?.url===url && now-forecast.at<600000 &&
        (forecast.result?.state!=='fresh' || now<=forecast.result.valid)) {
      if (forecast.result) showWeather(forecast); // Reformat on a language change.
      return forecast.promise;
    }
    freshness.show('weather',{state:'loading'});
    const entry=forecast={url,at:now};
    entry.promise=loadClouds(entry).then(result=>{
      entry.result=result;
      showWeather(entry);
      if (result.state!=='fresh') throw new Error('Weather '+result.state);
      return result.rows;
    });
    return entry.promise;
  }
  return {sun,moon,planets,night,sources,clouds,currentClouds,cloudAdvice,bearing};
})();
