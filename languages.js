/* Each additional language is loaded on demand, from this site only.
   Hungarian, English and German work without loading an additional file. */
const languagePacks = (() => {
  const entries = {
    bg:['Български','bg-BG'], cs:['Čeština','cs-CZ'], da:['Dansk','da-DK'],
    el:['Ελληνικά','el-GR'], es:['Español','es-ES'], et:['Eesti','et-EE'],
    fi:['Suomi','fi-FI'], fr:['Français','fr-FR'], ga:['Gaeilge','ga-IE'],
    hr:['Hrvatski','hr-HR'], it:['Italiano','it-IT'], lt:['Lietuvių','lt-LT'],
    lv:['Latviešu','lv-LV'], mt:['Malti','mt-MT'], nl:['Nederlands','nl-NL'],
    pl:['Polski','pl-PL'], pt:['Português','pt-PT'], ro:['Română','ro-RO'],
    sk:['Slovenčina','sk-SK'], sl:['Slovenščina','sl-SI'], sv:['Svenska','sv-SE'],
    zh:['简体中文','zh-Hans-CN'],'zh-Hant':['繁體中文','zh-Hant-TW'],
    hi:['हिन्दी','hi-IN'], ar:['العربية','ar'],
    ja:['日本語','ja-JP'], id:['Bahasa Indonesia','id-ID'],
    ko:['한국어','ko-KR'], tr:['Türkçe','tr-TR']
  };
  for (const [code,[label,locale]] of Object.entries(entries))
    LANG_META[code]={label, locale, htmlLang:code==='zh'?'zh-Hans':code};
  Object.assign(COUNTRY_LANG,{BG:'bg',CZ:'cs',DK:'da',GR:'el',ES:'es',EE:'et',FI:'fi',FR:'fr',HR:'hr',
    IT:'it',LT:'lt',LV:'lv',MT:'mt',NL:'nl',PL:'pl',PT:'pt',RO:'ro',SK:'sk',SI:'sl',SE:'sv',
    CN:'zh',TW:'zh-Hant',HK:'zh-Hant',IN:'hi',EG:'ar',SA:'ar',BR:'pt',MX:'es',
    JP:'ja',ID:'id',KR:'ko',TR:'tr'});
  const packs = new Map(), pending = new Map();
  async function load(code) {
    if(UI[code]) return;
    if(!Object.hasOwn(entries,code)) throw new Error('Unsupported language');
    if(!pending.has(code)) pending.set(code,(async()=>{
      const response=await fetch('locales/'+code+'.json');
      if(!response.ok) throw new Error('Language pack unavailable');
      const pack=await response.json();
      if(!pack.ui?.plan_title || !pack.map?.title || !pack.glossary?.kp) throw new Error('Incomplete pack');
      for(const [key,[title,text]] of Object.entries(pack.glossary)){
        const item=GLOSSARY_I18N[key];
        if(item){item.title[code]=title;item.text[code]=text;}
      }
      for(const [key,name] of Object.entries(pack.moons)) if(MOON_I18N[key]) MOON_I18N[key].name[code]=name;
      for(const [date,,title,description] of EV_I18N){
        if(pack.events[date]) [title[code],description[code]]=pack.events[date];
      }
      packs.set(code,pack);
      UI[code]=pack.ui;
    })().finally(()=>pending.delete(code)));
    return pending.get(code);
  }
  function section(name,source){
    if(source[LANG]) return source[LANG];
    const strings=packs.get(LANG)?.[name]||{};
    // Sentence templates can reorder arguments for the selected language.
    return Object.fromEntries(Object.entries(source.en).map(([k,base])=>{
      const text=strings[k];
      if(text===undefined) return [k,base];
      if(typeof base!=='function') return [k,text];
      return [k,(...args)=>text.replace(/\{(\d+)\}/g,(_,n)=>args[n])];
    }));
  }
  return {load,section};
})();
const localized = languagePacks.section;
