"""Playwright forecast failover. Run python3 -B tests/forecast_fallback.py.

SKY_URL selects the site under test. All external feeds are synthetic.
"""
import json
import os
import re
from datetime import datetime, timedelta
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

from freshness import HEADERS, INSTANT, aurora
from station import NOW, SITES, TLE, URL

SITE = urlsplit(URL)
HOUR = INSTANT.replace(minute=0)
LAT, LON, COUNTRY = SITES['Tokyo']
WEATHER = [
    ('api.open-meteo.com', '/v1/forecast'),
    ('api.brightsky.dev', '/weather'),
    ('api.open-meteo.com', '/v1/ecmwf'),
]
KP = [
    ('services.swpc.noaa.gov', '/products/noaa-planetary-k-index-forecast.json'),
    ('api.weather.gov', '/products/types/DAY/locations/TDF/latest'),
    ('mesonet.agron.iastate.edu', '/cgi-bin/afos/retrieve.py'),
]
# The 04:38 and 06:11 JST passes have maxima in separate UTC hours.
# Distinct values also catch stale rows from a rejected provider.
COVERS = [(23, 14, 87), (43, 21, 78), (82, 37, 91)]


def cover(provider, time):
    plan, first, second = COVERS[provider]
    return {19: first, 21: second}.get(time.hour, plan)


def meteo(provider, gap=False):
    times = [HOUR + timedelta(hours=i) for i in range(73)]
    if gap:
        times.remove(HOUR + timedelta(hours=2))
    return {'hourly_units': {'time': 'unixtime', 'cloud_cover': '%'},
            'hourly': {'time': [int(t.timestamp()) for t in times],
                       'cloud_cover': [cover(provider, t) for t in times]}}


def bright_sky(distant):
    times = [HOUR + timedelta(hours=i) for i in range(73)]
    source = dict(id=765, observation_type='forecast', station_name='Tokyo',
                  distance=85000 if distant else 2500, lat=LAT, lon=LON,
                  first_record=(HOUR - timedelta(hours=2)).isoformat(),
                  last_record=(HOUR + timedelta(hours=200)).isoformat())
    return {'sources': [source], 'weather': [
        dict(timestamp=t.isoformat(), source_id=765, cloud_cover=cover(1, t)) for t in times]}


def bulletin(iowa=False, expired=False):
    # G-scale annotations are not additional columns. The G5 in the third
    # column is outside the rolling 24-hour window and must not affect the peak.
    issued = '2026 Dec 28' if expired else '2027 Jan 01'
    peak = '6.00 (G2)' if iowa else '5.00 (G1)'
    return f"""FXXX10 KWNP 010030
DAYTDF

:Product: 3-Day Forecast
:Issued: {issued} 0030 UTC
# Prepared by the U.S. Dept. of Commerce, NOAA, Space Weather Prediction Center
#
A. NOAA Geomagnetic Activity Observation and Forecast

NOAA Kp index breakdown Jan 01-Jan 03 2027

             Jan 01       Jan 02       Jan 03
00-03UT       2.67         2.00         9.00 (G5)
03-06UT       2.00         2.00         2.00
06-09UT       2.33         2.33         2.00
09-12UT       2.67         3.00         2.00
12-15UT       {peak}    3.33         2.00
15-18UT       4.00         3.00         2.00
18-21UT       3.33         3.00         2.00
21-00UT       3.00         2.67         2.00

Rationale: A synthetic forecast for testing.
""".replace('\n', '\r\n')


def check_success(page, provider):
    ui = page.locator
    for feed in ('weather', 'aurora', 'station'):
        expect(ui(f'#{feed}-health')).to_have_attribute('data-state', 'fresh')
    if provider:
        name, domain, mirror = (('Bright Sky', 'brightsky.dev', 'NWS') if provider == 1
                                else ('ECMWF', 'open-meteo.com', 'Iowa'))
        expect(ui('#weather-health')).to_contain_text(name)
        expect(ui('#aurora-health')).to_contain_text(mirror)
        for root in ('#night-sources', '#iss-sources', '#plan-reason'):
            link = ui(root + ' a').filter(has_text=name)
            expect(link).to_have_count(1)
            host = urlsplit(link.get_attribute('href')).hostname
            assert host == domain or host.endswith('.' + domain), (root, host)
    peak = ('2[,.]33', '5', '6')[provider]
    expect(ui('#aurora-kv .v').nth(1)).to_contain_text(re.compile(r'Kp\s*' + peak + r'\b'))
    plan, first, second = COVERS[provider]
    expect(ui('#plan-forecast')).to_contain_text(re.compile(rf'\b{plan}\s*%'))
    passes = ui('#iss-passes .iss-cloud')
    expect(passes).to_have_count(2)
    for i, value in enumerate((first, second)):
        expect(passes.nth(i)).to_contain_text(re.compile(rf'\b{value}\s*%'))


