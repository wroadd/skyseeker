/* Lunar phases in a circular, coplanar model, seen from above the north pole.
   The Sun is on the right. Eclipses and the tilt of the orbit are omitted. */
(() => {
  'use strict';
  const phases = ['new', 'wax_cres', 'first', 'wax_gib', 'full', 'wan_gib', 'last', 'wan_cres'];
  const labels = {
    hu: {
      compare:'Égbolt más tájakon', describe:'Az ábra szöveges leírása',
      geometry:'A Föld középen van. Jobbról érkezik a napfény, ezért a Hold jobb fele világos a pályaábrán. A Hold az óramutató járásával ellentétes irányban kering.',
      places:['Jobbra, a Nap irányában','Jobbra fent','Fent','Balra fent','Balra, a Nappal átellenben','Balra lent','Lent','Jobbra lent'],
      sides:['A korong sötét.','A jobb oldala világos.','A teljes korong világos.','A bal oldala világos.'],
      title: 'Miért változik a Hold alakja?',
      intro: 'A Nap a Hold egyik felét világítja meg. Ahogy a Hold a Föld körül kering, más-más szögből látjuk a napos oldalát.',
      orbit: 'A pálya felülről', view: 'A Földről nézve', earth: 'Föld', light: 'Napfény',
      note: 'Északi nézet. A modell nem méretarányos, és nem ábrázolja a fogyatkozásokat.',
      prompt: 'Járd be a 29,5 napos ciklust a pálya pontjaival vagy a nyilakkal.',
      next: 'Következő fázis', prev: 'Előző fázis',
      task: 'A holdkorong fele fényes, és holnapra tovább nő a világos rész. Melyik fázis ez? Állítsd be!',
      check: 'Ellenőrzés',
      yes: 'Eltaláltad! Az első negyed után a fényes rész tovább nő, egészen teliholdig.',
      reverse: 'A fele fényes, de a Hold most fogy. Próbáld ki a pálya túloldalát!',
      less: 'Most a korong kevesebb mint fele fényes. Keresd azt a pontot, ahol a növekvő Hold eléri az 50%-ot!',
      more: 'Most a korong több mint fele fényes. Lépj vissza az újhold és a telihold közé, az 50%-hoz!'
    },
    en: {
      compare:'Skies around the world', describe:'Text description of the diagrams',
      geometry:'Earth is in the centre. Sunlight comes from the right, so the Moon’s right half is lit in the orbital diagram. The Moon moves anticlockwise.',
      places:['Right, towards the Sun','Upper right','Top','Upper left','Left, opposite the Sun','Lower left','Bottom','Lower right'],
      sides:['The disk is dark.','The right side is illuminated.','The full disk is illuminated.','The left side is illuminated.'],
      title: 'Why does the Moon change shape?',
      intro: 'The Sun lights up half the Moon. As the Moon orbits Earth, we see its sunlit side from different angles.',
      orbit: 'Orbit from above', view: 'View from Earth', earth: 'Earth', light: 'Sunlight',
      note: 'Northern view. Simplified model, not to scale. Eclipses are omitted.',
      prompt: 'Explore the 29.5-day cycle using the points on the orbit or the arrows.',
      next: 'Next phase', prev: 'Previous phase',
      task: 'Can you find the phase when half the disk looks bright and even more will be lit tomorrow?',
      check: 'Check answer',
      yes: 'Exactly! After first quarter, the bright part keeps growing until full Moon.',
      reverse: 'Half the disk is bright, but less will be lit tomorrow. Try the opposite side of the orbit!',
      less: 'Less than half the disk is bright. Find where the waxing Moon reaches 50%.',
      more: 'More than half the disk is bright. Go back to 50% between new Moon and full Moon.'
    },
    de: {
      compare:'Himmel rund um die Welt', describe:'Textbeschreibung der Abbildungen',
      geometry:'Die Erde ist in der Mitte. Das Sonnenlicht kommt von rechts, daher ist im Bahndiagramm die rechte Mondhälfte beleuchtet. Der Mond bewegt sich gegen den Uhrzeigersinn.',
      places:['Rechts, zur Sonne hin','Oben rechts','Oben','Oben links','Links, gegenüber der Sonne','Unten links','Unten','Unten rechts'],
      sides:['Die Scheibe ist dunkel.','Die rechte Seite ist beleuchtet.','Die ganze Scheibe ist beleuchtet.','Die linke Seite ist beleuchtet.'],
      title: 'Warum ändert der Mond seine Form?',
      intro: 'Die Sonne beleuchtet eine Hälfte des Mondes. Während er die Erde umkreist, sehen wir seine Tagseite aus verschiedenen Blickwinkeln.',
      orbit: 'Umlaufbahn von oben', view: 'Blick von der Erde', earth: 'Erde', light: 'Sonnenlicht',
      note: 'Ansicht von Norden. Das Modell ist nicht maßstabsgetreu und zeigt keine Finsternisse.',
      prompt: 'Erkunde den 29,5-tägigen Zyklus mit den Punkten auf der Bahn oder den Pfeilen.',
      next: 'Nächste Phase', prev: 'Vorige Phase',
      task: 'Bei welcher Phase ist die Hälfte der Mondscheibe hell und morgen noch mehr? Stelle diese Phase ein!',
      check: 'Prüfen',
      yes: 'Richtig! Nach dem ersten Viertel wächst der helle Teil bis zum Vollmond weiter.',
      reverse: 'Die Hälfte ist hell, aber morgen ist es weniger. Probiere die gegenüberliegende Seite der Umlaufbahn!',
      less: 'Weniger als die Hälfte ist hell. Finde die Stelle, an der der zunehmende Mond 50 % erreicht.',
      more: 'Mehr als die Hälfte ist hell. Gehe zurück auf 50 % zwischen Neumond und Vollmond.'
    }
  };

  function orbit(l, names) {
    // All eight targets stay in the same position; only the selected Moon moves.
    const points = names.map((name, i) => {
      const a = i * Math.PI / 4;
      const x = 132 + 99 * Math.cos(a), y = 132 - 99 * Math.sin(a);
      return `<button class="ml-point" style="left:${100*x/340}%;top:${100*y/264}%" aria-label="${name}" title="${name}"></button>`;
    });
    return `<div class="ml-orbit" role="group" aria-label="${l.orbit}">
      <svg viewBox="0 0 340 264" aria-hidden="true">
        <defs>
          <linearGradient id="ml-beam">
            <stop stop-color="#ffe39b" stop-opacity=".1"/><stop offset="1" stop-color="#ffd479"/>
          </linearGradient>
          <radialGradient id="ml-sea" cx=".9" cy=".35" r=".75">
            <stop stop-color="#99e3ff"/><stop offset=".55" stop-color="#4184d2"/><stop offset="1" stop-color="#182e57"/>
          </radialGradient>
        </defs>
        ${[46,89,132,175,218].map(y => `<path d="M305 ${y}h-46m7 -5l-7 5 7 5" stroke="url(#ml-beam)" fill="none" stroke-width="2"/>
          <path d="M266 ${y-5}l-7 5 7 5" stroke="#f9d782" fill="none" stroke-width="1.5"/>`).join('')}
        <text transform="translate(328 132) rotate(-90)" text-anchor="middle" fill="#ffdb85">${l.light}</text>
        <circle cx="132" cy="132" r="99" stroke="#7685ac" stroke-width="1.1" fill="none"/>
        <path d="M164 39l12-2-4 10ZM100 225l-12 2 4-10Z" fill="#b9c9e8"/>
        <line x1="132" y1="132" stroke="#9eafce" stroke-dasharray="3 4"/>
        <circle cx="132" cy="132" r="37" fill="url(#ml-sea)"/>
        <path d="M135 100l13 6 6 11-5 9-11 3-10-10 2-11ZM149 129l13 1 4 11-10 6-12 15-3-9 5-10-6-4Z" fill="#aae3bf" opacity=".8"/>
        <path d="M132 95a37 37 0 0 0 0 74Z" fill="#0b1638" opacity=".82"/>
        <circle cx="132" cy="132" r="37" stroke="#7ab6ea" fill="none"/>
        <text x="132" y="138" text-anchor="middle" fill="#fff" stroke="#172c53" paint-order="stroke" stroke-width="3">${l.earth}</text>
      </svg>${points.join('')}</div>`;
  }

  window.openMoonLesson = function(date = new Date(), phaseIndex) {
    if (document.getElementById('moon-lesson')) return;
    const l = localized('lesson',labels);
    const names = phases.map(p => t('phase_' + p));
    const dialog = document.createElement('dialog');
    dialog.id = 'moon-lesson';
    dialog.setAttribute('aria-labelledby', 'ml-title');
    dialog.setAttribute('aria-describedby', 'ml-intro');
    dialog.innerHTML = `
      <div class="ml-heading">
        <h2 id="ml-title">${l.title}</h2>
        <button class="ml-round ml-close" aria-label="${t('loc_close')}" autofocus>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
        </button>
      </div>
      <p id="ml-intro">${l.intro}</p>
      <div class="ml-model">
        <div class="ml-views">
          <div class="ml-pane"><h3>${l.orbit}</h3>${orbit(l, names)}</div>
          <div class="ml-pane">
            <h3>${l.view}</h3>
            <div class="ml-disk">
              <canvas aria-hidden="true" width="360" height="360"></canvas>
              <span class="ml-percent"></span>
            </div>
          </div>
        </div>
        <div class="ml-step">
          <button class="ml-round ml-prev" aria-label="${l.prev}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
          <output aria-live="polite" aria-atomic="true" aria-describedby="ml-view-description"></output>
          <button class="ml-round ml-next" aria-label="${l.next}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
        </div>
        <p class="ml-tip">${l.prompt}</p>
        <details class="ml-description">
          <summary>${l.describe}</summary>
          <p>${l.geometry}</p>
          <p id="ml-view-description"></p>
        </details>
      </div>
      <div class="ml-challenge">
        <p>${l.task}</p>
        <button class="ml-check">${l.check}</button>
      </div>
      <p class="ml-answer" role="status"></p>
      <button class="ml-compare" aria-haspopup="dialog">${l.compare}</button>
      <p class="ml-note">${l.note} <a href="https://science.nasa.gov/moon/moon-phases/" hreflang="en" target="_blank" rel="noopener noreferrer">NASA · Moon Phases</a></p>`;
    document.body.append(dialog);
    const el = selector => dialog.querySelector(selector);
    const points = dialog.querySelectorAll('.ml-point');
    const answer = el('.ml-answer');
    const line = el('.ml-orbit line');
    let index;

    function select(i, observation=false) {
      index = (i + 8) % 8;
      // Start at the observed phase. The exercise then uses the eight
      // evenly spaced reference positions of the circular orbit model.
      const angle = observation ? Astronomy.MoonPhase(date) : index*45;
      const a = angle * Math.PI / 180;
      const fraction = observation ? Astronomy.Illumination('Moon',date).phase_fraction : (1-Math.cos(a))/2;
      const pct = percentLabel((fraction*100).toLocaleString(localeTag(),{maximumFractionDigits:1}));
      points.forEach((point, n) => {
        point.setAttribute('aria-pressed', n === index);
        const theta = n===index ? a : n * Math.PI / 4;
        point.style.left = 100*(132 + 99*Math.cos(theta))/340 + '%';
        point.style.top = 100*(132 - 99*Math.sin(theta))/264 + '%';
      });
      line.setAttribute('x2', 132 + 99 * Math.cos(a));
      line.setAttribute('y2', 132 - 99 * Math.sin(a));
      el('.ml-percent').textContent = t('illumination') + ' ' + pct;
      el('.ml-step output').textContent = names[index];
      el('.ml-step output').setAttribute('aria-label', names[index] + ', ' + pct);
      const side = fraction<.0005 ? 0 : fraction>.9995 ? 2 : angle<180 ? 1 : 3;
      el('#ml-view-description').textContent = [
        l.orbit, l.places[Math.round(angle/45)%8], l.view, names[index], pct, l.sides[side]
      ].join(' · ');
      window.paintMoon(el('canvas'),angle,fraction);
      answer.textContent = '';
    }

    points.forEach((point, i) => point.addEventListener('click', () => select(i)));
    el('.ml-next').addEventListener('click', () => select(index + 1));
    el('.ml-prev').addEventListener('click', () => select(index - 1));
    el('.ml-compare').addEventListener('click', () => window.openHemispheres(date));
    dialog.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      select(index + (e.key === 'ArrowLeft' ? -1 : 1));
      if (e.target.matches('.ml-point')) points[index].focus();
    });
    el('.ml-check').addEventListener('click', () => {
      answer.textContent = index === 2 ? l.yes : index === 6 ? l.reverse :
        index < 2 || index === 7 ? l.less : l.more;
      answer.scrollIntoView({block:'nearest'});
    });
    el('.ml-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
    });
    select(phaseIndex ?? Math.round(Astronomy.MoonPhase(date) / 45), true);
    dialog.showModal();
  };
})();
