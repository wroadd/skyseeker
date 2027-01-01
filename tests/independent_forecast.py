"""Run python3 -B tests/independent_forecast.py with SKY_URL pointing at the site.

The browser is in California. Only the application itself is served over the
network. Forecasts and orbital elements all refer to 2027-01-01 09:30 UTC.
"""
import json
import os
import re
from datetime import timedelta
from email.utils import format_datetime
from urllib.parse import parse_qs, unquote, urlsplit

from playwright.sync_api import expect, sync_playwright

from forecast_fallback import HEADERS, HOUR, INSTANT, KP, SITE, WEATHER, bulletin
from freshness import aurora
from station import NOW, SITES, TLE, URL

BGS = ('geomag.bgs.ac.uk', '/data_service/space_weather/current/3hrap_gesc.json')
BRITISH = 'British Geological Survey'
OVATION = ('services.swpc.noaa.gov', '/json/ovation_aurora_latest.json')
WTTR = ('wttr.in', '/35.6762,139.6503')
MET = ('api.met.no', '/weatherapi/locationforecast/2.0/compact')
POINT = ('api.weather.gov', '/points/40.7128,-74.0060')
GRID = ('api.weather.gov', '/gridpoints/OKX/33,42')


def british(mode):
    fields = []
    for i in range(-1, 25):
        if mode == 'gap' and i == 3:
            continue
        at = HOUR + timedelta(hours=3*i)
        # The last 30 minutes are in bin 8. Both larger peaks lie outside
        # the rolling day. ap and the current estimate are not measured Kp.
        kp, ap = {-1: (9, 400), 0: (2.3, 9), 8: (4.7, 39), 9: (8, 207)}.get(i, (1.7, 6))
        fields.append(dict(year=at.year, doy=at.timetuple().tm_yday, int=at.hour//3 + 1,
                           af='E' if i <= 0 else 'F', kp=kp, ap=ap))
    return dict(type='FieldCollection', fields=fields)


def ovation(case):
    # Tokyo rounds to longitude 140, latitude 36. Use different local scores
    # to distinguish the complete map, a genuine zero, and an expired reading.
    if case == 'full':
        grid = [[lon, lat, 37 if (lon, lat) == (140, 36) else 68 if 62 <= abs(lat) <= 73 else 0]
                for lon in range(360) for lat in range(-90, 91)]
        assert len(grid) == 65160
    else:
        grid = [[140, 36, 97 if case == 'stale' else 0]]
    age = 45 if case == 'stale' else 5
    return {'Observation Time': (INSTANT - timedelta(minutes=age)).strftime('%Y-%m-%dT%H:%M:%SZ'),
            'Forecast Time': '2027-01-01T10:13:00Z', 'coordinates': grid}


def norwegian():
    def stamp(i):
        return (HOUR + timedelta(hours=i)).strftime('%Y-%m-%dT%H:%M:%SZ')
    times = [dict(time=stamp(i), data=dict(instant=dict(details=dict(cloud_area_fraction=35.8))))
             for i in range(60)]
    meta = dict(updated_at=stamp(-1), units=dict(cloud_area_fraction='%'))
    return dict(geometry=dict(type='Point', coordinates=[139.65, 35.68, 0]),
                properties=dict(meta=meta, timeseries=times))


def tokyo():
    area = dict(latitude='35.676', longitude='139.65',
                weatherUrl=[{'value': 'https://www.worldweatheronline.com/v2/weather.aspx?q=35.676,139.65'}])
    # 04:38 and 06:11 JST on January 2 are still January 1 in UTC.
    cover = {(2, 3): '14', (2, 6): '87'}
    days = [dict(date=f'2027-01-{day:02d}', hourly=[
        dict(time=str(hour*100), cloudcover=cover.get((day, hour), '18'))
        for hour in range(0, 24, 3)]) for day in (1, 2, 3)]
    return dict(nearest_area=[area], weather=days)