def scenario(browser, primary, provider):
    """provider 0/1/2 is the accepted source in each chain, None simulates an outage."""
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', service_workers='block')
    errors, clouds, forecasts = [], [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    place = dict(name='Tokyo', lat=LAT, lon=LON, elev=120, country_code=COUNTRY)
    page.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1','hu');
        localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({json.dumps(place)}));""")
    page.clock.set_fixed_time(NOW)

    def intercept(route):
        url = urlsplit(route.request.url)
        if (url.scheme, url.netloc) == (SITE.scheme, SITE.netloc):
            return route.continue_()
        endpoint = (url.hostname, url.path)
        if endpoint == ('live.ariss.org', '/iss.txt'):
            return route.fulfill(headers=HEADERS, content_type='text/plain', body=TLE)
        if endpoint in WEATHER:
            clouds.append(url)
        elif endpoint in KP:
            forecasts.append(url)
        elif url.hostname == 'services.swpc.noaa.gov':
            return route.fulfill(headers=HEADERS, json=aurora('fresh', url.path))
        else:
            return route.fulfill(headers=HEADERS, status=503)
        if provider is None or (endpoint in (WEATHER[0], KP[0]) and primary == 'offline'):
            return route.fulfill(headers=HEADERS, status=503)
        if endpoint in (WEATHER[0], KP[0]) and primary == 'broken':
            return route.fulfill(headers=HEADERS, content_type='application/json', body='{"broken":')
        if endpoint == KP[2]:
            return route.fulfill(headers=HEADERS, content_type='text/plain', body=bulletin(iowa=True))
        if endpoint == KP[1]:
            body = dict(productCode='DAY', issuingOffice='KWNP', wmoCollectiveId='FXXX10',
                        issuanceTime='2026-12-28T00:30:00Z' if provider == 2 else '2027-01-01T00:30:00Z',
                        productText=bulletin(expired=provider == 2))
        elif endpoint == KP[0]:
            body = aurora('fresh', url.path)
            if primary == 'gap':
                del body[4]
        elif endpoint == WEATHER[1]:
            body = bright_sky(distant=provider == 2)
        else:
            body = meteo(WEATHER.index(endpoint), primary == 'gap' and endpoint == WEATHER[0])
        return route.fulfill(headers=HEADERS, json=body)

    def check_calls(count):
        for calls, order in ((clouds, WEATHER), (forecasts, KP)):
            actual = [(u.hostname, u.path) for u in calls]
            assert actual == order[:count], (primary, actual, order[:count])
        for request in clouds:
            query = parse_qs(request.query)
            lat, lon = ('lat', 'lon') if request.hostname == WEATHER[1][0] else ('latitude', 'longitude')
            assert abs(float(query[lat][0]) - LAT) < .001 and abs(float(query[lon][0]) - LON) < .001, query
        if count > 1:
            query = parse_qs(clouds[1].query)
            assert query['max_dist'] == ['50000'], query
            for key, hours in [('date', 0), ('last_date', 72)]:
                dt = datetime.fromisoformat(query[key][0].replace('Z', '+00:00'))
                assert dt == HOUR + timedelta(hours=hours), query

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        expect(page.locator('#place')).to_have_text('Tokyo')
        if provider is None:
            for feed in ('weather', 'aurora'):
                health = page.locator(f'#{feed}-health')
                expect(health).to_have_attribute('data-state', 'missing')
                expect(health.locator('time')).to_have_count(0)
            expect(page.locator('#plan')).to_have_attribute('data-outlook', 'unknown')
            expect(page.locator('#plan-forecast')).not_to_contain_text('%')
            expect(page.locator('#aurora-summary')).to_contain_text('nincs elég friss adat')
            expect(page.locator('#iss-passes .iss-cloud')).to_have_count(2)
            expect(page.locator('#iss-passes')).not_to_contain_text('%')
            check_calls(3)
            clouds.clear()
            forecasts.clear()
            primary, provider = 'ok', 0
            page.clock.set_fixed_time(INSTANT + timedelta(minutes=11))
            page.locator('#lang-sel').select_option('en')
            expect(page.locator('html')).to_have_attribute('lang', 'en')
        check_success(page, provider)
        if provider == 1 and primary == 'offline':
            # A different calendar night has valid data from the same feed.
            page.locator('#date-input').fill('2027-01-02')
            expect(page.locator('#night-note')).to_contain_text('Az éjszakai átlagot')
            expect(page.locator('#night-kv .v').last).to_contain_text('%')
            page.locator('#date-input').fill('2027-01-10')
            expect(page.locator('#night-note')).to_contain_text('nincs felhőzet-előrejelzés')
            expect(page.locator('#night-kv .v').last).not_to_contain_text('%')
            expect(page.locator('#weather-health')).to_contain_text('Bright Sky')
        check_calls(provider + 1)
        assert not errors, errors
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            scenario(browser, 'ok', 0)
            for failure in ('broken', 'gap', 'offline'):
                scenario(browser, failure, 1)
            scenario(browser, 'offline', 2)
            scenario(browser, 'offline', None)
        finally:
            browser.close()
    print('PASS: forecast order, invalid responses, provenance, Tokyo plan and passes, outage and recovery')
