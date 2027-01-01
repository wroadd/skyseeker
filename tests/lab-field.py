"""Observation tools with synthetic inputs. All remote data from station.py."""
import os
import re
from playwright.sync_api import expect, sync_playwright
from station import visit


def open_tool(page, name):
    page.locator(f'#lab-tools [data-lab="{name}"]').click()
    expect(page.locator('#sky-lab')).to_have_attribute('data-tool', name)
    assert page.locator('#sky-lab').evaluate('d => d.scrollWidth <= d.clientWidth + 1')


def close_tool(page):
    page.keyboard.press('Escape')
    expect(page.locator('#sky-lab')).to_have_count(0)


def camera_requirements(browser):
    with visit(browser, 'Tokyo') as page:
        ui = page.locator
        page.set_viewport_size(dict(width=320, height=800))
        # Isolate each missing prerequisite without ever requesting a real camera.
        page.evaluate("""() => {
            const orientation=window.DeviceOrientationEvent, media=navigator.mediaDevices;
            window.configurePhone=(problem)=>{
                Object.defineProperty(window,'isSecureContext',{configurable:true,value:problem!=='http'});
                window.DeviceOrientationEvent=problem==='sensor' ? undefined : orientation;
                Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:problem==='media' ? undefined : media});
            };
        }""")
        for issue, hint in [('http','biztonságos kapcsolaton (HTTPS)'),
                            ('sensor','nem ad irányadatot'),
                            ('media','nem ad hozzáférést a kamerához')]:
            page.evaluate('issue=>configurePhone(issue)',issue)
            open_tool(page, 'identify')
            expect(ui('#find-camera-help')).to_contain_text(hint)
            expect(ui('#find-camera-help')).not_to_contain_text('telefon irányának követését')
            expect(ui('#find-camera')).to_be_disabled()
            assert ui('#find-sensor').is_disabled() == (issue != 'media')
            expect(ui('#find-az')).to_be_enabled()
            expect(ui('#find-az')).to_be_visible()
            close_tool(page)


