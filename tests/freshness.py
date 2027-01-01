"""Feed-health regressions. Run python3 tests/freshness.py with the local site running."""
import json
import os
import re
from datetime import datetime, timedelta
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from station import NOW, SITES, TLE, URL, visit

FEEDS = ('weather', 'aurora', 'station')
HEADERS = {'Access-Control-Allow-Origin': '*'}
INSTANT = datetime.fromisoformat(NOW.replace('Z', '+00:00'))


def weather(state):
    if state == 'invalid':
        return {'hourly': {'time': [], 'cloud_cover': 'missing'}}
    # forecast_hours requests start in the current UTC hour, including when
    # a local evening extends past midnight in the observing zone.
    start = INSTANT.replace(minute=0) - timedelta(days=4 if state == 'expired' else 0)
    times = [int(start.timestamp()) + 3600 * i for i in range(72)]
    return {'hourly': {'time': times, 'cloud_cover': [34] * len(times)}}


def aurora(state, path):
    # Keep the ancillary data fresh even when the 24-hour forecast is unusable.
    if path.endswith('noaa-planetary-k-index-forecast.json'):
        if state == 'invalid':
            return {'forecast': 'invalid table'}
        base = INSTANT.replace(minute=0) - timedelta(days=3 if state == 'expired' else 0)
        return [
            {'time_tag': (base + timedelta(hours=3*i)).strftime('%Y-%m-%dT%H:%M:%S'),
             'kp': 2.33, 'observed': 'observed' if i < 0 else 'estimated' if i < 5 else 'predicted'}
            for i in range(-1, 10)
        ]
    at = '2027-01-01T09:25:00Z'
    return {
        'noaa-planetary-k-index.json': [{'time_tag':'2027-01-01T06:00:00', 'Kp':2.67}],
        'ovation_aurora_latest.json': {'Observation Time':at, 'Forecast Time':'2027-01-01T10:13:00Z',
                                       'coordinates':[[19, 47, 0]]},
        'solar-wind-speed.json': [{'time_tag':at, 'proton_speed':410}],
        'solar-wind-mag-field.json': [{'time_tag':at, 'bz_gsm':1}],
        'noaa-scales.json': {'0':{'DateStamp':'2027-01-01','TimeStamp':'09:25:00','G':{'Scale':'0'}}}
    }.get(path.rsplit('/',1)[-1], {})


def station(state):
    name, line1, line2 = TLE.strip().splitlines()
    if state == 'invalid':
        # A damaged checksum must not pass even if the numerical fields parse.
        return name, line1, line2[:-1] + str((int(line2[-1]) + 1) % 10)
    if state == 'expired':
        # Move the epoch five days back, retaining a valid TLE checksum.
        body = line1[:-1].replace('26365.', '26360.')
        checksum = (sum(int(c) for c in body if c.isdigit()) + body.count('-')) % 10
        line1 = body + str(checksum)
    return name, line1, line2


def intercept(route, states):
    url = route.request.url
    if url.startswith(URL):
        return route.continue_()
    parsed = urlsplit(url)
    feed = {'api.open-meteo.com':'weather', 'services.swpc.noaa.gov':'aurora',
            'live.ariss.org':'station', 'api.wheretheiss.at':'station',
            'celestrak.org':'station', 'tle.ivanstanojevic.me':'station'}.get(parsed.hostname)
    if not feed or states[feed] == 'missing':
        return route.fulfill(status=503, headers=HEADERS)
    state = states[feed]
    if feed == 'weather':
        return route.fulfill(headers=HEADERS, json=weather(state))
    if feed == 'aurora':
        return route.fulfill(headers=HEADERS, json=aurora(state, parsed.path))
    name, line1, line2 = station(state)
    if parsed.hostname in ('live.ariss.org','celestrak.org'):
        return route.fulfill(headers=HEADERS, content_type='text/plain', body='\n'.join([name, line1, line2]))
    return route.fulfill(headers=HEADERS, json=dict(name=name, line1=line1, line2=line2))


