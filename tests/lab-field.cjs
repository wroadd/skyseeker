'use strict';
// Unit vectors use the W3C reference axes. No actual device or camera required.
const assert=require('node:assert/strict');
const {aim,relative,at,valid,blank,paintBetween,makeClock}=require('../lab-field.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
for(const [alpha,beta,gamma,az,alt] of [
  [0,90,0,0,0],[90,90,0,270,0],[270,130,0,90,40],[0,90,30,330,0],[180,60,0,180,-30],
  [270,0,90,0,0]
]){
  const pointing=aim({alpha,beta,gamma,absolute:true});
  near(pointing.az,az);
  near(pointing.alt,alt);
}
assert.equal(aim({alpha:270,beta:null,gamma:1,absolute:true}),null);
assert.equal(aim({alpha:null,beta:30,gamma:1,absolute:true}),null);
assert.equal(aim({alpha:130,beta:100,gamma:0,absolute:false}),null);
near(aim({webkitCompassHeading:31,alpha:150,beta:100,gamma:0}).az,31);

const centre=relative({az:38,alt:73},38,73);
near(centre.angle,0);
near(centre.x,0);near(centre.y,0);
const right=relative({az:1,alt:0},359,0);
near(right.angle,2);assert(right.x>0);
const high=relative({az:77,alt:35},77,30);
near(high.angle,5);assert(high.y<0);
assert.equal(relative({az:182,alt:10},0,20),null);

const data=blank();
assert(valid(data));
assert(!valid(data.slice(1)));
assert(!valid(data.map(()=>91)));
assert(!valid(data.map(()=>null)));
assert(!valid(data.map(()=>NaN)));
near(at(null,30),0);
const first=paintBetween(data,null,65,41);
paintBetween(data,first,72,6);
near(at(data,0),6);near(at(data,-5),11);
near(at(data,360),6);near(at(data,357.5),8.5);
const back=paintBetween(data,null,60,60);
paintBetween(data,back,40,20);
near(at(data,250),40);
const clock=makeClock('hu-HU');
assert.equal(clock(7210),'02:00:10');
assert.equal(clock(86399),'23:59:59');
assert.equal(clock(86400),'1 nap');
assert.equal(clock(223*3600+17*60+20),'9 nap 7 óra 17 perc');
assert.equal(makeClock('en-US')(86400+3660),'1 day 1 hour 1 minute');
assert.equal(makeClock('de-DE')(223*3600),'9 Tage 7 Stunden');
console.log('PASS: absolute heading, elevation, camera projection, wraparound, skyline drawing and countdown');
