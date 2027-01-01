'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={window:{},TextEncoder,crypto:require('node:crypto').webcrypto};
vm.runInNewContext(fs.readFileSync('lab.js','utf8'),context);
const {calendar}=context.window.SkyLab;
const event={title:'Vénusz, Szaturnusz; égbolt\\térkép',location:'東京'.repeat(26),
  description:'one\r\nEND:VEVENT\nBEGIN:VEVENT\rthree',start:new Date('2027-10-31T02:45:00+02:00'),
  end:new Date('2027-10-31T02:00:00+01:00')};
const data=calendar(event);
assert(data.endsWith('END:VCALENDAR\r\n'));
assert(data.includes('DTSTART:20271031T004500Z\r\nDTEND:20271031T010000Z'));
assert(data.includes('SUMMARY:Vénusz\\, Szaturnusz\\; égbolt\\\\térkép'));
assert.equal(data.split('\r\nBEGIN:VEVENT').length,2);
assert(data.includes('DESCRIPTION:one\\nEND:VEVENT\\nBEGIN:VEVENT\\nthree'));
assert(data.replaceAll('\r\n ','').includes('LOCATION:'+event.location));
assert(data.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
assert.throws(()=>calendar({...event,end:event.start}),/Invalid event/);
console.log('PASS: calendar UTC rollover, UTF-8 folding and escaped user text');
