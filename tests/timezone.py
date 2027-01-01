"""Offline picker and civil-time regression tests. Run with python3 tests/timezone.py."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
# Civil times for 2027-01-15T12:00Z and 2027-07-15T12:00Z.
CASES = [
    (47.4979, 19.0402, "Europe/Budapest", "15 13:00", "15 14:00"),
    (40.7128, -74.006, "America/New_York", "15 07:00", "15 08:00"),
    (27.7172, 85.324, "Asia/Kathmandu", "15 17:45", "15 17:45"),
    (-33.8688, 151.2093, "Australia/Sydney", "15 23:00", "15 22:00"),
    (-34.92, 138.6, "Australia/Adelaide", "15 22:30", "15 21:30"),
    (-31.55, 159.08, "Australia/Lord_Howe", "15 23:00", "15 22:30"),
    (-43.95, -176.55, "Pacific/Chatham", "16 01:45", "16 00:45"),
    (1.87, -157.42, "Pacific/Kiritimati", "16 02:00", "16 02:00"),
    (-13.8333, -171.75, "Pacific/Apia", "16 01:00", "16 01:00"),
    (-14.28, -170.7, "Pacific/Pago_Pago", "15 01:00", "15 01:00"),
]


def exercise(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    # An intercepted origin provides localStorage without a server or outgoing requests.
    page.route("**/*", lambda route: route.fulfill(
        content_type="text/html", body='<!doctype html><meta charset="utf-8"><div id="zone-control"></div>'))

    def load():
        page.goto("https://skyseeker.test/")
        for name in ["explorer.css", "timezone.css"]:
            page.add_style_tag(path=ROOT / name)
        for name in ["i18n.js", "vendor/tz-lookup.js", "place-sources.js", "timezone.js", "location-store.js"]:
            page.add_script_tag(path=ROOT / name)
        page.evaluate("zonePicker.activate(locationStore.read())")

    load()
    for lat, lon, name, jan, jul in CASES:
        result = page.evaluate("""([lat,lon]) => {
          const timeZone = zonePicker.resolve(lat,lon);
          const fmt = new Intl.DateTimeFormat('en-GB',{timeZone,day:'2-digit',hour:'2-digit',minute:'2-digit'});
          return [timeZone, ...['01','07'].map(month=>{
            const parts = fmt.formatToParts(new Date('2027-'+month+'-15T12:00Z'));
            const val = type=>parts.find(p=>p.type===type).value;
            return val('day')+' '+val('hour')+':'+val('minute');
          })];
        }""", [lat, lon])
        assert result == [name, jan, jul], result

    # A user can preview a correction, cancel it, and deliberately save it later.
    open_hu = "zonePicker.open(47.4979,19.0402)"
    resolve_hu = "zonePicker.resolve(47.4979,19.0402)"
    page.evaluate(open_hu)
    picker = page.locator("#zone-select")
    expect(picker).to_have_accessible_name("Időzóna")
    expect(picker).to_have_value("")
    expect(page.locator("output")).to_contain_text("Europe/Budapest")
    picker.focus()
    picker.press_sequentially("utc")
    expect(picker).to_have_value("UTC")
    assert page.evaluate(resolve_hu) == "Europe/Budapest"
    page.evaluate(open_hu)
    expect(picker).to_have_value("")
    picker.select_option("Asia/Kathmandu")
    page.evaluate("zonePicker.preview(47.4979,19.0402)")
    expect(page.locator("output")).to_contain_text("UTC+5:45")
    assert page.evaluate("""() => {
        const place={lat:47.4979,lon:19.0402,manualZone:zonePicker.selection()};
        zonePicker.activate(place);
        return locationStore.save(place);
    }""")
    load()
    assert page.evaluate(resolve_hu) == "Asia/Kathmandu"
    assert page.evaluate("zonePicker.resolve(40.7128,-74.006)") == "America/New_York"
    page.evaluate(open_hu)
    expect(picker).to_have_value("Asia/Kathmandu")
    for lang, name in [("de", "Zeitzone"), ("en", "Time zone"), ("hu", "Időzóna")]:
        page.evaluate("lang=>{LANG=lang; zonePicker.translate()}", lang)
        expect(picker).to_have_accessible_name(name)
        expect(picker).to_have_value("Asia/Kathmandu")
        for width in [720, 390, 320]:
            page.set_viewport_size({"width":width, "height":700})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, width)
    page.evaluate("zonePicker.preview(-33.8688,151.2093)")
    expect(picker).to_have_value("")
    expect(page.locator("output")).to_contain_text("Australia/Sydney")
    assert page.evaluate("() => {zonePicker.activate(null); return locationStore.clear()}")
    load()
    assert page.evaluate(resolve_hu) == "Europe/Budapest"
    page.evaluate("""localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({lat:47.4979, lon:19.0402}));
        localStorage.setItem('holdnaptar.zone.v1',
        JSON.stringify({lat:47.4979,lon:19.0402,zone:'Invalid/Zone'}))""")
    load()
    assert page.evaluate(resolve_hu) == "Europe/Budapest"
    assert not errors, errors
    print(f"PASS: {len(CASES)} zones, January/July, date line, keyboard, save/cancel/reset, 3 languages and widths")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv("SKY_BROWSER", "chrome"))
        try:
            exercise(browser.new_page(locale="hu-HU", timezone_id="America/Los_Angeles"))
        finally:
            browser.close()
