/* Each language pack mirrors the English UI. Regenerate the template with
   node tests/languages.cjs --template > template.json from the project root. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const reference=vm.runInNewContext(fs.readFileSync('i18n.js','utf8')+`
;({
  ui:UI.en,
  glossary:Object.fromEntries(Object.entries(GLOSSARY_I18N).map(([k,v])=>[k,[v.title.en,v.text.en]])),
  moons:Object.fromEntries(Object.entries(MOON_I18N).map(([k,v])=>[k,v.name.en])),
  events:Object.fromEntries(EV_I18N.map(([date,type,title,detail])=>[date,[title.en,detail.en]]))
})`);
for (const [file,group] of Object.entries({'sky-map':'map','moon-lesson':'lesson',hemispheres:'hemispheres',station:'station',observing:'observing',aurora:'aurora'})){
  const dict=fs.readFileSync(file+'.js','utf8').match(/const (?:labels|words|copy)\s*=\s*(\{[\s\S]*?\n  \});/);
  const values=vm.runInNewContext('('+dict[1]+').en');
  reference[group]=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,typeof v==='function'?v('{0}','{1}','{2}'):v]));
}
// Register the actual observing tools without opening a browser dialog.
// Check the in-script languages as well as downloaded language packs.
const context=vm.createContext({window:{addEventListener(){}},localized:(key,labels)=>labels});
for(const name of ['lab.js',...fs.readdirSync('.').filter(p=>/^lab-.*\.js$/.test(p))]){
  vm.runInContext(fs.readFileSync(name,'utf8'),context,{filename:name});
}
for(const tool of ['menu','events','tour','identify','class','horizon','week','atlas','station','meteors','journal']){
  const dict=context.window.SkyLab.words(tool);
  assert(dict.en && Object.keys(dict.en).length,tool);
  for(const lang of ['hu','de']){
    assert.deepEqual(Object.keys(dict[lang]).sort(),Object.keys(dict.en).sort(),tool+' '+lang);
    for(const text of Object.values(dict[lang]))assert.equal(!!text.trim(),true,tool+' '+lang);
  }
  reference['lab_'+tool]=dict.en;
}
function walk(value,key=''){
  if (typeof value==='string') return [[key,value]];
  return Object.entries(value).flatMap(([k,v])=>walk(v,key+'.'+k));
}
if (process.argv.includes('--template')) process.stdout.write(JSON.stringify(reference,null,2));
else {
  const files=fs.readdirSync('locales').filter(x=>x.endsWith('.json'));
  const keys=walk(reference);
  const tokens=s=>(s.match(/\{[\w]+\}/g)||[]).sort();
  for(const name of files){
    const target=new Map(walk(JSON.parse(fs.readFileSync('locales/'+name,'utf8'))));
    for(const [k,v] of keys){
      const tr=target.get(k),where=name+' '+k;
      assert(typeof tr==='string' && (!v.trim() || tr.trim()),where);
      assert.deepEqual(tokens(tr),tokens(v),where);
      assert(!/[<>]/.test(tr),where);
    }
  }
  assert.equal(files.length,29);
  console.log('PASS:',files.length,'language packs including both Chinese scripts,',keys.length,'messages per pack');
}
