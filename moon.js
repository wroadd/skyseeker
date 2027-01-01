/* A north-up orthographic disk. The texture is NASA SVS #4720 (see README).
   The sub-Earth point is fixed at 0°,0°; this is a phase diagram, not a
   libration or terrain model. The night side is brightened for teaching. */
(() => {
  const image = new Image();
  const waiting = new Map();
  const projections = new Map();
  let texture, finished = false;
  // The atlas uses its own libration-aware projection of this same image.
  // Resolve on failure too so that labelled diagrams still work offline.
  let textureReady;
  window.lunarTexture = new Promise(resolve=>{textureReady=resolve;});

  function projection(size) {
    if (projections.has(size)) return projections.get(size);
    const albedo = new Uint8ClampedArray(size * size);
    const depth = new Float32Array(size * size);
    const opacity = new Uint8ClampedArray(size * size);
    const radius = size / 2;
    for (let j = 0; j < size; ++j) {
      const y = (j + .5 - radius) / radius;
      const v = Math.floor(image.height * (.5 + Math.asin(y) / Math.PI));
      for (let i = 0; i < size; ++i) {
        const x = (i + .5 - radius) / radius;
        const r2 = x*x + y*y;
        if (r2 >= 1) continue;
        const k = j * size + i;
        const z = Math.sqrt(1 - r2);
        depth[k] = z;
        opacity[k] = 255 * Math.min(1, (1 - r2) * radius * .5);
        const u = Math.floor(image.width * (.5 + Math.atan2(x, z) / (2 * Math.PI)));
        const l = texture ? texture[4 * (v * image.width + u) + 1] : 180;
        albedo[k] = (l - 172) * 1.48 + 192;
      }
    }
    const result = {albedo, depth, opacity};
    projections.set(size, result);
    return result;
  }

  // Angle follows the cycle, 0° new, 90° waxing half, 180° full.
  // Pass the ephemeris fraction for a precise illuminated area.
  window.paintMoon = function(canvas, angle, fraction) {
    if (!finished) waiting.set(canvas, [angle, fraction]);
    const size = canvas.width;
    const context = canvas.getContext('2d');
    const {albedo, depth, opacity} = projection(size);
    const frame = context.createImageData(size, size);
    const pixels = frame.data;
    const sz = fraction == null ? -Math.cos(angle * Math.PI / 180) : 2 * fraction - 1;
    const sx = (angle <= 180 ? 1 : -1) * Math.sqrt(Math.max(0, 1 - sz*sz));
    for (let k = 0; k < depth.length; ++k) {
      if (!opacity[k]) continue;
      const x = 2 * (k % size + .5) / size - 1;
      const incidence = sx * x + sz * depth[k];
      const light = Math.max(0, Math.min(1, incidence * 48 + .5));
      const surface = albedo[k];
      const day = surface * (.61 + .55 * Math.pow(Math.max(0, incidence), .36));
      const night = surface * .125;
      const intensity = day * light + night * (1 - light);
      pixels[k*4] = intensity + 3 * light;
      pixels[k*4+1] = intensity + 4 * (1 - light);
      pixels[k*4+2] = intensity + 22 * (1 - light) + 5;
      pixels[k*4+3] = opacity[k];
    }
    context.putImageData(frame, 0, 0);
  };

  image.onload = () => {
    const source = document.createElement('canvas');
    source.width = image.width;
    source.height = image.height;
    const ctx = source.getContext('2d');
    ctx.drawImage(image, 0, 0);
    try {
      texture = ctx.getImageData(0, 0, source.width, source.height).data;
    } catch { /* file:// may prohibit reading the local texture */ }
    finished = true;
    textureReady(texture ? {pixels:texture,width:image.width,height:image.height} : null);
    projections.clear();
    for (const [canvas, params] of waiting) window.paintMoon(canvas, ...params);
    waiting.clear();
  };
  image.onerror = () => { finished = true; waiting.clear(); textureReady(null); };
  image.src = 'assets/lroc_color_2k.jpg';
})();
