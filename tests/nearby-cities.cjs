'use strict';
const assert=require('node:assert/strict');
const {find}=require('../nearby-cities.js');
const {places}=require('../vendor/places.json');

const point=([name,country_code,lat,lon])=>({name,country_code,lat,lon});
const ujtelep=places.filter(r=>r[0]==='Újtelep' && r[1]==='HU');
const labels=ujtelep.map(row=>find(point(row),places));
assert.equal(labels.length,61);
assert(labels.every(a=>a && a.km>=1 && a.km<=50));
assert(labels.some(a=>a.name==='Eger'));
assert(labels.some(a=>a.name==='Miskolc'));

const springfield=state=>places.find(r=>r[0]==='Springfield' && r[1]==='US' && r[6]===state);
const oregon=point(springfield('Oregon'));
const near=find(oregon,places);
assert.equal(near.name,'Eugene');
assert(Math.abs(near.km-5.22)<0.01);
assert.equal(find(point(springfield('Ohio')),places).name,'Dayton');
// An online service may return a translated name or a slightly different centre.
assert.equal(find({...oregon,lon:oregon.lon+0.001,name:'Other spelling'},places).name,'Eugene');
assert.equal(find(point(springfield('Missouri')),places),null);
assert.equal(find({name:'Budapest',country_code:'HU',lat:47.498,lon:19.04},places),null);

const p={name:'São',lat:0,lon:179.99,country_code:'XX'};
const city=(name,lon,pop,cc='XX')=>[name,cc,0,lon,null,0,null,pop];
const bad=[null,[],city('',179.89,100000),city('Small',179.9,19999),
  city('Across border',179.971,120000,'YY'),city('Far',179.4,80000),
  city('Bad',null,80000),city('Unverified',179.96,'50000')];
assert.equal(find(p,bad),null);
assert.equal(find(p,[city('Threshold',179.91,20000)]).name,'Threshold');
assert.equal(find(p,[city('Far',-179.55,70000)]),null);
const candidates=[city('Second',179.8,100000),city('Date line',-179.93,32000),
  city('Sao',179.97,45000),city('Other spelling',179.991,45000)];
assert.equal(find(p,candidates).name,'Second');
assert.equal(find(p,candidates.slice(0,2)).name,'Date line');
assert.equal(find({...p,population:100000},candidates),null);
assert.equal(find({...p,country_code:null},candidates),null);
assert.equal(find({...p,lat:120},candidates),null);
assert.equal(find(p,undefined),null);
assert.equal(find(null,candidates),null);
console.log('PASS: 61 Újtelep labels, Springfield, size, distance, borders, date line and self-exclusion');
