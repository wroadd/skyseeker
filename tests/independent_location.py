"""Playwright location picker tests. Run python3 -B tests/independent_location.py.

SKY_URL selects the site. Its real town catalogue is served locally, all
third-party requests are intercepted. Each case starts with a saved location.
"""
import base64
import os
import re
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

from freshness import HEADERS, NOW, URL

SITE = urlsplit(URL)
TILES = {'tile.openstreetmap.org': 'osm', 'gibs.earthdata.nasa.gov': 'nasa'}
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
SZEGED = [dict(name='Szeged', display_name='Szeged, Magyarország', lat='46.253', lon='20.141',
               address=dict(city='Szeged', country_code='hu'))]
GODOLLO = dict(results=[dict(name='Gödöllő', latitude=47.59657, longitude=19.35515,
                             country_code='HU', feature_code='PPLA2', elevation=210, timezone='Europe/Budapest')])


def save(page, lat, lon, *, elevation=None, place=None):
    page.locator('#loc-save').click()
    expect(page.locator('#loc-modal')).to_be_hidden()
    saved = page.evaluate("JSON.parse(localStorage.getItem('holdnaptar.loc.v1'))")
    assert abs(saved['lat'] - lat) < 1e-6 and abs(saved['lon'] - lon) < 1e-6, saved
    if elevation is not None:
        assert saved['elev'] == elevation, saved
    if place:
        expect(page.locator('#place')).to_contain_text(place)
        assert place in saved['name'] and saved['country_code'] == 'HU', saved


