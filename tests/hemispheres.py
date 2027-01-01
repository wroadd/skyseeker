"""Location comparison, target handoff and keyboard tests. Start the server as for explorer.py."""
import os
import re
from playwright.sync_api import expect, sync_playwright

URL = os.getenv('SKY_URL', 'http://127.0.0.1:4173/')
MOMENT = '2027-01-01T18:35:38.100Z'


def exercise(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(URL)
               else route.fulfill(status=503, headers={'Access-Control-Allow-Origin': '*'}))
    page.add_init_script("""localStorage.setItem('holdnaptar.lang.v1','hu');
      localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({
        lat:47.4979,lon:19.0402,name:'Budapest',country_code:'HU'}));""")
    page.clock.set_fixed_time('2027-01-01T09:30:00Z')
    page.goto(URL)
    ui = page.locator

    def close(dialog):
        page.keyboard.press('Escape')
        expect(ui(dialog)).to_have_count(0)

    def fits(selector):
        assert ui(selector).evaluate("el=>el.scrollWidth <= el.clientWidth+1"), selector

    # A target from the plan takes precedence over the chart's evening default.
    for target in ['Vega', 'Sirius', 'Moon', 'Jupiter']:
        page.evaluate('([date,id])=>openSkyMap(new Date(date),id)', [MOMENT,target])
        expect(ui('#sky-map time')).to_have_attribute('datetime',MOMENT)
        expect(ui('#sky-map select')).to_have_value(target)
        if target != 'Jupiter':
            close('#sky-map')
    expect(ui('.sm-other')).to_be_visible()
    ui('.sm-other').press('Enter')
    expect(ui('#sky-map select')).to_be_focused()
    assert not ui('.sm-alt').inner_text().startswith('-')
    ui('.sm-path').press('Space')
    expect(ui('#sm-describe')).to_contain_text('Két óra múlva')
    ui('.sm-compare').press('Enter')
    expect(ui('#hemispheres time')).to_have_attribute('datetime',MOMENT)
    expect(ui('.he-result')).to_be_hidden()
    # At this instant the Moon is below the horizon at both sites.
    ui('.he-alt').press('Enter')
    expect(ui('.he-alt')).to_be_hidden()
    assert ui('#hemispheres time').get_attribute('datetime') != MOMENT
    ui('.he-options button').first.press('Enter')
    expect(ui('.he-feedback')).to_have_attribute('data-correct','true')
    assert len(set(ui('.he-views section p:first-of-type').all_text_contents())) == 1
    assert all('-' not in row for row in ui('.he-views section p:last-of-type').all_text_contents())

    ui('.he-more').press('Enter')
    ui('.he-options button').first.press('Enter')
    expect(ui('.he-feedback')).to_have_attribute('data-correct','false')
    ui('.he-options button').last.press('Enter')
    expect(ui('.he-feedback')).to_have_attribute('data-correct','true')
    descriptions = ui('.he-views p:first-of-type').all_text_contents()
    heights = [float(re.search(r'(-?\d+,\d+)°',text)[1].replace(',','.')) for text in descriptions]
    assert abs(heights[0]) < 2 and 68 < heights[1] < 72, heights

    ui('.he-more').press('Enter')
    if ui('.he-alt').is_visible():
        ui('.he-alt').press('Enter')
    ui('.he-options button').first.press('Enter')
    positions = ui('.he-views p').filter(has_text=re.compile('^Acrux')).all_text_contents()
    start, end = [float(re.search(r'(-?\d+,\d+)°',s)[1].replace(',','.')) for s in positions]
    answer = 2 if round(abs(end-start),1) <= 1 else 0 if end > start else 1
    ui('.he-options button').nth(answer).press('Enter')
    expect(ui('.he-feedback')).to_have_attribute('data-correct','true')
    ui('.he-next').press('Enter')
    expect(ui('.he-result')).to_be_hidden()
    close('#hemispheres')
    expect(ui('.sm-compare')).to_be_focused()
    close('#sky-map')
    expect(ui('#place')).to_have_text('Budapest')

    # A 640 CSS-pixel viewport at device scale 2 models a 1280px display at 200%.
    for lang in ['hu','en','de']:
        ui('#lang-sel').select_option(lang)
        expect(ui('html')).to_have_attribute('lang',lang)
        ui('#explain').press('Enter')
        ui('.ml-description summary').press('Enter')
        ui('.ml-point').nth(2).press('Enter')
        expect(ui('#ml-view-description')).to_contain_text('50%')
        ui('.ml-compare').press('Enter')
        for width in [320,640]:
            page.set_viewport_size({'width':width,'height':510})
            for index in range(3):
                ui('.he-tabs button').nth(index).click()
                ui('.he-options button').last.click()
                fits('#hemispheres')
            fits('#moon-lesson')
        close('#hemispheres')
        expect(ui('.ml-compare')).to_be_focused()
        close('#moon-lesson')
        ui('.outline.sky-open').click()
        for width in [320,640]:
            page.set_viewport_size({'width':width,'height':510})
            fits('#sky-map')
        close('#sky-map')
    assert not errors, errors
    print('PASS: exact chart targets, below-horizon alternatives, three exercises, keyboard, 3 languages, narrow screens')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:
            exercise(browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', device_scale_factor=2))
        finally:
            browser.close()
