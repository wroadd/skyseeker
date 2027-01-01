"""Run python3 -B tests/independent_geomagnetic.py against SKY_URL.

Budapest, 09:30 UTC. The calendar, station and every external feed are
isolated from the network. The outlook fixture omits past observations so
that a missing measurement cannot be rescued by that secondary NOAA path.
"""
import json
import os
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

from freshness import HEADERS, aurora, weather
from station import NOW, SITES, TLE, URL

SITE = urlsplit(URL)
NOAA = 'services.swpc.noaa.gov'
GIFS = ('gifswebapi.bgs.ac.uk',
        '/bgs/global-geomagnetic-indices/3-hourly-Kp/data-derivation-stages/ESA-best-available/')
BGS = ('geomag.bgs.ac.uk', '/data_service/space_weather/current/3hrap.json')
ISWA = ('iswa.ccmc.gsfc.nasa.gov', '/hapi/data')
KNMI = ('hapi.spaceweather.knmi.nl', '/hapi/data')
BRITISH = 'British Geological Survey'
UPDATED = {**HEADERS, 'Last-Modified': 'Fri, 01 Jan 2027 09:25:00 GMT'}
CLOSED, CURRENT = '2027-01-01T06:00:00Z', '2027-01-01T09:00:00Z'


def gifs(case):
    rows = [{'datetime': CLOSED, '3-hourly-Kp': '2-', 'index-derivation-stage': 'BGS-estimate'},
            {'datetime': CURRENT, '3-hourly-Kp': '5-', 'index-derivation-stage': 'BGS-nowcast'}]
    if case == 'invalid':
        rows[0]['datetime'] = '2026-12-31T06:00:00Z'
        rows[1]['3-hourly-Kp'] = None
    return {'global index': '3-hourly-Kp', 'data derivation stage': 'ESA-best-available', 'data': rows}


def three_hour(case):
    return dict(type='FieldCollection', fields=[
        dict(year=2027, doy=1, int=3, af='A', kp=2.3, ap=9),
        dict(year=2027, doy=1, int=4, af='F' if case == 'closed' else 'A', kp=8, ap=207)])


def potsdam(iswa, valid):
    if iswa:
        names = ('Time', 'Kp_observed', 'StartTime', 'EndTime')
        row = [CURRENT, 4.667 if valid else None, CURRENT, '2027-01-01T12:00:00Z']
    else:
        names = ('time', 'Kp')
        row = ['2027-01-01T09:00:00.000000Z', 4.667 if valid else -9999.0]
    columns = [dict(name=name, units='UTC') for name in names]
    columns[1].update(units='unitless' if iswa else '', fill='null' if iswa else '-9999.0')
    return dict(HAPI='2.0' if iswa else '3.1', status={'code': 1200}, parameters=columns, data=[row])


def check(page, case, lang='hu'):
    ui = page.locator
    expect(ui('html')).to_have_attribute('lang', lang)
    expect(ui('#aurora-health')).to_have_attribute('data-state', 'fresh')
    kp, storm = (ui('#aurora-kv .v').nth(i) for i in (0, 5))
    backup = {'iswa': 'GFZ Potsdam · NASA ISWA', 'knmi': 'GFZ Potsdam · KNMI'}.get(case, BRITISH)

    def source(kind, name):
        link = ui(f'#aurora-note a[data-geomag="{kind}"]')
        if name is None:
            expect(link).to_have_count(0)
        else:
            expect(link).to_be_visible()
            expect(link).to_contain_text(name)

    if case in ('noaa', 'storm-down'):
        source('kp', 'NOAA')
        for text in ('Kp 2,67', '07:00–10:00', 'Lezárt időszak'):
            expect(kp).to_contain_text(text)
    elif case == 'invalid':
        source('kp', None)
        expect(kp).to_have_text('—')
        expect(ui('#kpbar')).to_be_hidden()
    else:
        source('kp', backup)
        if case == 'closed':
            expect(kp).to_contain_text('Kp 2,3')
            expect(kp).to_contain_text('07:00–10:00')
        else:
            value = '8' if case == 'three-hour' else ('4,67' if lang == 'hu' else '4.67')
            expect(kp).to_contain_text('Kp ' + value)
            expect(kp).to_contain_text('Előzetes becslés' if lang == 'hu' else 'Preliminary estimate')
    if case in ('noaa', 'kp-down'):
        source('storm', 'NOAA')
        expect(storm).to_contain_text('Nincs vihar (G0)')
        expect(storm).to_contain_text('10:25')
    elif case in ('closed', 'invalid'):
        # A previous block and a forecast for the current one are both
        # insufficient evidence for the present storm level.
        source('storm', None)
        expect(storm).to_have_text('—')
    else:
        source('storm', backup)
        level = 'Gyenge vihar (G1)' if lang == 'hu' else 'Minor storm (G1)'
        expect(storm).to_contain_text('(G4)' if case == 'three-hour' else level)
        expect(storm).to_contain_text('Becsült fokozat' if lang == 'hu' else 'Estimated level')
        if case == 'storm-down':
            expect(storm).to_contain_text('Kp 4,67')
            expect(storm).to_contain_text('10:00–13:00')


