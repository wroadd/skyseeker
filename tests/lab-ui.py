"""Open every tool in every supported locale on a narrow phone layout."""
import os
import json
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from freshness import NOW, FEEDS, URL, intercept


def exercise(page):
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and '503' not in msg.text else None)
    page.route('**/*',lambda route:intercept(route,dict.fromkeys(FEEDS,'fresh')))
    page.add_init_script("""localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({
      name:'Budapest',lat:47.4979,lon:19.0402,country_code:'HU',elev:104}))""")
    page.clock.set_fixed_time(NOW)
    page.goto(URL)
    ui=page.locator
    expect(ui('#lab-tools button')).to_have_count(10)
    expect(ui('#station-health')).to_have_attribute('data-state','fresh')
    codes=ui('#lang-sel option').evaluate_all('o=>o.map(x=>x.value)')
    assert len(codes)==32
    # The buttons are generated once. Reopening must use the current language.
    for code in codes:
        ui('#lang-sel').select_option(code)
        expect(ui('html')).to_have_attribute('lang','zh-Hans' if code=='zh' else code)
        if code not in ('hu','en','de'):
            pack=json.loads(Path('locales',code+'.json').read_text())
            assert page.evaluate("() => SkyLab.words('menu')")==pack['lab_menu']
            assert page.evaluate("() => SkyLab.words('events').safety")==pack['lab_events']['safety']
        issues=page.evaluate(r"""() => {
          const issues=[], names=SkyLab.words('menu');
          for(const btn of document.querySelectorAll('#lab-tools button')){
            const id=btn.dataset.lab;
            btn.click();
            const d=document.getElementById('sky-lab'), pane=d.querySelector('.lab-body');
            if(id==='events'){
              const selector=pane.querySelector('.ev-select');
              selector.selectedIndex=6;
              selector.dispatchEvent(new Event('change'));
              const words=SkyLab.words('events');
              const expected=[words.total,words.partial,words.absent];
              if(!pane.innerText.includes(words.safety) ||
                 !expected.every((label,k)=>pane.querySelectorAll('.ev-comparison')[k]?.textContent.includes(label)))
                issues.push([id,'local eclipse']);
            }
            if(!d.open || d.dataset.tool!==id || !btn.textContent.trim() ||
               d.querySelector('h2').textContent!==names[id] || btn.textContent!==names[id])issues.push([id,'title']);
            if(!pane.innerText.trim() || pane.innerText===names.unknown || /\b(undefined|NaN)\b|\{\w+\}/.test(pane.innerText))
              issues.push([id,'body']);
            if(d.scrollWidth>d.clientWidth+1) issues.push([id,d.scrollWidth,d.clientWidth]);
            d.querySelector('.lab-close').click();
          }
          return issues;
        }""")
        errors.extend((code,issue) for issue in issues)
    assert not errors,errors[:18]
    print('PASS: 10 observing tools in 32 locales at 320 pixels including right-to-left layout')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:
            exercise(browser.new_page(locale='hu-HU',timezone_id='Asia/Tokyo',viewport=dict(width=320,height=720)))
        finally:
            browser.close()
