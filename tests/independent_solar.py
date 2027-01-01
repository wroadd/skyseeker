"""Solar wind failover in Playwright. Run python3 -B tests/independent_solar.py.

SKY_URL selects the site. All external requests are intercepted. Each tuple
describes the expected requests in order, independently for speed and Bz.
"""
import json
import os
import re
from datetime import timedelta
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

from freshness import HEADERS, INSTANT, aurora, weather
from station import NOW, SITES, TLE, URL

SITE = urlsplit(URL)
NOAA = 'services.swpc.noaa.gov'
ISWA = 'iswa.ccmc.gsfc.nasa.gov'
IALIRT = 'ialirt.imap-mission.com'
SOURCES = ('NOAA', 'NASA IMAP · ISWA', 'NASA IMAP · I-ALiRT')
SUMMARY = {'/products/summary/solar-wind-speed.json': 'speed',
           '/products/summary/solar-wind-mag-field.json': 'field'}
# Values and measurement times differ by instrument and provider so swapped
# provenance, query times used as timestamps, and stale values are detectable.
CHANNELS = {
    'speed': ('swapi', 'sw_proton_speed', 'km/s', (413, 568, 623)),
    'field': ('mag', 'bz_gsm', 'nT', (1.6, -4.2, -7.3)),
}


def sample(channel, provider, mode):
    minutes = (5 if channel == 'speed' else 8) - provider
    at = INSTANT - timedelta(minutes=90 if mode == 'stale' else minutes)
    value = {'zero': 0, 'missing': None}.get(mode, CHANNELS[channel][3][provider])
    return at, value


def response(channel, provider, mode):
    instrument, parameter, unit, _ = CHANNELS[channel]
    at, value = sample(channel, provider, mode)
    stamp = at.strftime('%Y-%m-%dT%H:%M:%S')
    if provider == 0:
        key = 'proton_speed' if channel == 'speed' else 'bz_gsm'
        return [{'time_tag': stamp + 'Z', key: value}]
    if provider == 1:
        return {'HAPI': '2.0', 'status': {'code': 1200},
                'parameters': [dict(name='Time', units='UTC'), dict(name=parameter, units=unit)],
                'data': [[stamp + 'Z', value]]}
    row = dict(instrument=instrument, time_utc=stamp)
    if channel == 'speed':
        if value is not None:
            row['swapi_pseudo_proton_speed'] = value
    else:
        # A partial vector has no Bz. GSE is a different coordinate system.
        row['mag_B_GSM'] = [1.2, 2.3] if value is None else [1.2, 2.3, value]
        row['mag_B_GSE'] = [1.2, 2.3, 9.9]
    return {'meta': dict(type='science', instrument=instrument, count=1), 'data': [row]}


def check_query(channel, provider, url):
    instrument, parameter, _, _ = CHANNELS[channel]
    assert url.scheme == 'https', url
    if provider == 0:
        assert url.hostname == NOAA and SUMMARY[url.path] == channel, url
        return
    query = parse_qs(url.query)
    if provider == 1:
        assert (url.hostname, url.path) == (ISWA, '/hapi/data'), url
        assert query['id'] == ['imap_' + instrument] and query['format'] == ['json'], url
        assert query['parameters'] == [parameter], url
        keys, suffix = ('time.min', 'time.max'), 'Z'
    else:
        assert (url.hostname, url.path) == (IALIRT, '/space-weather'), url
        assert query['instrument'] == [instrument], url
        keys, suffix = ('time_utc_start', 'time_utc_end'), ''
    for key, at in zip(keys, (INSTANT - timedelta(minutes=30), INSTANT)):
        assert query[key] == [at.strftime('%Y-%m-%dT%H:%M:%S') + suffix], url


