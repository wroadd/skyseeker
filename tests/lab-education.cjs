/* node tests/lab-education.cjs */
const assert=require('node:assert/strict');
const Astronomy=require('../vendor/astronomy.browser.min.js');
const {geometry,sites}=require('../lab-atlas.js');
const {parse,encode}=require('../lab-class.js');
const {fields,anonymous}=require('../lab-journal.js');

// JPL Horizons, target Moon, Earth centre, 10:00 UTC, 1–29 January 2027, step 7 days.
// https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND=%27301%27&EPHEM_TYPE=%27OBSERVER%27&CENTER=%27500%40399%27&START_TIME=%272027-01-01+10%3A00%27&STOP_TIME=%272027-01-31+10%3A00%27&STEP_SIZE=%277d%27&QUANTITIES=%2710%2C14%2C15%27
// Day, illumination %, observer and subsolar longitude/latitude pairs in degrees.
const rows=[
  [1,33.80116,6.954411,6.251102,258.047108,-1.007841],
  [8,0.32855,358.970400,3.106612,172.776966,-0.896747],
  [15,45.47146,352.236369,-5.776374,87.534604,-0.735939],
  [22,99.96189,1.260208,-2.319757,2.570323,-0.506118],
  [29,50.52023,6.970949,6.698287,277.604788,-0.285911]
];
const d=(a,b)=>Math.abs((a-b+540)%360-180);
for(const [day,phase,lon,lat,sLon,sLat] of rows){
  const m=geometry(Astronomy,new Date(Date.UTC(2027,0,day,10)));
  const sun=m.inverse(m.sx,m.sy,m.sz);
  assert(Math.abs(m.phase*100-phase)<0.01);
  for(const [a,b] of [[m.elon,lon],[m.elat,lat],[sun.lon,sLon],[sun.lat,sLat]]) assert(d(a,b)<.04);
  assert(m.project(0,40).x>0&&m.project(40,0).y>0);
  assert(m.project(sun.lat,sun.lon).sunAlt>89.999);
  for(const [,lat,lon] of sites){
    const p=m.project(lat,lon), r=m.inverse(p.x,p.y,p.z);
    assert(p.z>0&&d(r.lat,lat)<1e-8&&d(r.lon,lon)<1e-8);
  }
}
assert.equal(sites.filter(s=>s[0].startsWith('Apollo')).length,6);
for(const q of ['day','phase','higher']){
  const state={a:'bud',b:'cpt',id:'Moon',date:new Date('2027-01-02T10:00:00Z'),q};
  const code=encode(state);
  assert.deepEqual(parse(code),state);
  for(const bad of [null,'','1',code+'X',code+'.',code.replace('bud','cpt'),code.replace('bud','__proto__'),code.replace('Moon','<b>'),code.replace(/\d{8}$/,'99999999')])assert.equal(parse(bad),null);
}
const exported=anonymous({site:'city',field:3,time:'2027-01-02T10:00:00Z',guess:1,seen:[],cloud:0,moonLight:44,moonAltitude:-5,sunAltitude:-33,above:[],lat:5,lon:15,note:'secret',image:'private'});
assert.deepEqual(exported.field,fields[3]);
assert.equal(exported.cloud,0);
assert.deepEqual(exported.seen,[]);
assert(!['lat','lon','note','image'].some(key=>key in exported));
console.log('5 Horizons references, 80 landmark round trips, anonymous lessons and journal export OK');
