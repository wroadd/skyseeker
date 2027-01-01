"""One location record, legacy time zones and terrain repair. No live services."""
import json
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from independent_location import GODOLLO, HEADERS, NOW, PNG, SITE, URL

KEY = 'holdnaptar.loc.v1'
ZONE = 'holdnaptar.zone.v1'
OLD = dict(name='Budapest', country_code='HU', lat=47.4979, lon=19.0402, zone='Europe/Budapest')


def scenario(browser, case):
    context = browser.new_context(locale='hu-HU', service_workers='block')
    page = context.new_page()
    ui = page.locator
    errors, requests, pending = [], [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.clock.set_fixed_time(NOW)
    location = OLD.copy()
    if case == 'atomic':
        location.update(elev=0)
    if case == 'device':
        location.update(name='Mátra', lat=47.87223, lon=20.00885, elev=1050, elevSource='device')
    legacy = dict(lat=location['lat'], lon=location['lon'], zone='Asia/Tokyo')
    if case == 'missing':
        legacy['lon'] = 1  # A previous site's override must not migrate here.
    page.add_init_script(f"""if (!sessionStorage.seeded) {{
        localStorage.setItem('{KEY}', JSON.stringify({json.dumps(location)}));
        localStorage.setItem('{ZONE}', JSON.stringify({json.dumps(legacy)}));
        localStorage.setItem('holdnaptar.lang.v1','hu');
        sessionStorage.seeded = 'yes';
    }}""")

    def saved():
        return page.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)

    def track_writes(block):
        page.evaluate("""([main,legacy,block]) => {
            const put=Storage.prototype.setItem;
            window.writes=[];
            Storage.prototype.setItem=function(key,value) {
                if (key===main || key===legacy) writes.push(key);
                if (block && key===main) throw new Error('full');
                return put.call(this,key,value);
            };
        }""", [KEY, ZONE, block])

    def intercept(route):
        url = urlsplit(route.request.url)
        if (url.scheme, url.netloc) == (SITE.scheme, SITE.netloc):
            return route.continue_()
        if url.hostname == 'tile.openstreetmap.org':
            return route.fulfill(headers=HEADERS, content_type='image/png', body=PNG)
        if url.hostname == 'geocoding-api.open-meteo.com':
            return route.fulfill(headers=HEADERS, json=GODOLLO)
        if url.path == '/reverse':
            errors.append('Existing coordinates must not trigger reverse geocoding')
        if url.path == '/v1/elevation':
            requests.append('terrain')
            if case in ('late', 'other_tab', 'draft'):
                pending.append(route)
                return
            if case == 'missing':
                return route.fulfill(headers=HEADERS, json=dict(elevation=[0]))
        if url.hostname == 'gis.ngdc.noaa.gov':
            requests.append('ncei')
            if case == 'device':
                return route.fulfill(headers=HEADERS, json=dict(
                    location=dict(x=20.009, y=47.872, spatialReference=dict(wkid=4326)), value='991.289'))
        return route.fulfill(headers=HEADERS, status=503)

    def choose_new_place():
        ui('#loc-edit').click()
        ui('#loc-q').fill('Gödöllő')
        ui('#loc-q').press('Enter')
        expect(ui('#loc-pick-name')).to_have_text('Gödöllő')
        ui('#zone-select').select_option('UTC')
        ui('#loc-save').click()
        expect(ui('#loc-modal')).to_be_hidden()
        expect(ui('#place')).to_have_text('Gödöllő')
        expect(ui('#plan-zone')).to_have_text('UTC')

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        zone = 'Europe/Budapest' if case == 'missing' else 'Asia/Tokyo'
        expect(ui('#plan-zone')).to_have_text(zone)
        if case == 'atomic':
            # Only writes to the main key fail. A two-key implementation
            # would lose the old zone or persist the new zone on its own.
            track_writes(block=True)
            before = saved()
            choose_new_place()
            assert page.evaluate('writes') == [KEY]
            expect(ui('#loc-notice')).to_contain_text('nem tudta menteni')
            assert saved() == before
            page.reload()
            expect(ui('#place')).to_have_text('Budapest')
            expect(ui('#plan-zone')).to_have_text('Asia/Tokyo')
            assert saved()['elev'] == 0 and not requests
            track_writes(block=False)
            choose_new_place()
            assert page.evaluate('writes') == [KEY]
            assert saved()['manualZone'] == 'UTC'
            # Stale data in the old key must never override an explicit null.
            ui('#loc-edit').click()
            ui('#zone-select').select_option('')
            ui('#loc-save').click()
            expect(ui('#loc-modal')).to_be_hidden()
            assert saved()['manualZone'] is None
            page.evaluate("""key=>localStorage.setItem(key,JSON.stringify({
                lat:LOC.lat,lon:LOC.lon,zone:'Asia/Tokyo'}))""", ZONE)
            page.reload()
            expect(ui('#plan-zone')).to_have_text('Europe/Budapest')
        elif case in ('late', 'other_tab', 'draft'):
            expect(ui('#place')).to_have_text('Budapest')
            if case == 'draft':
                ui('#loc-edit').click()
                ui('#zone-select').select_option('UTC')
                ui('#loc-q').fill('Gödöllő')
                ui('#loc-q').press('Enter')
                expect(ui('#loc-pick-name')).to_have_text('Gödöllő')
            elif case == 'late':
                choose_new_place()
            else:
                # Another tab writes a complete location while this tab
                # is waiting for its old terrain request.
                other = context.new_page()
                other.route('**/*', lambda route: route.fulfill(content_type='text/html', body='<!doctype html>'))
                other.goto(URL)
                replacement = dict(name='Gödöllő', country_code='HU', lat=47.59657,
                                   lon=19.35515, elev=210, zone='Europe/Budapest', manualZone='UTC')
                other.evaluate('([k,v])=>localStorage.setItem(k, JSON.stringify(v))', [KEY, replacement])
                other.close()
            held, = pending
            if not held.request.failure:
                held.fulfill(headers=HEADERS, json=dict(elevation=[135]))
            page.wait_for_function('restoring === null', timeout=8000)
            if case == 'draft':
                expect(ui('#loc-pick-name')).to_have_text('Gödöllő')
                expect(ui('#loc-elev')).to_contain_text('210 m')
                assert saved()['elev'] == 135 and saved()['manualZone'] == 'Asia/Tokyo'
                ui('#zone-select').select_option('UTC')
                ui('#loc-save').click()
                expect(ui('#loc-modal')).to_be_hidden()
            elif case == 'late':
                assert page.evaluate('LOC.elev===210')
            else:
                assert saved() == replacement
            assert saved()['name'] == 'Gödöllő' and saved()['manualZone'] == 'UTC'
            page.reload()
            expect(ui('#plan-zone')).to_have_text('UTC')
            expect(ui('#place')).to_have_text('Gödöllő')
        else:
            height, source = dict(device=(991.289, 'ncei'), missing=(0, 'terrain'), local=(104, 'local'))[case]
            page.wait_for_function('h=>LOC.elev===h', arg=height, timeout=8000)
            record = saved()
            assert record['name'] == location['name'] and record['lat'] == location['lat']
            assert record['elev'] == height and record['elevSource'] == source
            assert record['manualZone'] == (None if case == 'missing' else zone)
            if case == 'device':
                assert record['deviceAltitude'] == 1050
            page.reload()
            expect(ui('#plan-zone')).to_have_text(zone)
            assert page.evaluate('LOC.elev') == height
            assert requests == (['terrain'] if case == 'missing' else ['terrain', 'ncei']), requests
        assert not errors, errors
    finally:
        context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            for case in ('atomic', 'device', 'missing', 'local', 'late', 'other_tab', 'draft'):
                scenario(browser, case)
        finally:
            browser.close()
    print('PASS: atomic location + zone, legacy terrain repair, zero, reload, late responses and concurrent tabs')