def late_search(page, pending):
    # Move the pin by typing a different location before the search returns.
    ui = page.locator
    ui('.loc-manual summary').click()
    ui('#coord-lat').fill('48.1032')
    ui('#coord-lon').fill('20.7784')
    ui('#coord-lon').press('Tab')
    route, = pending
    if not route.request.failure:  # Cancellation is also a valid way to ignore an old result.
        route.fulfill(headers=HEADERS, json=SZEGED)
        response = route.request.response()
        if response:
            response.body()
    page.evaluate('() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
    expect(ui('#loc-pick-name')).not_to_contain_text('Szeged')
    save(page, 48.1032, 20.7784)


def scenario(browser, case):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', service_workers='block')
    tiles, requests, local, pending, errors = [], [], [], [], []
    provider = case if case in ('nasa', 'local') else 'osm'
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""if (!localStorage.getItem('holdnaptar.loc.v1'))
        localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({
            name:'Budapest',lat:47.4979,lon:19.0402,country_code:'HU',elev:104}));
        localStorage.setItem('holdnaptar.lang.v1','hu');
        Object.defineProperty(navigator,'geolocation',{value:{
            getCurrentPosition:ok=>ok({coords:{latitude:47.497123,longitude:19.040456,altitude:0}})
        }});""")
    page.clock.set_fixed_time(NOW)

    def intercept(route):
        url = urlsplit(route.request.url)
        host, path = url.hostname, url.path
        if (url.scheme, url.netloc) == (SITE.scheme, SITE.netloc):
            if case == 'local' and path.endswith('/vendor/tz-lookup.js'):
                return route.fulfill(status=503)
            if path.endswith('/vendor/places.json'):
                local.append(path)
                if case == 'local' and len(local) == 1:
                    pending.append(route)
                    return
            return route.continue_()
        if host in TILES:
            tiles.append(TILES[host])
            if TILES[host] == provider:
                return route.fulfill(headers=HEADERS, content_type='image/png', body=PNG)
        elif host == 'nominatim.openstreetmap.org':
            requests.append(url)
            if path == '/search':
                if case == 'late':
                    pending.append(route)
                    return
                if case == 'osm':
                    return route.fulfill(headers=HEADERS, json=SZEGED)
        elif host == 'geocoding-api.open-meteo.com':
            requests.append(url)
            if case == 'nasa' and path == '/v1/search':
                return route.fulfill(headers=HEADERS, json=GODOLLO)
        elif host == 'api.open-meteo.com' and path == '/v1/elevation':
            requests.append(url)
            if case == 'osm':
                return route.fulfill(headers=HEADERS, json={'elevation': [113]})
        return route.fulfill(headers=HEADERS, status=503)

    page.route('**/*', intercept)
    ui = page.locator
    try:
        page.goto(URL)
        expect(ui('#place')).to_have_text('Budapest')
        assert not tiles and not requests, (tiles, requests)
        ui('#loc-edit').click()
        expect(ui('#loc-map')).to_have_attribute('data-provider', provider)
        expect(ui('#loc-q')).to_be_visible()
        if case == 'local':
            # Opening the picker before the fallback zone arrives must not
            # leave a stale UTC preview for a previously saved location.
            first, = pending
            first.continue_()
            expect(ui('#plan-zone')).to_have_text('Europe/Budapest')
            expect(ui('#zone-control output')).to_contain_text('Europe/Budapest')
            assert len(local) == 1
        if provider != 'osm':
            expect(ui('#loc-map-note')).to_contain_text(re.compile(r'\S'))
        if case == 'gps':
            ui('#loc-geo').click()
        else:
            query = 'Szeged' if case in ('osm', 'late') else 'Godollo'
            ui('#loc-q').fill(query)
            assert not requests, requests
            with page.expect_request('https://nominatim.openstreetmap.org/search?*', timeout=5000) as submitted:
                ui('#loc-q').press('Enter')
            assert parse_qs(urlsplit(submitted.value.url).query)['q'] == [query], requests
        if case == 'late':
            late_search(page, pending)
        else:
            name, source, lat, lon, elevation = {
                'osm': ('Szeged', 'Nominatim', 46.253, 20.141, 113),
                'nasa': ('Gödöllő', 'Open-Meteo', 47.59657, 19.35515, 210),
                'local': ('Gödöllő', 'GeoNames', 47.5966, 19.3552, 210),
                'gps': ('Budapest', 'GeoNames', 47.497123, 19.040456, 104),
            }[case]
            expect(ui('#loc-pick-name')).to_contain_text(name)
            expect(ui('#loc-origin a').filter(has_text=source).first).to_be_visible()
            expect(ui('#loc-elev')).to_contain_text(re.compile(rf'\b{elevation}\s*m\b'))
            save(page, lat, lon, elevation=elevation, place=name)
            paths = [u.path for u in requests if u.path != '/v1/elevation']
            if case == 'gps':
                assert paths == ['/reverse'] and local, (requests, local)
                assert page.evaluate('LOC.deviceAltitude') == 0
                page.reload()
                expect(ui('#place')).to_contain_text('Budapest')
                assert page.evaluate('LOC.elev') == 104
                ui('#loc-edit').click()
                expect(ui('#loc-device b')).to_contain_text('0 m')
                expect(ui('#loc-elev')).to_contain_text('104 m')
            else:
                assert paths == (['/search'] if case == 'osm' else ['/search', '/v1/search']), requests
                if case == 'local':
                    assert local, 'No bundled town catalogue was requested'
                    # The time zone still follows the chosen point when the
                    # local boundary library is missing. No search on typing.
                    ui('#loc-edit').click()
                    expect(ui('#loc-map')).to_have_attribute('data-provider', 'local')
                    ui('#loc-q').fill('Tokyo, JP')
                    ui('#loc-q').press('Enter')
                    expect(ui('#loc-pick-name')).to_have_text('Tokyo')
                    expect(ui('#zone-control output')).to_contain_text('Asia/Tokyo')
                    expect(ui('#zone-control a')).to_contain_text('GeoNames')
                    expect(ui('#loc-map .leaflet-control-attribution')).to_contain_text('Natural Earth')
                    expect(ui('#loc-map canvas')).to_be_visible()
                    ui('#loc-save').click()
                    expect(ui('#plan-zone')).to_have_text('Asia/Tokyo')
                    page.reload()
                    expect(ui('#plan-zone')).to_have_text('Asia/Tokyo')
        assert list(dict.fromkeys(tiles)) == (['osm'] if provider == 'osm' else ['osm', 'nasa']), tiles
        assert not errors, errors
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            for case in ('osm', 'nasa', 'local', 'gps', 'late'):
                scenario(browser, case)
        finally:
            browser.close()
    print('PASS: location search, lazy map fallback, local town names, GPS elevation and late replies')