def scenario(browser, case):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', service_workers='block')
    calls, errors = [], []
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
        endpoint = (url.hostname, url.path)
        if url.hostname == NOAA:
            body = aurora('fresh', url.path)
            if url.path.endswith('noaa-planetary-k-index-forecast.json'):
                body = [r for r in body if r['observed'] != 'observed']
            elif url.path.endswith('noaa-planetary-k-index.json') and case not in ('noaa', 'storm-down'):
                body = [dict(time_tag='2026-12-31T06:00:00Z', Kp=9)]
            elif url.path.endswith('noaa-scales.json') and case not in ('noaa', 'kp-down'):
                body['0']['G']['Scale'] = None
            elif url.path.endswith('ovation_aurora_latest.json'):
                # Avoid a separate BGS request for the short-term aurora map.
                body['coordinates'] = [[x, y, 0] for x in range(360) for y in range(-90, 91)]
            return route.fulfill(headers=UPDATED, json=body)
        if url.hostname == 'api.open-meteo.com':
            return route.fulfill(headers=HEADERS, json=weather('fresh'))
        if url.hostname == 'live.ariss.org':
            return route.fulfill(headers=HEADERS, content_type='text/plain', body=TLE)
        if url.hostname in (GIFS[0], BGS[0], ISWA[0], KNMI[0]):
            calls.append(url)
        if endpoint == GIFS and case not in ('three-hour', 'closed', 'iswa', 'knmi'):
            return route.fulfill(headers=HEADERS, json=gifs(case))
        if endpoint == BGS:
            headers = dict(UPDATED)
            if case in ('invalid', 'iswa', 'knmi'):
                headers['Last-Modified'] = 'Thu, 31 Dec 2026 09:25:00 GMT'
            return route.fulfill(headers=headers, json=three_hour(case))
        if endpoint in (ISWA, KNMI):
            valid = (case, endpoint) in (('iswa', ISWA), ('knmi', KNMI))
            return route.fulfill(headers=HEADERS, json=potsdam(endpoint == ISWA, valid))
        return route.fulfill(headers=HEADERS, status=503)

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        check(page, case)
        if case == 'gifs':
            page.locator('#lang-sel').select_option('en')
            check(page, case, 'en')
        order = [(url.hostname, url.path) for url in calls]
        count = {'noaa': 0, 'three-hour': 2, 'iswa': 3, 'knmi': 4, 'closed': 4, 'invalid': 4}.get(case, 1)
        assert order == [GIFS, BGS, ISWA, KNMI][:count], (case, order)
        if calls:
            assert parse_qs(calls[0].query) == {'starttime': [CLOSED], 'endtime': [NOW]}, calls
        for request, dataset in zip(calls[2:], ('GFZ_Indices_P3H', 'kp_index')):
            query = parse_qs(request.query)
            assert query['id'] == [dataset] and query['format'] == ['json'], query
            assert query['time.min'] == [CLOSED] and query['time.max'] == [NOW], query
        if case == 'knmi':
            calls.clear()
            case = 'noaa'
            page.reload()
            check(page, case)
            assert not calls, calls
            expect(page.locator('#aurora-note')).not_to_contain_text('GFZ')
        assert not errors, errors
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            for case in ('noaa', 'kp-down', 'storm-down', 'gifs', 'three-hour', 'iswa', 'knmi', 'closed', 'invalid'):
                scenario(browser, case)
        finally:
            browser.close()
    print('PASS: Kp and storm readings, NOAA, BGS, GFZ, local time, language and missing data')
