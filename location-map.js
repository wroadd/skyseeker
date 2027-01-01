/* The picker owns the Leaflet map and marker. This module owns only its
   background, including the two fallbacks that load after a tile failure. */
const locationMap = (() => {
  'use strict';
  const sources = {
    osm: {
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    },
    nasa: {
      // EPSG:3857 WMTS names the tile row before the column.
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg',
      attribution: 'Blue Marble · <a href="https://nasa-gibs.github.io/gibs-api-docs/">NASA GIBS</a>',
      maxNativeZoom: 8
    }
  };
  const landCredit = '<a href="https://www.naturalearthdata.com/">Natural Earth</a>';
  const cityCredit = '<a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)';
  const retryAfter = {osm: 0, nasa: 0};
  let active, land;

  function note(provider) {
    const el = document.getElementById('loc-map-note');
    el.textContent = provider === 'nasa' || provider === 'local' ? t('map_' + provider) : '';
    el.hidden = !el.textContent;
  }

  // Keep the grid readable at street and continent scales.
  function step(degrees) {
    if (!(degrees > 0)) return 1;
    const unit = 10 ** Math.floor(Math.log10(degrees));
    return unit * [1, 2, 5, 10].find(n => n * unit >= degrees);
  }

  function grid(ctx, map, bounds, w, h, used) {
    const west = bounds.getWest(), east = bounds.getEast();
    const south = Math.max(-85.05113, bounds.getSouth()), north = Math.min(85.05113, bounds.getNorth());
    const dx = step((east - west) * 80 / w), dy = step((north - south) * 80 / h);
    // At high zoom a whole viewport can fall between localities.
    const ticks = map.getZoom() > sources.nasa.maxNativeZoom;
    function coordinate(value, spacing, x, y) {
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillStyle = '#d4e5ef';
      ctx.strokeStyle = '#0b1520';
      ctx.lineWidth = 2;
      const label = Number(value.toFixed(Math.max(0, -Math.floor(Math.log10(spacing))))) + '°';
      ctx.strokeText(label, x, y);
      ctx.fillText(label, x, y);
      used.push([x - 3, y - 14, x + ctx.measureText(label).width + 3, y + 3]);
    }
    ctx.beginPath();
    for (let lon = Math.ceil(west / dx) * dx; lon <= east; lon += dx) {
      const x = map.latLngToContainerPoint([0, lon]).x + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      if (ticks && x > 54 && x < w - 68) coordinate(L.Util.wrapNum(lon, [-180, 180]), dx, x + 3, 14);
    }
    for (let lat = Math.ceil(south / dy) * dy; lat <= north; lat += dy) {
      const y = map.latLngToContainerPoint([lat, 0]).y + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      if (ticks && y > 108 && y < h - 36) coordinate(lat, dy, 4, y - 4);
    }
    ctx.strokeStyle = 'rgba(207,227,255,.24)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function labels(ctx, map, bounds, rows, w, h, used) {
    const middle = bounds.getCenter().lng, half = (bounds.getEast() - bounds.getWest()) / 2;
    const north = bounds.getNorth(), south = bounds.getSouth();
    // Reserve room for the zoom buttons, the pin and the attribution.
    used.push([0, 0, 52, 94], [0, h - 34, w, h]);
    let pin;
    map.eachLayer(layer => {
      if (!(layer instanceof L.Marker)) return;
      pin = map.latLngToContainerPoint(layer.getLatLng());
      const {x, y} = pin;
      used.push([x - 16, y - 45, x + 16, y + 4]);
    });
    const free = (l, top, r, b) => l >= 2 && top >= 2 && r <= w - 2 && b <= h - 2 &&
      used.every(box => r < box[0] || b < box[1] || l > box[2] || top > box[3]);
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#081325';
    ctx.fillStyle = '#f5f8ff';
    let remaining = Math.min(18, Math.max(4, Math.floor(w * h / 18000)));
    // The catalogue is in descending population order. Wrap longitude to
    // the visible world copy so that cities also appear across the date line.
    for (const [name, , lat, lon] of rows) {
      if (lat < south || lat > north) continue;
      const lng = lon + 360 * Math.round((middle - lon) / 360);
      if (Math.abs(lng - middle) > half) continue;
      const {x, y} = map.latLngToContainerPoint([lat, lng]);
      const width = Math.ceil(ctx.measureText(name).width);
      // The selected city is often directly under the pin. Place its name
      // below the tip without moving the geographic point.
      if (pin && Math.abs(pin.x - x) <= 5 && Math.abs(pin.y - y) <= 5) {
        const l = Math.round(x - width / 2), baseline = Math.max(pin.y, y) + 16;
        const box = [l - 4, baseline - 10, l + width + 4, baseline + 10];
        if (free(...box)) {
          used.push(box);
          ctx.strokeText(name, l, baseline);
          ctx.fillText(name, l, baseline);
          if (!--remaining) break;
        }
        continue;
      }
      const left = [x + 7, x - 7 - width].find(l =>
        free(Math.min(l, x) - 4, y - 11, Math.max(l + width, x) + 4, y + 11));
      if (left === undefined) continue;
      used.push([Math.min(left, x) - 4, y - 11, Math.max(left + width, x) + 4, y + 11]);
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.fill();
      ctx.strokeText(name, left, y);
      ctx.fillText(name, left, y);
      if (!--remaining) break;
    }
  }

  // A single, non-interactive canvas leaves the marker, pointer and keyboard
  // controls with Leaflet. All coordinates use Leaflet's own map projection.
  function overlay(map, local) {
    const canvas = L.DomUtil.create('canvas', 'location-overlay leaflet-zoom-hide', map.getPanes().overlayPane);
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    let path, rows = [], frame, disposed = false;
    function draw() {
      frame = null;
      const {x: w, y: h} = map.getSize();
      if (!w || !h) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      L.DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));
      ctx.scale(ratio, ratio);
      ctx.textAlign = 'left';
      if (path) {
        const origin = map.getPixelBounds().min;
        const world = map.getPixelWorldBounds().getSize().x;
        ctx.fillStyle = '#2c4761';
        ctx.strokeStyle = '#819fb9';
        for (let pos = Math.floor(origin.x / world) * world - origin.x; pos < w; pos += world) {
          ctx.save();
          ctx.translate(pos, -origin.y);
          ctx.scale(world / 256, world / 256);
          ctx.lineWidth = 256 / world;
          ctx.fill(path, 'evenodd');
          ctx.stroke(path);
          ctx.restore();
        }
      }
      const bounds = map.getBounds();
      const used = [];
      grid(ctx, map, bounds, w, h, used);
      labels(ctx, map, bounds, rows, w, h, used);
    }
    function schedule() {
      if (!disposed && !frame) frame = requestAnimationFrame(draw);
    }
    map.on('move resize viewreset', schedule);
    schedule();
    if (local) {
      land ??= fetch('vendor/ne-land.json').then(response => {
        if (!response.ok) throw Error('coastlines');
        return response.json();
      }).catch(() => { land = null; return []; });
      land.then(rings => {
        if (disposed || !rings.length) return;
        // Project once at zoom 0. The whole path scales as the user zooms.
        path = new Path2D();
        for (const ring of rings) {
          ring.forEach(([lon, lat], index) => {
            const {x, y} = map.project([lat, lon], 0);
            if (index) path.lineTo(x, y);
            else path.moveTo(x, y);
          });
          path.closePath();
        }
        map.attributionControl.addAttribution(landCredit);
        schedule();
      });
    }
    placeSources.catalogue().then(list => {
      if (disposed || !list.length) return;
      rows = list;
      map.attributionControl.addAttribution(cityCredit);
      schedule();
    });
    return () => {
      disposed = true;
      map.off('move resize viewreset', schedule);
      cancelAnimationFrame(frame);
      canvas.remove();
      if (path) map.attributionControl.removeAttribution(landCredit);
      if (rows.length) map.attributionControl.removeAttribution(cityCredit);
    };
  }

  function show(map, provider) {
    active?.remove();
    map.getContainer().dataset.provider = provider;
    note(provider);
    // A translated note can wrap and resize the map in the flex layout.
    map.invalidateSize();
    const removeOverlay = provider !== 'osm' && overlay(map, provider === 'local');
    if (provider === 'local') {
      active = {remove: removeOverlay};
      return;
    }
    const {url, ...options} = sources[provider];
    const layer = L.tileLayer(url, {...options, maxZoom: 19, updateWhenIdle: true});
    const timers = new Map();
    function failed() {
      if (active?.layer !== layer) return;
      retryAfter[provider] = Date.now() + 30000;
      show(map, provider === 'osm' && Date.now() >= retryAfter.nasa ? 'nasa' : 'local');
    }
    function finished({tile}) {
      clearTimeout(timers.get(tile));
      timers.delete(tile);
    }
    layer.on('tileloadstart', ({tile}) => timers.set(tile, setTimeout(failed, 5000)));
    layer.on('tileload tileunload tileabort', finished);
    layer.on('tileerror', failed);
    active = {layer, remove() {
      for (const id of timers.values()) clearTimeout(id);
      timers.clear();
      layer.remove();
      if (removeOverlay) removeOverlay();
    }};
    layer.addTo(map);
  }

  function open(map) {
    map.setMaxZoom(19);
    const now = Date.now();
    show(map, now >= retryAfter.osm ? 'osm' : now >= retryAfter.nasa ? 'nasa' : 'local');
  }

  function close() {
    active?.remove();
    active = null;
    note();
  }

  return {open, close};
})();
