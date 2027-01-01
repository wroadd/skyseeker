"""Local UI regression checks. Start a static server in the repo root before running."""
import os
from playwright.sync_api import sync_playwright, expect

URL = os.getenv('SKY_URL', 'http://127.0.0.1:4173/')


def exercise(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Isolate tests from weather, satellite and geocoder services.
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(URL)
               else route.fulfill(status=503, headers={'Access-Control-Allow-Origin': '*'}))
    page.add_init_script("""if(!localStorage.getItem('holdnaptar.loc.v1'))
      localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({
        lat:47.4979,lon:19.0402,name:'Budapest',country_code:'HU'}))""")
    page.clock.set_fixed_time('2027-01-01T09:30:00Z')
    page.goto(URL)
    ui = page.locator
    expect(ui('#phname')).to_have_text('Fogyó sarló')
    expect(ui('#phase-tip')).to_contain_text('dél felé')
    expect(ui('#phase-tip')).to_contain_text('26°')
    expect(ui('#moonloc-kv .v').nth(5)).to_have_text(ui('#illum').inner_text())
    expect(ui('#planets-list li')).to_have_count(5)
    expect(ui('#sun-summary')).to_contain_text(ui('#sun-kv .v').nth(1).inner_text())
    expect(ui('#moonloc-summary')).to_contain_text('Hold')
    expect(ui('#planets-summary')).to_contain_text(ui('#planets-list .nm').first.inner_text())
    expect(ui('#night-kv')).to_contain_text('Csillagászati éjszaka')
    expect(ui('#night-summary')).to_contain_text(ui('#night-kv .v').nth(1).inner_text().split(' – ')[0])
    expect(ui('#aurora-summary')).to_contain_text('nincs elég friss adat')
    expect(ui('#iss-summary')).to_contain_text('Friss pályaadatok nélkül')
    for section in ['sun','moonloc','planets','night','aurora','iss']:
        expect(ui('#card-'+section+' .outlook')).to_be_visible()
        expect(ui('#card-'+section+' .source-links a').first).to_be_visible()
    ui('#aurora-kv .term[data-term=kp]').first.click()
    expect(ui('#gbub-t')).to_contain_text('Kp')
    page.keyboard.press('Escape')
    expect(ui('#list tr')).to_have_count(12)
    expect(ui('#phase-strip button')).to_have_count(8)
    expect(ui('#phase-strip button[aria-pressed=true] time')).to_have_text('jan. 1.')
    ui('#explain').click()
    expect(ui('.ml-percent')).to_contain_text(ui('#illum').inner_text().replace(',0%', '%'))
    page.keyboard.press('Escape')
    expect(ui('#moon-lesson')).to_have_count(0)
    # A cached preloaded texture can be complete before its onload listener runs.
    page.wait_for_function('''() => ['#moon-disk','#phase-strip canvas'].every(selector=>{
      const c=document.querySelector(selector);
      const data=c.getContext('2d').getImageData(c.width/4,c.width/4,c.width/2,c.height/2).data;
      const levels=new Set();
      for (let i=0;i<data.length;i+=4) levels.add(data[i]);
      return levels.size>6;
    })''',timeout=4000)
    for i in range(8):
        phase = ui('#phase-strip button').nth(i)
        phase.click()
        expect(phase).to_have_attribute('aria-pressed','true')
        expect(ui('#phname')).to_have_text(phase.locator('b').inner_text())
        if i == 0:
            expect(ui('#age')).to_have_text('0,0 nap')
        if i == 4:
            assert ui('#illum').inner_text().startswith(('99,','100,'))
    ui('#reset-date').click()
    expect(ui('#date-input')).to_have_value('2027-01-01')
    ui('#prev-date').click()
    expect(ui('#date-input')).to_have_value('2026-12-31')
    ui('#next-date').click()
    expect(ui('#date-input')).to_have_value('2027-01-01')

    for date, hours in [('2027-03-27',23),('2027-10-30',25)]:
        ui('#date-input').fill(date)
        ui('nav .sky-open').click()
        slider = ui('#sky-map input[type=range]')
        expect(slider).to_have_attribute('max',str(60*hours))
        ui('#sky-map select').select_option('Polaris')
        expect(ui('.sm-alt')).to_contain_text('47,')
        ui('.sm-path').check()
        expect(ui('.sm-later')).to_contain_text('Két óra múlva')
        expect(ui('.sm-later')).to_contain_text('47,')
        ui('.sm-lines').uncheck()
        before = ui('.sm-time').inner_text()
        slider.press('ArrowRight')
        assert ui('.sm-time').inner_text() != before
        ui('.sm-play').click()
        expect(ui('.sm-play')).to_have_attribute('aria-label','Szünet')
        ui('.sm-play').click()
        page.keyboard.press('Escape')
        expect(ui('#sky-map')).to_have_count(0)
    ui('#explain').click()
    ui('.ml-point').nth(6).click()
    ui('.ml-check').click()
    expect(ui('.ml-answer')).to_contain_text('fogy')
    ui('.ml-point').nth(2).click()
    ui('.ml-check').click()
    expect(ui('.ml-answer')).to_contain_text('Eltaláltad')
    page.keyboard.press('Escape')
    expect(ui('#explain')).to_be_focused()
    ui('#guide-open').click()
    ui('#guide input').fill('szurkulet')
    expect(ui('#definitions details:visible')).to_have_count(3)
    ui('#definitions summary:visible').first.click()
    expect(ui('#definitions details[open] p')).to_be_visible()
    page.keyboard.press('Escape')
    ui('#ev-next').click()
    expect(ui('#ev-prev')).to_be_enabled()
    ui('#ev-prev').click()
    ui('#loc-edit').click()
    expect(ui('#loc-modal')).to_be_visible()
    page.keyboard.press('Escape')
    expect(ui('#loc-edit')).to_be_focused()
    ui('#date-input').fill('2027-09-01')
    for lang in ['de','en','hu']:
        ui('#lang-sel').select_option(lang)
        expect(ui('html')).to_have_attribute('lang',lang)
        expect(ui('#aurora-summary')).to_contain_text('24')
        expect(ui('#iss-summary')).to_contain_text('24')
        expect(ui('#card-iss .live-place')).to_have_text('Budapest')
        expect(ui('#date-input')).to_have_value('2027-09-01')
        for w in [1536,1024,820,768,600,390,320]:
            page.set_viewport_size({'width':w,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang,w)
            assert ui('#phase-strip button').count()==8
        for trigger, dialog in [('#explain','#moon-lesson'),('.outline.sky-open','#sky-map'),('#guide-open','#guide')]:
            ui(trigger).click()
            expect(ui(dialog)).to_be_visible()
            assert ui(dialog).evaluate('el => el.scrollWidth <= el.clientWidth+1'),(lang,dialog)
            page.keyboard.press('Escape')
            expect(ui(dialog)).not_to_be_visible()
    # Both views must use the chosen observing site, not the browser, and
    # refer to the same local calendar day and minute.
    page.evaluate("""localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({
        lat:35.6762,lon:139.6503,name:'Tokyo',country_code:'JP'}))""")
    page.reload()
    expect(ui('#place')).to_have_text('Tokyo')
    expect(ui('#plan-zone')).to_have_text('Asia/Tokyo')
    # The February eclipse and the December solstice cross date/time zone
    # boundaries. The event description must not repeat a fixed Budapest time.
    # NASA's 23:14:06 TD less 76 s is 08:12:50 in Tokyo on the 21st.
    # Only the very start is above the local horizon, before moonset.
    eclipse=ui('#ev .e').filter(has_text='Holdfogyatkozás')
    expect(eclipse.locator('.d')).to_contain_text('február 21. · 08:12')
    expect(eclipse.locator('p')).to_contain_text('Félárnyékos')
    expect(eclipse.locator('p')).to_contain_text('06:11')
    expect(eclipse).not_to_contain_text('00:12')
    for _ in range(10):
        ui('#ev-next').click()
    solstice=ui('#ev .e').filter(has_text='Decemberi napforduló')
    expect(solstice).to_contain_text('11:42')
    expect(solstice).to_contain_text('déli féltekén')
    ui('nav .sky-open').click()
    expect(ui('#sky-map time')).to_contain_text('2027. jan. 1.')
    expect(ui('#planets-note')).to_contain_text(ui('.sm-time').inner_text()[:5])
    page.keyboard.press('Escape')
    assert not errors, errors
    print('PASS: 8 phases, dates, map, DST, lesson, glossary, location, calendar, 3 languages, 7 widths')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:
            exercise(browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles'))
        finally:
            browser.close()