def new_york(endpoint):
    grid_url = 'https://' + GRID[0] + GRID[1]
    ids = dict(gridId='OKX', gridX=33, gridY=42)
    if endpoint == POINT:
        return dict(type='Feature', geometry=dict(type='Point', coordinates=[-74.006, 40.7128]),
                    properties=dict(**ids, forecastGridData=grid_url))
    ring = [[-74.001, 40.702], [-73.997, 40.724], [-74.025, 40.727], [-74.03, 40.705], [-74.001, 40.702]]
    values = [dict(validTime='2027-01-01T00:00:00+00:00/PT12H', value=32),
              dict(validTime='2027-01-01T07:00:00-05:00/P2DT12H', value=42)]
    props = {**ids, '@id': grid_url, 'updateTime': '2027-01-01T06:28:07+00:00',
             'validTimes': '2027-01-01T00:00:00+00:00/P3D',
             'skyCover': dict(uom='wmoUnit:percent', values=values)}
    return dict(type='Feature', id=grid_url, properties=props, geometry=dict(type='Polygon', coordinates=[ring]))


def check_weather(page, name, domain, plan):
    ui = page.locator
    expect(ui('#weather-health')).to_have_attribute('data-state', 'fresh')
    expect(ui('#weather-health')).to_contain_text(name)
    for root in ('#night-sources', '#iss-sources', '#plan-reason'):
        link = ui(root + ' a').filter(has_text=name)
        expect(link).to_have_count(1)
        href = urlsplit(link.get_attribute('href'))
        assert (href.scheme, href.hostname) == ('https', domain), (root, href)
    expect(ui('#plan-forecast')).to_contain_text(re.compile(rf'\b{plan}\s*%'))


def check_drawing(page, source):
    details = page.locator('details#aurora-map')
    expect(details).to_be_visible()
    expect(details).to_have_attribute('data-source', source)
    summary = details.locator('summary')
    expect(summary).to_contain_text('19:13' if source == 'OVATION' else '19:00')
    summary.click()
    canvas = details.locator('canvas')
    expect(canvas).to_be_visible()
    expect(canvas).to_have_attribute('aria-label', re.compile(source))
    expect(details.locator('figcaption')).to_be_visible()
    expect(details.locator('figcaption')).to_contain_text(source)
    # Coastlines and a pin alone must not pass as an auroral band.
    page.wait_for_function("""() => {
        const c = document.querySelector('#aurora-map canvas');
        const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let lit = 0;
        for (let i=0; i<pixels.length; i+=4*31) {
            const green = pixels[i+1];
            if (green > 160 && green > pixels[i] && green > pixels[i+2]+20) lit++;
            if (lit > 30) return true;
        }
        return false;
    }""", timeout=5000)
    summary.click()
    expect(details.locator('canvas')).to_be_hidden()


def check_british_map(page, lang):
    ui = page.locator
    value = 'Az övezeten kívül' if lang == 'hu' else 'Outside the zone'
    expect(ui('#aurora-kv .v').nth(4)).to_have_text(value + ' · 19:00')
    term = ui('#aurora-kv > div').nth(4).locator('button[data-term="starkov"]')
    # Scrolling dismisses open glossary popovers. Finish positioning first.
    term.scroll_into_view_if_needed()
    term.click()
    expect(ui('#gbub')).to_be_visible()
    expect(ui('#gbub-t')).to_contain_text('Starkov')
    expect(ui('#gbub a')).to_have_attribute('href', 'https://hdl.handle.net/11250/5122843')
    page.keyboard.press('Escape')
    link = ui('#aurora-note a[href^="https://hdl.handle.net/"]').filter(has_text='Starkov')
    expect(link).to_contain_text(BRITISH)
    expect(link).to_have_attribute('href', 'https://hdl.handle.net/11250/5122843')
    check_drawing(page, 'Starkov')