def check_reading(page, channel, modes, lang):
    index = 6 if channel == 'speed' else 7
    cell = page.locator('#aurora-kv .v').nth(index)
    link = page.locator(f'#aurora-note a[data-solar="{channel}"]')
    if modes[-1] not in ('fresh', 'zero'):
        expect(cell).to_have_text('—')
        expect(link).to_have_count(0)
        return
    provider = len(modes) - 1
    at, value = sample(channel, provider, modes[-1])
    number = str(value).replace('.', ',') if lang == 'hu' else str(value)
    expect(cell).to_contain_text(number + ' ' + CHANNELS[channel][2])
    # Budapest is UTC+1 on 1 January. Browser time is deliberately UTC-8.
    expect(cell).to_contain_text((at + timedelta(hours=1)).strftime('%H:%M'))
    if channel == 'field':
        north, south = ('északi', 'déli') if lang == 'hu' else ('northward', 'southward')
        if value == 0:
            expect(cell).not_to_contain_text(re.compile(north + '|' + south))
        else:
            expect(cell).to_contain_text(north if value > 0 else south)
    expect(link).to_be_visible()
    expect(link).to_contain_text(SOURCES[provider])
    domain = r'([\w-]+\.)*noaa\.gov' if provider == 0 else r'science\.nasa\.gov'
    expect(link).to_have_attribute('href', re.compile(r'^https://' + domain + '/'))


def scenario(browser, speed, field, switch=False):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', service_workers='block')
    cases = {'speed': speed, 'field': field}
    calls = {key: [] for key in cases}
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    lat, lon, country = SITES['Budapest']
    place = dict(name='Budapest', lat=lat, lon=lon, elev=120, country_code=country)
    page.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1','hu');
        localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({json.dumps(place)}));""")
    page.clock.set_fixed_time(NOW)

    def intercept(route):
        url = urlsplit(route.request.url)
        if (url.scheme, url.netloc) == (SITE.scheme, SITE.netloc):
            return route.continue_()
        if url.hostname == NOAA and url.path not in SUMMARY:
            return route.fulfill(headers=HEADERS, json=aurora('fresh', url.path))
        if url.hostname == 'api.open-meteo.com':
            return route.fulfill(headers=HEADERS, json=weather('fresh'))
        if url.hostname == 'live.ariss.org':
            return route.fulfill(headers=HEADERS, content_type='text/plain', body=TLE)
        if url.hostname in (NOAA, ISWA, IALIRT):
            provider = (NOAA, ISWA, IALIRT).index(url.hostname)
            channel = SUMMARY.get(url.path) or ('speed' if 'swapi' in url.query else 'field')
            calls[channel].append(url)
            modes = cases[channel]
            if provider < len(modes) and modes[provider] != 'offline':
                return route.fulfill(headers=HEADERS, json=response(channel, provider, modes[provider]))
        return route.fulfill(headers=HEADERS, status=503)

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        for lang in (('hu', 'en') if switch else ('hu',)):
            if lang == 'en':
                page.locator('#lang-sel').select_option(lang)
            expect(page.locator('html')).to_have_attribute('lang', lang)
            # Missing optional measurements must never invalidate a good Kp forecast.
            expect(page.locator('#aurora-health')).to_have_attribute('data-state', 'fresh')
            expect(page.locator('#aurora-kv .v').nth(1)).to_contain_text(re.compile(r'Kp 2[,.]33'))
            for channel, modes in cases.items():
                check_reading(page, channel, modes, lang)
                assert len(calls[channel]) == len(modes), (channel, modes, calls[channel])
                for provider, url in enumerate(calls[channel]):
                    check_query(channel, provider, url)
        assert not errors, errors
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            scenario(browser, ('fresh',), ('fresh',))
            scenario(browser, ('stale', 'fresh'), ('zero',))
            scenario(browser, ('fresh',), ('missing', 'zero'))
            scenario(browser, ('offline', 'fresh'), ('offline', 'fresh'))
            scenario(browser, ('offline', 'fresh'), ('offline', 'missing', 'fresh'))
            scenario(browser, ('offline', 'missing', 'fresh'), ('offline', 'stale', 'fresh'), switch=True)
            scenario(browser, ('offline', 'offline', 'missing'), ('offline', 'offline', 'zero'))
            scenario(browser, ('missing', 'stale', 'stale'), ('stale', 'missing', 'missing'))
        finally:
            browser.close()
    print('PASS: independent solar wind and GSM Bz fallback, origin, local time, missing and zero readings')
