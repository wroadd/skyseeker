"""Integrated observing plan, time zones, preference persistence and map hand-off."""
import json
import os
from playwright.sync_api import expect, sync_playwright
from freshness import HEADERS, NOW, URL, weather

def test(browser, cover, expected, polar=False):
    p=browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', viewport={'width':1280,'height':800})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    coords=(69.65,18.96,'Tromsø','NO') if polar else (47.4979,19.0402,'Budapest','HU')
    place=dict(zip(['lat','lon','name','country_code'],coords))
    p.add_init_script(f"""if(!localStorage.getItem('holdnaptar.loc.v1'))
      localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({json.dumps(place)}));
      localStorage.setItem('holdnaptar.lang.v1','hu')""")
    p.clock.set_fixed_time('2027-06-21T07:30:00Z' if polar else NOW)
    def intercept(route):
        if route.request.url.startswith(URL): return route.continue_()
        if 'api.open-meteo.com' in route.request.url and cover is not None:
            data=weather('fresh')
            data['hourly']['cloud_cover']=[cover]*72
            return route.fulfill(headers=HEADERS,json=data)
        return route.fulfill(status=503,headers=HEADERS)
    p.route('**/*',intercept)
    p.goto(URL)
    ui=p.locator
    expect(ui('#plan')).to_have_attribute('data-outlook',expected)
    expect(ui('#plan-aurora')).to_contain_text('24')
    expect(ui('#plan-iss')).to_contain_text('24')
    if polar:
        expect(ui('#plan-map')).to_be_hidden()
        expect(ui('#plan-direction')).to_contain_text('Nap')
        expect(ui('#plan-next')).to_be_visible()
    else:
        text=ui('#plan-forecast').inner_text()
        assert '0%' not in text if cover is None else str(cover)+'%' in text
        if expected=='clear':
            ui('#plan-target').select_option('3')
            expect(ui('#plan-kind')).to_have_text('Fényes csillag')
            ui('#plan-when').select_option('2')
            time=ui('#plan-time').get_attribute('datetime')
            target=ui('#plan').get_attribute('data-target')
            assert target and time
            hour=int(ui('#plan-time').inner_text()[:2])
            assert hour>=22 or hour<2
            ui('#plan-toggle').press('Enter')
            expect(ui('#plan-reason')).to_be_visible()
            expect(ui('#plan-explain')).to_contain_text('10°')
            ui('#plan-map').press('Enter')
            expect(ui('#sky-map time')).to_have_attribute('datetime',time)
            expect(ui('#sky-map select')).to_have_value(target)
            p.keyboard.press('Escape')
            expect(ui('#plan-map')).to_be_focused()
            p.reload()
            expect(ui('#plan-target')).to_have_value('3')
            expect(ui('#plan-when')).to_have_value('2')
            ui('#night-mode').press('Enter')
            expect(ui('#night-mode')).to_have_attribute('aria-pressed','true')
            ui('#loc-edit').press('Enter')
            expect(ui('#loc-modal')).to_be_visible()
            assert ui('#loc-modal').evaluate('e=>e.getBoundingClientRect().top===0')
            assert ui('#loc-modal').evaluate('e=>getComputedStyle(e).filter!=="none"')
            ui('#zone-select').select_option('Asia/Kathmandu')
            ui('#loc-save').click()
            expect(ui('#plan-zone')).to_have_text('Asia/Kathmandu')
            expect(ui('html')).to_have_attribute('lang','hu')
            ui('#night-mode').press('Enter')
            ui('#date-input').fill('2027-08-03')
            ui('#loc-edit').click()
            ui('.loc-manual summary').click()
            ui('#coord-lat').fill('-33.8688')
            ui('#coord-lon').fill('151.2093')
            ui('#loc-save').click()
            expect(ui('#plan-zone')).to_have_text('Australia/Sydney')
            expect(ui('#date-input')).to_have_value('2027-08-03')
            expect(ui('#plan')).to_have_attribute('data-outlook','unknown')
            expect(ui('#plan-aurora')).to_contain_text('24')
            expect(ui('#plan-iss')).to_contain_text('24')
        elif expected=='mixed':
            # Local time in Budapest is 23:30. Re-selecting today must
            # keep filtering out past slots, even outside live mode.
            p.clock.set_fixed_time('2027-01-01T22:30:00Z')
            ui('#plan-when').select_option('1')
            expect(ui('#plan')).to_have_attribute('data-outlook','past')
            ui('#next-date').click()
            ui('#prev-date').click()
            expect(ui('#plan')).to_have_attribute('data-outlook','past')
            # Two minutes past midnight the late window is still active.
            p.clock.set_fixed_time('2027-01-01T23:02:00Z')
            ui('#plan-when').select_option('2')
            for mode in ('calendar','live'):
                if mode=='live': ui('#reset-date').click()
                expect(ui('#plan')).to_have_attribute('data-outlook','mixed')
                at=ui('#plan-time').get_attribute('datetime')
                assert '2027-01-01T23:02:00Z' < at < '2027-01-02T01:00:00Z', at
                expect(ui('#plan-forecast')).to_contain_text('50%')
                ui('#plan-map').click()
                expect(ui('#sky-map time')).to_have_attribute('datetime',at)
                p.keyboard.press('Escape')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:
            for cover,state in [(0,'clear'),(50,'mixed'),(95,'cloudy'),(None,'unknown')]:
                test(browser,cover,state)
            test(browser,None,'bright',True)
            print('PASS: clear, mixed, cloudy, missing, midnight sun, midnight rollover, past slots, exact chart target, keyboard, night mode, preferences, zone and coordinates')
        finally: browser.close()
