"""Language switching, right-to-left layout and narrow-screen smoke tests."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from freshness import NOW, URL, FEEDS, intercept


def exercise(p):
    issues=[]
    p.on('pageerror',lambda error: issues.append(str(error)))
    p.route('**/*',lambda route: intercept(route,dict.fromkeys(FEEDS,'fresh')))
    p.add_init_script("""localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({
      name:'Budapest',lat:47.4979,lon:19.0402,country_code:'HU'}))""")
    p.clock.set_fixed_time(NOW)
    p.goto(URL)
    ui=p.locator
    codes=ui('#lang-sel option').evaluate_all('o=>o.map(x=>x.value)')
    assert set(codes)==set('ar bg cs da de el en es et fi fr ga hi hr hu it lt lv mt nl pl pt ro sk sl sv zh zh-Hant'.split())
    for code in codes:
        ui('#lang-sel').select_option(code)
        expect(ui('html')).to_have_attribute('lang','zh-Hans' if code=='zh' else code)
        expect(ui('html')).to_have_attribute('dir','rtl' if code=='ar' else 'ltr')
        expect(ui('#language-error')).to_be_hidden()
        expect(ui('#plan-zone')).to_have_text('Europe/Budapest')
        expect(ui('#plan')).to_have_attribute('data-outlook','clear')
        expect(ui('#plan-target option')).to_have_count(4)
        expect(ui('#plan-when option')).to_have_count(3)
        expect(ui('#plan-iss')).to_contain_text('24')
        expect(ui('#plan-aurora')).to_contain_text('24')
        if code not in ['hu','en','de']:
            pack=json.loads(Path('locales',code+'.json').read_text())
            expect(ui('#plan-title')).to_have_text(pack['ui']['plan_title'])
            expect(ui('#phname')).to_have_text(pack['ui']['phase_wan_cres'])
            expect(ui('#plan-iss')).to_have_text(pack['station']['none'])
        for width in [1280,790,390,320]:
            p.set_viewport_size(dict(width=width,height=820))
            if not p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'):
                issues.append((code,width,p.evaluate('''() => Array.from(document.querySelectorAll('body *')).filter(
                  e=>e.getBoundingClientRect().right>innerWidth+2 && e.clientWidth>0).slice(0,4).map(e=>
                  [e.tagName,e.id,e.className?.baseVal||String(e.className)])''')))
        ui('#plan-map').click()
        expect(ui('#sky-map select')).to_have_value(ui('#plan').get_attribute('data-target'))
        expect(ui('#sky-map time')).to_have_attribute('datetime',ui('#plan-time').get_attribute('datetime'))
        for button,dialog in [(None,'#sky-map'),('#explain','#moon-lesson'),('#guide-open','#guide')]:
            if button:ui(button).click()
            expect(ui(dialog)).to_be_visible()
            if dialog=='#guide':expect(ui('#definitions details')).to_have_count(50)
            if ui(dialog).evaluate('e=>e.scrollWidth>e.clientWidth+2'):issues.append((code,dialog,'overflow'))
            p.keyboard.press('Escape')
            expect(ui(dialog)).not_to_be_visible()
        assert not p.evaluate(r'/\{[a-z0-9_]+\}/i.test(document.body.innerText)'),code
    p.reload()
    expect(ui('#lang-sel')).to_have_value(codes[-1])
    assert not issues, issues[:12]
    print('PASS: 28 locales, three dialogs each, plan and live forecasts, 4 widths, RTL and persistence')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:exercise(browser.new_page(locale='hu-HU',timezone_id='Asia/Tokyo'))
        finally:browser.close()
