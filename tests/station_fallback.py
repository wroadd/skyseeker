"""Playwright ISS source selection. Run python3 -B tests/station_fallback.py.

SKY_URL selects the site under test. Only its own resources reach the network.
"""
import json
import os
from datetime import datetime, timedelta
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from station import NOW, SITES, TLE, URL


FEEDS = (
    ('ARISS', 'live.ariss.org', '/iss.txt'),
    ('Where the ISS at?', 'api.wheretheiss.at', '/v1/satellites/25544/tles'),
    ('CelesTrak', 'celestrak.org', '/NORAD/elements/gp.php'),
    ('tle.ivanstanojevic.me', 'tle.ivanstanojevic.me', '/api/tle/25544'),
)
HEADERS = {'Access-Control-Allow-Origin': '*'}
SITE = urlsplit(URL)
INSTANT = datetime.fromisoformat(NOW.replace('Z', '+00:00'))


def checksum(line):
    """Keep modified records valid except in the deliberate checksum test."""
    body = line[:68]
    assert len(body) == 68
    return body + str((sum(int(c) for c in body if c.isdigit()) + body.count('-')) % 10)


def record(state):
    name, first, second = TLE.strip().splitlines()
    if state == 'other':
        name = 'OTHER SATELLITE'
        first = checksum(first.replace('25544', '25545'))
        second = checksum(second.replace('25544', '25545'))
    elif state == 'checksum':
        second = second[:-1] + str((int(second[-1]) + 1) % 10)
    elif state in ('expired', 'future'):
        # Five days earlier or more than six hours ahead of the fixed clock.
        first = checksum(first.replace('26365.', '26360.' if state == 'expired' else '27001.'))
    else:
        assert state == 'good'
    return name, first, second


def respond(route, host, state):
    if state == 'network':
        return route.abort('connectionfailed')
    if isinstance(state, int):
        return route.fulfill(status=state, headers=HEADERS)
    if state=='broken':
        return route.fulfill(body='{"incomplete":',content_type='application/json',headers=HEADERS)
    if state == 'middle':
        other = '\r\n'.join(record('other'))
        body = '\r\n'.join([other, TLE.strip().replace('\n', '\r\n'), other, ''])
        return route.fulfill(headers=HEADERS, content_type='text/plain', body=body)
    name, first, second = record(state)
    if host in ('live.ariss.org', 'celestrak.org'):
        return route.fulfill(headers=HEADERS, content_type='text/plain', body='\n'.join([name, first, second]))
    data = dict(name=name, line1=first, line2=second)
    if host == 'api.wheretheiss.at':
        data['id'] = first[2:7]
    else:
        data['satelliteId'] = int(first[2:7])
    return route.fulfill(headers=HEADERS, json=data)


def check_success(page, provider):
    name, host, _ = provider
    ui = page.locator
    expect(ui('#station-health')).to_have_attribute('data-state', 'fresh')
    expect(ui('#station-health')).to_contain_text(name)
    expect(ui('#iss-note')).to_contain_text(name)
    links = ui('#iss-sources a').evaluate_all('links => links.map(a => a.hostname)')
    assert host in links, (host, links)
    expect(ui('#iss-details')).to_be_visible()
    expect(ui('#iss-passes > li')).to_have_count(2)
    expect(ui('#iss-passes > li').first).to_contain_text('04:38')


