/* Each provider supplies its own validity rule. Render UTC instants in the
   observation zone, never in the browser's zone or on the calendar's date. */
const freshness = (() => {
  const sources = {weather:'feed_weather', aurora:'feed_forecast', station:'feed_orbit'};
  const messages = {loading:'loading', expired:'feed_expired', invalid:'feed_error', missing:'feed_missing'};
  const timers = new Map();

  function show(feed, {state, checked, valid, epoch, provider, station, distance, interval}, onExpiry) {
    const row = document.getElementById(feed + '-health');
    clearTimeout(timers.get(feed));
    row.dataset.state = state;
    const source = document.createElement('strong');
    source.textContent = t(sources[feed]);
    row.replaceChildren(source);
    if (provider) row.append(' · ', provider.name);
    if (interval===3) {
      const hours = new Intl.NumberFormat(localeTag(), {style:'unit',unit:'hour',unitDisplay:'long'});
      row.append(' ('+hours.format(interval)+')');
    }
    if (Number.isFinite(distance)) {
      const km = new Intl.NumberFormat(localeTag(), {style:'unit',unit:'kilometer',maximumFractionDigits:1});
      const location = document.createElement('bdi');
      location.textContent = (station ? station+' · ' : '') + km.format(distance/1000);
      row.append(' · ', location);
    }
    if (messages[state]) row.append(' · ', t(messages[state]));
    if (state !== 'fresh' && state !== 'expired') return;

    const formatter = new Intl.DateTimeFormat(localeTag(), {
      timeZone:TZ, year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'
    });
    for (const [label, stamp] of [['feed_checked',checked], ['feed_epoch',epoch], ['feed_valid',valid]]) {
      if (!Number.isFinite(stamp)) continue;
      const time = document.createElement('time');
      time.dateTime = new Date(stamp).toISOString();
      time.textContent = formatter.format(stamp);
      row.append(' · ', t(label), ' ', time);
    }
    // A feed can expire before its next scheduled refresh, especially when
    // opening the page near the end of a forecast window.
    if (state === 'fresh' && onExpiry && Number.isFinite(valid)) {
      timers.set(feed, setTimeout(onExpiry, Math.max(1000, valid - Date.now() + 1)));
    }
  }

  return {show};
})();
