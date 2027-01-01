"""Tile deadlines and provider recovery with real Leaflet and a virtual clock."""
from datetime import datetime, timedelta, timezone
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def exercise(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    start = datetime(2027, 1, 1, tzinfo=timezone.utc)
    page.clock.install(time=start)
    page.clock.pause_at(start + timedelta(minutes=1))
    page.route('**/*', lambda route: route.abort())
    page.set_content("""<!doctype html><div id="loc-map-note"></div>
        <div id="loc-map" style="width:420px;height:300px"></div>""")
    page.add_style_tag(path=ROOT / 'vendor/leaflet.css')
    page.add_script_tag(path=ROOT / 'vendor/leaflet.js')
    page.add_script_tag(path=ROOT / 'location-map.js')
    # Keep Leaflet's events, grid and rendering. Replace only the tile transport
    # so we can hold every tile indefinitely or complete them on an exact tick.
    page.evaluate("""() => {
        window.t = key => key;
        window.placeSources = {catalogue: async () => []};
        window.fetch = async () => ({ok:true, json:async () => []});
        window.testMap = L.map('loc-map', {fadeAnimation:false}).setView([47,19], 6);
        window.finish = [];
        L.TileLayer.include({
            createTile(coords, done) {
                const tile = document.createElement('img');
                finish.push(error => done(error, tile));
                return tile;
            }
        });
    }""")

    def check(provider):
        assert page.locator('#loc-map').get_attribute('data-provider') == provider
        assert page.locator('canvas.location-overlay').count() == int(provider != 'osm')
        assert page.locator('.leaflet-tile-container').count() == int(provider != 'local')
        assert page.locator('#loc-map-note').is_hidden() == (provider == 'osm')

    def open_map(provider):
        page.evaluate('() => { finish.length = 0; locationMap.open(testMap); }')
        check(provider)

    def close_map():
        page.evaluate('locationMap.close()')
        assert page.locator('.leaflet-tile-container, canvas.location-overlay').count() == 0
        assert page.locator('#loc-map-note').is_hidden()

    def complete_tiles():
        assert page.evaluate('finish.length') > 0
        page.evaluate('finish.splice(0).forEach(done => done(null))')
        assert page.locator('.leaflet-tile-loaded').count() > 0

    advance = page.clock.fast_forward
    # Closing the picker must cancel pending deadlines and stale error events.
    open_map('osm')
    advance(4999)
    page.evaluate('() => { window.late = finish[0]; }')
    close_map()
    advance(1)
    open_map('osm')
    page.evaluate("late(new Error('late tile'))")
    check('osm')

    # Both providers stall. The first cooldown expires five seconds earlier.
    advance(4999)
    check('osm')
    advance(1)
    check('nasa')
    advance(4999)
    check('nasa')
    advance(1)
    check('local')
    close_map()
    advance(24999)
    open_map('local')
    close_map()
    advance(1)
    open_map('osm')
    # The retried primary fails immediately, while NASA still has 5 s left.
    page.evaluate("finish.shift()(new Error('unavailable'))")
    check('local')
    close_map()
    advance(4999)
    open_map('local')
    close_map()
    advance(1)
    open_map('nasa')
    complete_tiles()
    advance(24999)
    check('nasa')
    close_map()
    open_map('nasa')
    close_map()
    advance(1)
    open_map('osm')
    complete_tiles()
    advance(5001)
    check('osm')
    close_map()
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            exercise(browser.new_page())
        finally:
            browser.close()
    print('PASS: Leaflet tile deadlines at 5 s, separate 30 s cooldowns, cleanup and recovery')