def scenario(browser, *states, failure=None, reload=False):
    page = browser.new_page(locale='hu-HU', timezone_id='America/Los_Angeles', service_workers='block')
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    lat, lon, country = SITES['Tokyo']
    location = dict(name='Tokyo', lat=lat, lon=lon, elev=120, country_code=country)
    page.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1', 'hu');
        localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({json.dumps(location)}));""")
    page.clock.set_fixed_time(NOW)
    responses = {feed[1]: state for feed, state in zip(FEEDS, states)}

    def intercept(route):
        url = urlsplit(route.request.url)
        if (url.scheme, url.netloc) == (SITE.scheme, SITE.netloc):
            return route.continue_()
        if url.hostname in {feed[1] for feed in FEEDS}:
            requests.append((url.hostname, url.path))
            return respond(route, url.hostname, responses.get(url.hostname, 503))
        return route.fulfill(status=503, headers=HEADERS)

    page.route('**/*', intercept)
    try:
        page.goto(URL)
        expect(page.locator('#place')).to_have_text('Tokyo')
        expect(page.locator('#iss-summary')).to_contain_text('24')
        expected = [(host, path) for _, host, path in FEEDS[:len(states)]]
        assert requests == expected, (states, requests, expected)
        if failure:
            expect(page.locator('#station-health')).to_have_attribute('data-state', failure)
            expect(page.locator('#iss-summary')).to_contain_text('Friss pályaadatok nélkül')
            expect(page.locator('#iss-details')).to_be_hidden()
            expect(page.locator('#iss-passes > li')).to_have_count(0)
        else:
            provider = FEEDS[len(states)-1]
            check_success(page, provider)
            if reload:
                # Clear tab storage, deny all providers, and keep only the persistent cache.
                stamps = page.locator('#station-health time')
                before = stamps.evaluate_all('nodes => nodes.map(n => n.dateTime)')
                assert len(before) == 3
                page.evaluate('sessionStorage.clear()')
                requests.clear()
                responses.clear()
                page.clock.set_fixed_time(INSTANT + timedelta(minutes=119))
                page.reload()
                check_success(page, provider)
                assert not requests, ('Unexpected orbit request on reload', requests)
                assert stamps.evaluate_all('nodes => nodes.map(n => n.dateTime)') == before
                # After two hours try all providers again. An outage must keep
                # the original check time, source and expiry, with a warning.
                page.clock.set_fixed_time(INSTANT + timedelta(hours=2,minutes=1))
                page.evaluate('renderISS()')
                assert requests==[(host,path) for _,host,path in FEEDS],requests
                check_success(page,provider)
                expect(ui_health:=page.locator('#station-health')).to_contain_text('mentett')
                assert stamps.evaluate_all('nodes => nodes.map(n => n.dateTime)') == before
                requests.clear()
                page.locator('#lang-sel').select_option('en')
                expect(ui_health).to_contain_text('last saved orbit')
                assert not requests
                page.locator('#lang-sel').select_option('hu')
                # The next attempt can recover without a reload. CelesTrak
                # must still observe its two-hour interval after the 503.
                responses[FEEDS[-1][1]]='good'
                page.clock.set_fixed_time(INSTANT + timedelta(hours=2,minutes=12))
                page.evaluate('renderISS()')
                assert requests==[(host,path) for _,host,path in FEEDS if host!='celestrak.org'], requests
                check_success(page,FEEDS[-1])
                expect(ui_health).not_to_contain_text('mentett')
                # Finally expire the saved orbit, even if it is the only one.
                responses.clear()
                page.clock.set_fixed_time(INSTANT+timedelta(days=3))
                page.evaluate('renderISS()')
                expect(ui_health).to_have_attribute('data-state','missing')
                expect(page.locator('#iss-details')).to_be_hidden()
                expect(page.locator('#iss-passes > li')).to_have_count(0)
                expect(page.locator('#plan-iss')).to_contain_text('Friss pályaadatok nélkül')
        assert not errors, (states, errors)
    finally:
        page.close()


def exercise(browser):
    scenario(browser, 'good')
    scenario(browser, 'middle')
    scenario(browser, 403, 'good', reload=True)
    scenario(browser, 429, 'network', 'middle')
    scenario(browser, 'checksum', 'broken', 'good')
    scenario(browser, 503, 'checksum', 'other', 'good')
    scenario(browser, 'other', 'expired', 'future', 'good')
    scenario(browser, 'network', 403, 429, 503, failure='missing')
    scenario(browser, 'checksum', 'other', 'future', 'checksum', failure='invalid')
    scenario(browser, 'expired', 503, 'checksum', 'future', failure='expired')
    print('PASS: ISS provider order, TLE validation, outages, attribution, cache, cooldown, recovery and expiry')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            exercise(browser)
        finally:
            browser.close()
