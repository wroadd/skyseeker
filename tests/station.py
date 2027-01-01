"""ISS regressions. Run with the same local server and Playwright setup as explorer.py."""
import json
import os
import re
from contextlib import contextmanager
from datetime import datetime
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

URL = os.getenv('SKY_URL', 'http://127.0.0.1:4173/')
NOW = '2027-01-01T09:30:00Z'
TLE = """ISS (ZARYA)
1 25544U 98067A   26365.95635041  .00007205  00000+0  13367-3 0  9991
2 25544  51.6329  41.1918 0006380 189.2133 170.8740 15.50086949602413
"""
SITES = {
    'Tokyo': (35.6762, 139.6503, 'JP'),
    'New York': (40.7128, -74.006, 'US'),
    'Budapest': (47.4979, 19.0402, 'HU'),
}


@contextmanager
def visit(browser, site, *, now=NOW, orbit=True, weather=True):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    lat, lon, country = SITES[site]
    location = dict(name=site, lat=lat, lon=lon, elev=120, country_code=country)
    page.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1', 'hu');
        localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({json.dumps(location)}));""")
    page.clock.set_fixed_time(now)

    def intercept(route):
        host = urlsplit(route.request.url).hostname
        headers = {'Access-Control-Allow-Origin': '*'}
        if route.request.url.startswith(URL):
            route.continue_()
        elif host == 'celestrak.org' and orbit:
            route.fulfill(headers=headers, content_type='text/plain', body=TLE)
        elif host == 'api.open-meteo.com' and weather:
            # Distinct coverage for each Tokyo pass, including the adjoining hour.
            midnight = int(datetime.fromisoformat('2027-01-01T00:00:00+00:00').timestamp())
            times = [midnight + hour * 3600 for hour in range(72)]
            cover = [33] * len(times)
            cover[19:23] = [14, 14, 87, 87]
            route.fulfill(headers=headers, json={'hourly': {'time': times, 'cloud_cover': cover}})
        else:
            # Also block the alternate TLE service, so an outage never hits the network.
            route.fulfill(status=503, headers=headers)

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        expect(page.locator('#place')).to_have_text(site)
        expect(page.locator('#iss-summary')).to_contain_text('24')
        yield page
        assert not errors, errors
    finally:
        page.close()


def exercise(browser):
    # The browser, observer and display time zones differ. Each observing site uses its own clock.
    with visit(browser, 'Tokyo') as page:
        ui = page.locator
        passes = ui('#iss-passes > li')
        expect(passes).to_have_count(2)
        expect(ui('#iss-summary')).to_contain_text('2 áthaladás')
        expect(passes.nth(0)).to_contain_text(re.compile(r'04:38.*04:40', re.S))
        expect(passes.nth(1)).to_contain_text(re.compile(r'06:11.*06:15', re.S))
        expect(ui('#iss-sources a[href^="https://celestrak.org/"]')).to_be_visible()
        expect(ui('#iss-sources a[href^="https://open-meteo.com/"]')).to_be_visible()
        details = ui('details#iss-details')
        expect(details).to_be_visible()
        expect(ui('#iss-table-wrap')).not_to_be_visible()
        details.locator('summary').click()
        rows = details.locator('#iss-tbody > tr')
        expect(rows.first).to_be_visible()
        assert rows.count() > 2, 'The details must include passes beyond the first 24 hours.'
        expect(details.locator('#iss-tbody > tr.within-day')).to_have_count(2)
        expect(rows.first).to_contain_text('04:38')
        expect(rows.last).to_contain_text('január 10.')
        details.locator('summary').click()

        # The forecast follows the clock even when the Moon explorer changes date.
        ui('#date-input').fill('2027-09-01')
        for lang, direction, unit in [('hu', 'nyugat', 'ór'), ('en', 'west', 'hour'), ('de', 'Westen', 'Stund'),
                                      ('ja','西','時間'), ('ko','서쪽','시간'), ('id','barat','jam'), ('tr','batı','saat')]:
            ui('#lang-sel').select_option(lang)
            expect(ui('#iss-summary')).to_contain_text(re.compile('24.*'+unit, re.I))
            expect(passes).to_have_count(2)
            expect(passes.nth(1)).to_contain_text(re.compile(direction, re.I))
            for i, cloud in enumerate((14, 87)):
                pattern=rf'%{cloud}' if lang=='tr' else rf'{cloud}\s*%'
                expect(passes.nth(i).locator('.iss-cloud')).to_contain_text(re.compile(pattern))
            page.set_viewport_size({'width': 320, 'height': 800})
            assert ui('#card-iss').evaluate('el => el.scrollWidth <= el.clientWidth + 1'), lang
            details.locator('summary').click()
            expect(rows.first).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), lang
            details.locator('summary').click()

    # A pass already in progress must survive both the time cutoff and a weather outage.
    with visit(browser, 'New York', now='2027-01-01T10:21:00Z', weather=False) as page:
        current = page.locator('#iss-passes > li')
        expect(current).to_have_count(1)
        expect(current).to_contain_text('Most halad át')
        expect(current).to_contain_text('05:23')
        expect(current).to_contain_text(re.compile('délkelet', re.I))
        expect(current.locator('.iss-cloud')).to_contain_text(re.compile(r'nincs|nem|ismeretlen', re.I))
        # The live timer must drop the completed segment without a reload.
        page.clock.set_fixed_time('2027-01-01T10:24:00Z')
        expect(current).to_have_count(0)
        expect(page.locator('#iss-summary')).to_contain_text('nem láthatod')

    with visit(browser, 'Budapest') as page:
        expect(page.locator('#iss-passes > li')).to_have_count(0)
        expect(page.locator('#iss-details')).to_be_visible()
        no_pass = page.locator('#iss-summary').inner_text()
        assert re.search(r'nem|nincs', no_pass, re.I), no_pass

    for stale_or_missing in [{'now': '2027-02-01T09:30:00Z'}, {'orbit': False}]:
        with visit(browser, 'Budapest', **stale_or_missing) as page:
            expect(page.locator('#iss-passes > li')).to_have_count(0)
            expect(page.locator('#iss-details')).to_be_hidden()
            summary = page.locator('#iss-summary').inner_text()
            assert summary != no_pass and re.search(r'adat|becs|számít', summary, re.I), summary
    print('PASS: ISS passes, 24-hour outlook, 10-day details, clouds, stale/missing data, 7 languages, mobile')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            exercise(browser)
        finally:
            browser.close()
