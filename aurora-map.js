/* A polar azimuthal equidistant view. The observer's geographic meridian
   points down. Only the selected hemisphere is drawn, with a little room
   around the pin even close to the equator. No location leaves the page. */
const auroraMap=(()=>{
  'use strict';
  const details=document.getElementById('aurora-map');
  const canvas=details.querySelector('canvas'), ctx=canvas.getContext('2d');
  const rad=Math.PI/180, size=canvas.width, centre=size/2, rim=centre-16;
  let land, current;

  function draw({map,loc},rings) {
    const sign=loc.lat<0?-1:1;
    const extent=Math.max(56,Math.min(90,100-Math.abs(loc.lat)));
    const scale=rim/extent;
    const project=(lat,lon)=>{
      const r=(90-sign*lat)*scale, angle=sign*(lon-loc.lon)*rad;
      return [centre+r*Math.sin(angle),centre+r*Math.cos(angle)];
    };
    function circle(x,y,r) {
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
    }
    ctx.clearRect(0,0,size,size);
    ctx.save();
    circle(centre,centre,rim);
    ctx.clip();
    ctx.fillStyle='#0a1630';
    ctx.fillRect(0,0,size,size);
    ctx.fillStyle='#2e4361';
    ctx.strokeStyle='#8095b2';
    ctx.lineWidth=1.3;
    ctx.beginPath();
    for (const ring of rings) {
      if (!ring.some(([,lat])=>sign*lat>=0)) continue;
      for (let i=0;i<ring.length;i++) {
        const [lon,lat]=ring[i], [x,y]=project(lat,lon);
        if (i===0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
      ctx.closePath();
    }
    ctx.fill('evenodd');
    ctx.stroke();
    ctx.lineWidth=1;
    ctx.strokeStyle='#b9cdf344';
    for (let lat=75; lat>90-extent; lat-=15) {
      circle(centre,centre,(90-lat)*scale);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let lon=0;lon<360;lon+=30) {
      ctx.moveTo(centre,centre);
      ctx.lineTo(...project(0,lon));
    }
    ctx.stroke();

    // Inverse projection avoids pinholes near the pole and the date line.
    // OVATION is a grid of scores. Starkov has just one colour, never a score.
    const picture=ctx.getImageData(0,0,size,size);
    const pixels=picture.data;
    const {grid,model}=map;
    for (let j=0;j<size;j++) {
      const y=j+.5-centre;
      for (let i=0;i<size;i++) {
        const x=i+.5-centre;
        const r=Math.sqrt(x*x+y*y);
        if (r>rim) continue;
        const lat=sign*(90-r/scale), lon=loc.lon+sign*Math.atan2(x,y)/rad;
        let opacity, heat=0;
        if (grid) {
          const index=((Math.round(lon)+360)%360)*181+Math.round(lat)+90;
          const value=grid[index];
          if (!value) continue;
          heat=value/100;
          opacity=.18+.82*Math.sqrt(heat);
        } else {
          if (!model.contains(lat,lon)) continue;
          opacity=.83;
        }
        const offset=4*(j*size+i);
        const blend=(k,c)=>{pixels[offset+k]+=opacity*(c-pixels[offset+k]);};
        blend(0,48+207*heat);
        blend(1,247-44*heat);
        blend(2,189-107*heat);
      }
    }
    ctx.putImageData(picture,0,0);
    ctx.restore();
    circle(centre,centre,rim);
    ctx.strokeStyle='#92a9cb';
    ctx.lineWidth=2;
    ctx.stroke();

    const [x,y]=project(loc.lat,loc.lon);
    circle(x,y,12);
    ctx.lineWidth=6;
    ctx.strokeStyle='#080e20';
    ctx.stroke();
    ctx.fillStyle='#ffcf70';
    ctx.fill();
    circle(x,y,11);
    ctx.lineWidth=3;
    ctx.strokeStyle='#fff9ea';
    ctx.stroke();
  }

  async function paint() {
    if (!details.open || !current) return;
    const target=current;
    // The local coastline file is needed only if the visitor opens the map.
    land??=fetch('vendor/ne-land.json').then(response=>{
      if (!response.ok) throw Error('coastlines');
      return response.json();
    }).catch(()=>{land=null;return [];});
    const rings=await land;
    if (target===current && details.open) draw(target,rings);
  }
  details.addEventListener('toggle',paint);

  function update(map,loc,title,local,stamp) {
    current=null;
    details.hidden=true;
    delete details.dataset.source;
    if (!ctx || (!map?.grid && !map?.model)) return;
    current={map,loc};
    details.dataset.source=map.source;
    const source=map.grid?'NOAA · OVATION':'British Geological Survey · Starkov';
    const heading=title+' · '+stamp(map.time);
    details.querySelector('summary').textContent=heading;
    details.querySelector('strong').textContent=source;
    details.querySelector('figcaption span').textContent=t('oval_key');
    canvas.setAttribute('aria-label',[heading,loc.name,local,source].filter(Boolean).join(' · '));
    details.hidden=false;
    paint();
  }
  return {update};
})();