def check_map_case(page, case, forecasts):
    ui = page.locator
    values = ui('#aurora-kv .v')
    if case in ('point-only', 'offline'):
        expect(values.nth(1)).to_have_text('—')
        expect(ui('#aurora-summary')).to_contain_text('nincs elég friss adat')
        assert forecasts == [KP[0], BGS, KP[1], KP[2]], forecasts
    else:
        # A separate BGS request for the map must not replace the good
        # SWPC forecast, its daily maximum, or the attribution for that data.
        expect(ui('#aurora-health')).to_contain_text('NOAA')
        expect(ui('#aurora-health')).not_to_contain_text(BRITISH)
        expect(values.nth(1)).to_have_text('Kp 2,33')
        assert forecasts == ([KP[0]] if case == 'full' else [KP[0], BGS]), forecasts
    if case in ('missing', 'stale'):
        expect(ui('#aurora-note a').filter(has_text=BRITISH)).to_have_count(1)
        check_british_map(page, 'hu')
    elif case in ('full', 'point-only'):
        score = 37 if case == 'full' else 0
        expect(values.nth(4)).to_have_text(f'{score} / 100 · 19:13')
        expect(ui('#aurora-kv button[data-term="ovation"]')).to_be_visible()
        expect(ui('#aurora-note')).not_to_contain_text('Starkov')
        if case == 'full':
            check_drawing(page, 'OVATION')
        else:
            expect(ui('#aurora-map')).to_be_hidden()
    else:
        expect(values.nth(4)).to_have_text('—')
        expect(ui('#aurora-map')).to_be_hidden()
        expect(ui('#aurora-note')).not_to_contain_text(BRITISH)


def check_tokyo(page, lang):
    ui = page.locator
    expect(ui('html')).to_have_attribute('lang', lang)
    check_weather(page, 'wttr.in', 'wttr.in', 18)
    expect(ui('#station-health')).to_have_attribute('data-state', 'fresh')
    passes = ui('#iss-passes .iss-cloud')
    expect(passes).to_have_count(2)
    for i, cover in enumerate((14, 87)):
        expect(passes.nth(i)).to_contain_text(re.compile(rf'\b{cover}\s*%'))
        expect(passes.nth(i)).to_contain_text(('03:00–06:00', '06:00–09:00')[i])
    expect(ui('#night-kv .v').last).to_contain_text(re.compile(r'14–18\s*%'))
    day = 'jan. 2.' if lang == 'hu' else '2 Jan'
    expect(ui('#night-kv .v').first).to_contain_text(day)
    expect(ui('#plan-time')).to_contain_text(day)
    expect(ui('#sun-summary')).to_contain_text(ui('#sun-kv .v').nth(1).inner_text())

    expect(ui('#aurora-health')).to_contain_text(BRITISH)
    expect(ui('#aurora-health time').last).to_have_attribute('datetime', '2027-01-01T10:25:00.000Z')
    expect(ui('#aurora-note a').filter(has_text=BRITISH)).to_have_count(2)
    expect(ui('#aurora-note a[href^="https://swe.bgs.ac.uk/"]')).to_contain_text(BRITISH)
    expect(ui('#aurora-note')).to_contain_text('napszél' if lang == 'hu' else 'solar wind')
    values = ui('#aurora-kv .v')
    expect(values.first).to_have_text('—')
    expect(values.nth(1)).to_have_text('Kp 4,7' if lang == 'hu' else 'Kp 4.7')
    check_british_map(page, lang)
    expect(ui('#kpbar')).to_be_hidden()
    expect(ui('#plan-aurora')).to_have_text(ui('#aurora-summary').inner_text())