def check_health(page, feed, expected):
    health = page.locator('#' + feed + '-health')
    expect(health).to_have_attribute('data-state', expected)
    expect(health).to_be_visible()
    if expected == 'fresh':
        expect(health).to_contain_text('Lekérve')
        expect(health).to_contain_text('Érvényes eddig')
        # Fixed 09:30 UTC is 10:30 in Budapest, independent of the test browser's zone.
        text = health.inner_text()
        assert '10:30' in text, (feed, text)
        after_valid = text.split('Érvényes eddig', 1)[1]
        assert re.search(r'\b\d{1,2}:\d{2}\b', after_valid), (feed, text)
        if feed == 'station':
            expect(health).to_contain_text('A pályaadat időpontja')
    else:
        message = {'missing':'Nincs friss adat', 'expired':'Lejárt adat', 'invalid':'Hibás vagy hiányos adat'}
        expect(health).to_contain_text(message[expected])
    times = health.locator('time[datetime]').evaluate_all('nodes=>nodes.map(el=>Date.parse(el.dateTime))')
    if expected in ('invalid','missing'):
        assert not times, (feed, expected, times)
        return
    assert times[0] == INSTANT.timestamp() * 1000
    if feed == 'weather':
        # Beyond a day from the first hourly sample a fresh series is required.
        assert times[1:] == [(weather(expected)['hourly']['time'][0] + 86400) * 1000]
    elif feed == 'aurora':
        deadline = INSTANT.replace(minute=0) + timedelta(hours=4, days=-3 if expected == 'expired' else 0)
        assert times[1:] == [deadline.timestamp() * 1000]
    else:
        epoch = datetime.fromisoformat('2026-01-01T00:00:00+00:00') + timedelta(days=float(station(expected)[1][20:32])-1)
        assert abs(epoch.timestamp() * 1000 - times[1]) < 2
        assert times[2] - times[1] == 72 * 3600000


def check_local_tools(page):
    page.locator('nav .sky-open').click()
    chart = page.locator('#sky-map')
    expect(chart).to_be_visible()
    chart.locator('select').select_option('Polaris')
    # Polaris is slightly off the pole, so its altitude also depends on the hour.
    expect(chart.locator('.sm-alt')).to_have_text(re.compile(r'4[6-8],\d°'))
    page.keyboard.press('Escape')
    expect(chart).not_to_be_visible()
    page.locator('#explain').click()
    lesson = page.locator('#moon-lesson')
    expect(lesson).to_be_visible()
    lesson.locator('.ml-point').nth(2).click()
    lesson.locator('.ml-check').click()
    expect(lesson.locator('.ml-answer')).to_contain_text('Eltaláltad')
    page.keyboard.press('Escape')
    expect(lesson).not_to_be_visible()


def exercise(browser, states):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    lat, lon, country = SITES['Budapest']
    loc = dict(name='Budapest', lat=lat, lon=lon, elev=120, country_code=country)
    page.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1','hu');
        localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({json.dumps(loc)}));""")
    page.clock.set_fixed_time(NOW)
    page.route('**/*', lambda route: intercept(route, states))
    try:
        page.goto(URL)
        expect(page.locator('#place')).to_have_text('Budapest')
        for feed, state in states.items():
            check_health(page, feed, state)
        if states['weather'] == 'fresh':
            expect(page.locator('#plan-forecast')).to_contain_text('34%')
        else:
            expect(page.locator('#plan')).to_have_attribute('data-outlook', 'unknown')
            expect(page.locator('#plan-forecast')).not_to_contain_text('%')
        if states['aurora'] != 'fresh':
            expect(page.locator('#aurora-summary')).to_contain_text('nincs elég friss adat')
        if states['station'] != 'fresh':
            expect(page.locator('#iss-details')).to_be_hidden()
            expect(page.locator('#iss-summary')).to_contain_text('Friss pályaadatok nélkül')
        check_local_tools(page)
        assert not errors, (states, errors)
    finally:
        page.close()


def check_weather_update(browser):
    # A weather refresh can fail between two (slower) station updates.
    with visit(browser, 'Tokyo') as page:
        cloud = page.locator('#iss-passes .iss-cloud').first
        expect(cloud).to_contain_text('14 %')
        page.route('https://api.open-meteo.com/**', lambda route: route.fulfill(status=503, headers=HEADERS))
        page.clock.set_fixed_time('2027-01-01T09:41:00Z')
        page.evaluate('renderLocalSky()')
        expect(page.locator('#weather-health')).to_have_attribute('data-state', 'missing')
        expect(page.locator('#station-health')).to_have_attribute('data-state', 'fresh')
        expect(cloud).not_to_contain_text('%')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            for state in ['fresh', 'expired', 'invalid', 'missing']:
                exercise(browser, dict.fromkeys(FEEDS, state))
            # Detect wiring mistakes that would be invisible with identical badge states.
            exercise(browser, dict(zip(FEEDS, ('invalid', 'fresh', 'expired'))))
            check_weather_update(browser)
        finally:
            browser.close()
    print('PASS: 3 live feeds × 4 states, mixed availability, timestamps, sky map and Moon lesson')
