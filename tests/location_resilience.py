"""Location UI when names collide, data is missing or browser storage fails."""
import os
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright
from independent_location import URL, SITE, PNG, NOW, HEADERS


def exercise(browser, case, lang='hu', width=1200):
    page = browser.new_page(locale='hu-HU', viewport=dict(width=width, height=800), service_workers='block')
    ui = page.locator
    errors, requests, pending = [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.clock.set_fixed_time(NOW)
    page.add_init_script("""localStorage.setItem('holdnaptar.lang.v1','%s');
        if(!localStorage.getItem('holdnaptar.loc.v1'))
          localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({
            name:'Budapest',lat:47.4979,lon:19.0402,country_code:'HU',
            elev:170,elevSource:'device',zone:'Broken/Zone'}));""" % lang)

    def intercept(route):
        url = urlsplit(route.request.url)
        path, host = url.path, url.hostname
        if url.netloc == SITE.netloc:
            if case in ('outage', 'hint') and path.endswith('/vendor/tz-lookup.js'):
                return route.fulfill(status=503)
            if case == 'outage' and path.endswith('/vendor/places.json'):
                return route.fulfill(status=503)
            return route.continue_()
        if host == 'tile.openstreetmap.org':
            return route.fulfill(headers=HEADERS, content_type='image/png', body=PNG)
        if path == '/search':
            q = parse_qs(url.query)['q'][0]
            if q == 'Missing':
                return route.fulfill(headers=HEADERS, json=[])
            if q == 'Delayed':
                pending.append(route)
                return
            if q == 'Springfield':
                return route.fulfill(headers=HEADERS, json=[
                    dict(lat=lat, lon=lon, name=q, address=dict(country_code='us', state=region))
                    for lat, lon, region in [(37.22, -93.30, 'Missouri'), (39.8, -89.64, 'Illinois')]])
        if case == 'terrain':
            if path == '/v1/elevation':
                requests.append(host)
            if host == 'gis.ngdc.noaa.gov':
                requests.append(host)
                assert parse_qs(url.query)['geometry'] == ['20.009,47.872']
                return route.fulfill(headers=HEADERS, json=dict(
                    location=dict(x=20.009, y=47.872, spatialReference=dict(wkid=4326)), value='991.289'))
        return route.fulfill(headers=HEADERS, status=503)

    def search(query):
        ui('#loc-q').fill(query)
        ui('#loc-q').press('Enter')

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        expect(ui('html')).to_have_attribute('lang', lang)
        expect(ui('#place')).to_have_text('Budapest')
        assert page.evaluate('LOC.elev===null && LOC.deviceAltitude===170')
        ui('#loc-edit').click()
        expect(ui('#loc-device')).to_be_visible()
        expect(ui('#loc-height-note')).to_be_visible()
        if case == 'list':
            search('Ujtelep, HU')
            rows = ui('#loc-results button')
            expect(rows).to_have_count(61)
            expect(rows.first).to_be_focused()
            expect(ui('#loc-choice-credit')).to_contain_text('GeoNames')
            expect(ui('#loc-save')).to_be_disabled()
            expect(ui('#loc-pick-name')).to_have_text('Budapest')
            assert ui('#loc-results').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
            assert ui('.loc-body').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
            expect(rows.filter(has_text='Békés').first).to_be_visible()
            page.keyboard.press('Escape')
            expect(ui('#loc-q')).to_be_focused()
            expect(ui('#loc-choice')).to_be_hidden()
            search('Springfield, US')
            expect(rows).to_have_count(2)
            expect(rows.nth(1)).to_contain_text('Illinois')
            rows.first.press('Tab')
            expect(rows.nth(1)).to_be_focused()
            rows.nth(1).press('Enter')
            expect(ui('#loc-choice')).to_be_hidden()
            expect(ui('#loc-pick-name')).to_have_text('Springfield')
            expect(ui('#coord-lat')).to_have_value('39.8')
            ui('#loc-save').click()
            expect(ui('#plan-zone')).to_have_text('America/Chicago')
            assert page.evaluate("LOC.lon===-89.64 && LOC.elev===184 && LOC.elevSource==='local'")
        elif case == 'outage':
            expect(ui('#zone-help')).to_contain_text('világidőben')
            expect(ui('#loc-notice')).to_contain_text('világidőben')
            search('No service')
            expect(ui('#loc-status')).to_contain_text('nem érhető el')
            search('Missing')
            expect(ui('#loc-status')).to_have_text('Nincs találat.')
            with page.expect_request('**/search?*'):
                search('Delayed')
            ui('#loc-q').fill('Different')
            pending.pop().fulfill(headers=HEADERS, json=[dict(name='Delayed', lat=12, lon=23)])
            expect(ui('#loc-save')).to_be_enabled()
            expect(ui('#loc-pick-name')).to_have_text('Budapest')
            # UTC can also be the visitor's intentional choice.
            ui('#zone-select').select_option('UTC')
            expect(ui('#zone-help')).not_to_contain_text('világidőben')
            ui('#loc-save').click()
            expect(ui('#loc-notice')).to_be_empty()
            page.reload()
            expect(ui('#plan-zone')).to_have_text('UTC')
            expect(ui('#loc-notice')).to_be_empty()
        elif case == 'terrain':
            ui('.loc-manual summary').click()
            ui('#coord-lat').fill('47.87223')
            ui('#coord-lon').fill('20.00885')
            ui('#coord-lon').press('Tab')
            expect(ui('#loc-origin')).to_contain_text('NOAA')
            expect(ui('#loc-elev')).to_contain_text('991 m')
            expect(ui('#loc-device')).to_be_hidden()
            assert requests == ['api.open-meteo.com', 'gis.ngdc.noaa.gov']
            ui('#loc-save').click()
            page.reload()
            assert page.evaluate('LOC.elev===991.289 && LOC.elevSource==="ncei"')
        elif case == 'hint':
            expect(ui('#zone-control output')).to_contain_text('Europe/Budapest')
            expect(ui('#loc-notice')).to_be_empty()
        elif case == 'storage':
            page.evaluate("""() => {Storage.prototype.setItem=()=>{throw new Error('disabled')};}""")
            ui('#zone-select').select_option('Asia/Tokyo')
            ui('#loc-save').click()
            expect(ui('#plan-zone')).to_have_text('Asia/Tokyo')
            expect(ui('#loc-notice')).to_contain_text('nem tudta menteni')
            expect(ui('#locline')).not_to_contain_text('mentett hely')
            page.reload()
            expect(ui('#plan-zone')).to_have_text('Europe/Budapest')
            expect(ui('#loc-notice')).to_be_empty()
        assert not errors, errors
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            for case in ('list', 'outage', 'terrain', 'hint', 'storage'):
                exercise(browser, case)
            exercise(browser, 'list', lang='ar', width=320)
        finally:
            browser.close()
    print('PASS: ambiguous place choices, keyboard, Arabic, search outage, UTC, terrain fallback and storage')