def scenario(browser, city, mode='fresh', *, map_case=None):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', service_workers='block')
    errors, clouds, forecasts, queries, maps = [], [], [], [], []
    daily_missing = map_case in ('point-only', 'offline')
    page.on('pageerror', lambda error: errors.append(str(error)))
    lat, lon, country = SITES[city]
    place = dict(name=city, lat=lat, lon=lon, elev=120, country_code=country)
    page.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1','hu');
        localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({json.dumps(place)}));""")
    page.clock.set_fixed_time(NOW)

    def intercept(route):
        url = urlsplit(route.request.url)
        if (url.scheme, url.netloc) == (SITE.scheme, SITE.netloc):
            return route.continue_()
        endpoint = (url.hostname, unquote(url.path))
        if endpoint == ('live.ariss.org', '/iss.txt'):
            return route.fulfill(headers=HEADERS, content_type='text/plain', body=TLE)
        if endpoint in KP or endpoint == BGS:
            forecasts.append(endpoint)
        elif endpoint in WEATHER or url.hostname in (MET[0], 'wttr.in', 'api.weather.gov'):
            clouds.append(endpoint)
        if endpoint == OVATION:
            maps.append(endpoint)
            if map_case in ('full', 'stale', 'point-only'):
                return route.fulfill(headers=HEADERS, json=ovation(map_case))
        if endpoint == KP[0] and map_case and not daily_missing:
            return route.fulfill(headers=HEADERS, json=aurora('fresh', url.path))
        if endpoint == BGS:
            if daily_missing or map_case == 'no-map':
                return route.fulfill(headers=HEADERS, status=503)
            stamp = INSTANT - timedelta(minutes=125 if mode == 'expired' else 5)
            headers = {**HEADERS, 'Last-Modified': format_datetime(stamp, usegmt=True)}
            return route.fulfill(headers=headers, json=british(mode))
        if endpoint == MET and mode == 'norway':
            queries.append(parse_qs(url.query))
            return route.fulfill(headers=HEADERS, json=norwegian())
        if endpoint == KP[1] and mode != 'fresh':
            body = dict(productCode='DAY', issuingOffice='KWNP', wmoCollectiveId='FXXX10',
                        issuanceTime='2027-01-01T00:30:00Z', productText=bulletin())
            return route.fulfill(headers=HEADERS, json=body)
        if endpoint == WTTR and city == 'Tokyo':
            queries.append(parse_qs(url.query))
            return route.fulfill(headers=HEADERS, json=tokyo())
        if city == 'New York' and endpoint in (POINT, GRID):
            return route.fulfill(headers=HEADERS, json=new_york(endpoint))
        return route.fulfill(headers=HEADERS, status=503)

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        ui = page.locator
        expect(ui('#place')).to_have_text(city)
        expect(ui('#aurora-health')).to_have_attribute('data-state', 'missing' if daily_missing else 'fresh')
        if map_case:
            check_map_case(page, map_case, forecasts)
            assert maps == [OVATION], maps
        elif mode == 'norway':
            check_weather(page, 'MET Norway', 'api.met.no', 36)
            page.reload()
            check_weather(page, 'MET Norway', 'api.met.no', 36)
            assert clouds == [WEATHER[0], MET, WEATHER[0]], clouds
            assert queries == [{'lat': ['35.68'], 'lon': ['139.65']}], queries
        elif mode != 'fresh':
            expect(ui('#aurora-health')).to_contain_text('NWS')
            if mode == 'gap':
                # The missing interval is nine hours away. The next 30
                # minutes can still use the intact British estimate.
                check_british_map(page, 'hu')
            else:
                expect(ui('#aurora-note')).not_to_contain_text(BRITISH)
                expect(ui('#aurora-map')).to_be_hidden()
            expect(ui('#aurora-kv .v').nth(1)).to_have_text('Kp 5')
            assert forecasts == [KP[0], BGS, KP[1]], forecasts
        elif city == 'Tokyo':
            check_tokyo(page, 'hu')
            ui('#lang-sel').select_option('en')
            check_tokyo(page, 'en')
            assert forecasts == [KP[0], BGS], forecasts
            assert clouds == [WEATHER[0], MET, WEATHER[1], WTTR], clouds
            assert queries == [{'format': ['j1']}], queries
        else:
            check_weather(page, 'National Weather Service', 'weather-gov.github.io', 42)
            assert clouds == [WEATHER[0], MET, WEATHER[1], POINT, GRID], clouds
        assert not errors, errors
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            for mode in ('fresh', 'gap', 'expired', 'norway'):
                scenario(browser, 'Tokyo', mode)
            scenario(browser, 'New York')
            for case in ('full', 'missing', 'stale', 'no-map', 'point-only', 'offline'):
                scenario(browser, 'Tokyo', map_case=case)
        finally:
            browser.close()
    print('PASS: BGS, OVATION and Starkov maps, Tokyo ISS passes, languages, NWS recovery, US grid and MET Norway reload')