def exercise(browser):
    camera_requirements(browser)
    with visit(browser, 'Tokyo') as page:
        ui = page.locator
        # The table and chart share the same orbit and segment.
        expect(ui('#iss-passes .iss-follow')).to_have_count(2)
        ui('#iss-passes .iss-follow').first.click()
        expect(ui('#track-status')).to_contain_text('10:08:15')
        expect(ui('#track-chart')).to_be_visible()
        for phase in ('start', 'max', 'end'):
            mark = ui(f'#track-stops [data-phase="{phase}"]')
            mark.click()
            expected = page.evaluate('(k)=>stationGuide.snapshot().list[0][k].toISOString()',
                                     'maxTime' if phase == 'max' else phase)
            expect(ui('#track-chart')).to_have_attribute('data-at', expected)
        ui('#track-play').click()
        page.wait_for_function("document.querySelector('#track-progress').valueAsNumber > 0 && "
                               "document.querySelector('#track-progress').valueAsNumber < 105000")
        ui('#track-play').click()
        ui('#track-live').click()
        page.clock.set_fixed_time('2027-01-01T19:39:00Z')
        expect(ui('#track-phase')).to_contain_text('Élő követés')
        expect(ui('#track-chart')).to_have_attribute('data-at', '2027-01-01T19:39:00.000Z')
        # An expired element set must disappear even with a dialog already open.
        page.clock.set_fixed_time('2027-01-07T09:30:00Z')
        expect(ui('#track-main')).to_be_hidden()
        close_tool(page)

    with visit(browser, 'Tokyo', orbit=False) as page:
        open_tool(page, 'station')
        expect(page.locator('#track-status')).to_contain_text('nem érhetők el')
        expect(page.locator('#track-main')).to_be_hidden()
        close_tool(page)

    with visit(browser, 'Budapest') as page:
        ui = page.locator
        page.set_viewport_size(dict(width=320, height=800))
        open_tool(page, 'station')
        # A long wait must not look like a local time with a three-digit hour.
        expect(ui('#track-status')).to_contain_text('Az áthaladásig hátralévő idő · 9 nap 7 óra 17 perc')
        expect(ui('#track-live')).to_be_disabled()
        close_tool(page)
        open_tool(page, 'identify')
        expect(ui('#find-camera')).to_be_disabled()
        expect(ui('#find-camera-help')).to_contain_text('6 fokkal a látóhatár alatt')
        expect(ui('#find-camera')).to_have_attribute('aria-describedby', 'find-camera-help find-error')
        # A valid orientation must not unlock a camera in daylight.
        page.evaluate("window.DeviceOrientationEvent={requestPermission: async () => 'granted'}")
        ui('#find-sensor').click()
        page.evaluate("""() => dispatchEvent(Object.assign(new Event('deviceorientation'),
                         {beta:130, gamma:0, alpha:270, absolute:true}))""")
        expect(ui('#find-tuning')).to_be_visible()
        expect(ui('#find-camera')).to_be_disabled()
        expect(ui('#find-camera-help')).to_contain_text('6 fokkal a látóhatár alatt')
        close_tool(page)

    with visit(browser, 'Tokyo') as page:
        ui = page.locator
        open_tool(page, 'horizon')
        expect(ui('#hz-example')).to_contain_text('90 fokra')
        expect(ui('#hz-bearing')).to_have_accessible_name('Irány (azimut)')
        expect(ui('#hz-height')).to_have_accessible_name(re.compile('Magasság a látóhatárhoz képest'))
        # A keyboard edit can be undone without affecting the active mask.
        ui('#hz-height').focus()
        page.keyboard.press('ArrowRight')
        expect(ui('#hz-level')).to_have_text('1°')
        ui('#hz-undo').click()
        expect(ui('#hz-level')).to_have_text('0°')
        canvas = ui('#horizon-line')
        canvas.scroll_into_view_if_needed()
        box = canvas.bounding_box()
        x, y = box['x'] + 4, box['y'] + 5
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + box['width'] - 9, y, steps=7)
        page.mouse.up()
        assert page.evaluate('siteHorizon.alt(15,LOC.lat,LOC.lon) === 0')
        ui('#hz-save').click()
        assert page.evaluate('Array.from({length:360},(_,i)=>siteHorizon.alt(i,LOC.lat,LOC.lon)).every(v=>v===90)')
        assert page.evaluate('siteHorizon.alt(180, 0, 0)===0')
        expect(ui('#plan')).to_have_attribute('data-target', '')
        page.wait_for_function('stationGuide.snapshot()?.list?.length===0')
        expect(ui('#iss-passes li')).to_have_count(0)
        close_tool(page)
        page.reload()
        expect(ui('#iss-summary')).to_contain_text('24')
        assert page.evaluate('siteHorizon.alt(7.5,LOC.lat,LOC.lon) === 90')
        ui('nav .sky-open').click()
        expect(ui('.sm-note')).to_contain_text('eltakarja')
        page.keyboard.press('Escape')
        open_tool(page, 'horizon')
        ui('#hz-reset').click()
        ui('#hz-save').click()
        close_tool(page)
        expect(ui('#iss-passes li')).to_have_count(2)
        expect(ui('#plan-map')).to_be_visible()

        # A low roof to the west delays only the second pass. Its peak
        # must remain unchanged, and the station must clear the roof.
        open_tool(page, 'horizon')
        page.evaluate("""() => {
            const set=(id,v)=>{
                const slider=document.getElementById(id);
                slider.value=v;
                slider.dispatchEvent(new Event('input'));
            };
            for(let az=230;az<=275;az+=5) {
                set('hz-bearing',az);
                set('hz-height',12);
            }
        }""")
        before = page.evaluate('stationGuide.snapshot().list.slice(0,2)')
        ui('#hz-save').click()
        page.wait_for_function('stationGuide.snapshot()?.list?.length>1')
        after = page.evaluate('stationGuide.snapshot().list.slice(0,2)')
        assert before[0] == after[0]
        assert before[1]['start'] < after[1]['start']
        assert before[1]['maxTime'] == after[1]['maxTime']
        assert page.evaluate("""() => {
            const {sat,site,list}=stationGuide.snapshot();
            return stationGuide.look(sat,site,list[1].start).el>12;
        }""")
        ui('#hz-reset').click()
        ui('#hz-save').click()
        close_tool(page)

        page.set_viewport_size(dict(width=320, height=800))
        for tool in ('horizon', 'station'):
            open_tool(page, tool)
            close_tool(page)
        open_tool(page, 'identify')
        expect(ui('#find-camera')).to_be_disabled()
        expect(ui('#find-camera-help')).to_contain_text('telefon irányának követését')
        # No permission granted. Manual controls must still be usable.
        page.evaluate("window.DeviceOrientationEvent={requestPermission: async () => 'denied'}")
        ui('#find-sensor').click()
        expect(ui('#find-error')).to_contain_text('Engedélyezd a mozgásérzékelők használatát')
        expect(ui('#find-camera-help')).to_be_hidden()
        expect(ui('#find-camera')).to_be_disabled()
        expect(ui('#find-az')).to_be_visible()
        ui('#find-az').focus()
        page.keyboard.press('Home')
        expect(ui('#find-sight')).to_contain_text('észak 0°')
        # Permission granted. Relative-only headings must still be ignored.
        page.evaluate("""() => {
          window.DeviceOrientationEvent.requestPermission=async ()=>'granted';
          window.sendTilt=absolute=>dispatchEvent(Object.assign(new Event('deviceorientation'),
            {beta:130, gamma:0, alpha:270, absolute}));
        }""")
        ui('#find-sensor').click()
        expect(ui('#find-error')).to_be_empty()
        page.evaluate('sendTilt(false)')
        expect(ui('#find-tuning')).to_be_hidden()
        expect(ui('#find-camera')).to_be_disabled()
        page.evaluate('sendTilt(true)')
        expect(ui('#find-camera')).to_be_enabled()
        expect(ui('#find-camera-help')).to_be_hidden()
        expect(ui('#find-sight')).to_contain_text(re.compile('kelet 90°.*40°'))
        expect(ui('#find-offset')).to_have_accessible_name('Az iránytű pontosítása')
        expect(ui('#find-fov')).to_have_accessible_name('Látószög')
        ui('#find-offset').focus()
        page.keyboard.press('ArrowLeft')
        expect(ui('#find-offset')).to_have_attribute('aria-valuetext','-1°')
        expect(ui('#find-sight')).to_contain_text('89°')
        assert ui('#find-candidates button').count() >= 2
        # Permission problems, a busy device and missing rear camera have different remedies.
        for error, hint in [('NotAllowedError','kamera engedélyét'),
                            ('NotReadableError','Zárd be a kamerát használó alkalmazásokat'),
                            ('OverconstrainedError','hátsó kamera nem használható')]:
            page.evaluate("""name=>{
                navigator.mediaDevices.getUserMedia=async ()=>{throw new DOMException('test',name)};
            }""", error)
            ui('#find-camera').click()
            expect(ui('#find-error')).to_contain_text(hint)
            expect(ui('#find-video')).to_be_hidden()
            expect(ui('#find-camera')).to_have_attribute('aria-pressed','false')
            expect(ui('#find-camera')).to_be_enabled()
            expect(ui('#find-tuning')).to_be_visible()
        # A canvas-backed fake stream tests cleanup without opening a physical camera.
        page.evaluate("""() => {
            const c=document.createElement('canvas');
            window.mockCamera=c.captureStream();
            navigator.mediaDevices.getUserMedia=async () => mockCamera;
        }""")
        ui('#find-camera').click()
        expect(ui('#find-video')).to_be_visible()
        expect(ui('#find-error')).to_be_empty()
        close_tool(page)
        assert page.evaluate("mockCamera.getVideoTracks()[0].readyState==='ended'")
        page.evaluate('sendTilt(true)')
        open_tool(page, 'identify')
        expect(ui('#find-angles')).to_be_visible()
        expect(ui('#find-camera-help')).to_be_visible()
        expect(ui('#find-camera')).to_be_disabled()
        target = ui('#find-candidates button').first
        name = target.get_attribute('data-id')
        target.click()
        expect(ui('#sky-map select')).to_have_value(name)
    print('PASS: camera access, permission, retry and cleanup, sensor/manual, personal skyline, ISS preview, clock and stale data')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv('SKY_BROWSER', 'chrome'))
        try:
            exercise(browser)
        finally:
            browser.close()
