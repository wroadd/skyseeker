"""Walk, forecast horizon, saved sites, download, expiry and local-time tests."""
from datetime import datetime
import os
from playwright.sync_api import sync_playwright, expect
from station import visit


def open_tool(page, tool):
    page.locator('#lab-tools [data-lab='+tool+']').click()
    expect(page.locator('#sky-lab')).to_have_attribute('data-tool',tool)


def check_week_time(browser):
    with visit(browser,'Budapest',now='2027-01-01T22:30:00Z') as page:
        ui=page.locator
        # 23:30 locally. Selecting today's date used to recommend 21:45.
        ui('#next-date').click()
        ui('#prev-date').click()
        assert not page.evaluate('skyExplorer.live()')
        open_tool(page,'week')
        ui('.week-target').select_option('Capella')
        expect(ui('.week-best .week-export')).to_be_visible()
        def all_future():
            return page.evaluate("""() => [...document.querySelectorAll('.week-night[data-at],.week-best[data-at]')]
              .every(el=>Date.parse(el.dataset.at)>=Date.now())""")
        assert all_future()
        assert ui('.week-night').first.get_attribute('data-at') >= '2027-01-01T22:30:00.000Z'
        first=ui('.week-best').get_attribute('data-at')
        # Don't rely on the timer if the clock jumps while the tab is inactive.
        # Freeze the original button and advance time within a single JS task.
        # A visibility refresh would otherwise correctly replace the button.
        page.evaluate("""() => {
            const before=Date.now, exportEvent=SkyLab.ics;
            window.downloads=0;
            const start=Date.parse(document.querySelector('.week-best').dataset.at);
            SkyLab.ics=()=>window.downloads++;
            Date.now=()=>start+61000;
            try{document.querySelector('.week-best .week-export').click();}
            finally{Date.now=before;SkyLab.ics=exportEvent;}
        }""")
        assert page.evaluate('downloads===0')
        assert ui('.week-best').get_attribute('data-at') > first
        page.clock.set_fixed_time(first)
        assert all_future()
        expect(ui('.week-best .week-export')).to_be_visible()
        ui('.week-target').select_option('Jupiter')
        ui('.week-target').select_option('Capella')
        assert all_future()
        page.clock.set_fixed_time('2027-01-05T20:08:00Z')
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        assert all_future()
        assert ui('.week-night[data-state=past]').count()>=3
        expect(ui('.week-night[data-state=past] .week-export')).to_have_count(0)
        page.keyboard.press('Escape')
        ui('#date-input').fill('2026-03-26')
        open_tool(page,'week')
        ui('.week-target').select_option('Capella')
        expect(ui('.week-best')).to_contain_text('Ez az időszak már elmúlt')
        expect(ui('.week-night[data-state=past]')).to_have_count(7)
        expect(ui('.week-export')).to_have_count(0)
        expect(ui('.week-night .week-map').first).to_be_visible()
        ui('.week-now').click()
        expect(ui('.week-best .week-export')).to_be_visible()
        assert page.evaluate('skyExplorer.live()')
        assert all_future()


def check_week_boundary(browser):
    with visit(browser,'Budapest',now='2026-12-31T22:45:00Z',weather=False) as page:
        def restore():
            page.evaluate("window.dispatchEvent(new Event('pageshow'))")

        ui=page.locator
        ui('#date-input').fill('2026-12-30')
        open_tool(page,'week')
        target=ui('.week-target')
        target.select_option('Capella')
        nights=ui('.week-night')
        current=nights.nth(1)
        # A quarter hour ending at local midnight belongs to two years.
        interval=current.locator('b').inner_text()
        assert '2026' in interval and '2027' in interval and interval.index('2026')<interval.index('2027'),interval
        # It is still December in UTC and in the browser, but already January in Budapest.
        page.clock.set_fixed_time('2026-12-31T23:15:00Z')
        restore()
        assert current.get_attribute('data-at').startswith('2026-12-31T23:')
        expect(nights.first.locator('b')).to_contain_text('2026')
        expect(current.locator('b')).to_contain_text('2027')
        expect(current.locator('b')).not_to_contain_text('2026')
        expect(ui('.week-best')).to_contain_text('2027')

        # A redraw must not move focus into the results from another control.
        target.focus()
        restore()
        expect(target).to_be_focused()
        for area in [ui('.week-best'),current]:
            export=area.locator('.week-export')
            export.focus()
            restore()
            expect(export).to_be_focused()
            page.keyboard.press('Tab')
            chart=area.locator('.week-map')
            expect(chart).to_be_focused()
            restore()
            expect(chart).to_be_focused()

        # When the slot changes, follow the observing night, not the timestamp.
        export=current.locator('.week-export')
        export.focus()
        before=current.get_attribute('data-at')
        page.clock.set_fixed_time('2026-12-31T23:32:00Z')
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        assert current.get_attribute('data-at')>before
        expect(export).to_be_focused()

        # After sunrise the same night's historical view is still available.
        # Never move focus to another night's calendar button.
        page.clock.set_fixed_time('2027-01-01T10:00:00Z')
        restore()
        expect(export).to_have_count(0)
        expect(current.locator('b')).to_contain_text('2026')
        expect(current.locator('.week-map:focus').or_(ui('.week-target:focus'))).to_have_count(1)


def exercise(browser):
    with visit(browser,'Budapest') as page:
        page.set_default_timeout(5000)
        ui=page.locator
        expect(ui('#lab-tools button')).to_have_count(10)
        page.set_viewport_size(dict(width=390,height=844))
        page.evaluate("""() => {
            const voices=[{lang:'hu-HU',localService:false},{lang:'hu-HU',localService:true}];
            window.speechSynthesis.getVoices=()=>voices;
            window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
            window.speechSynthesis.speak=u=>{window.spoken=u;};
            window.speechSynthesis.cancel=()=>{window.spoken=null;};
        }""")
        open_tool(page,'tour')
        ui('.tour-speak').click()
        assert page.evaluate("spoken.voice.localService && spoken.text.includes('Két óra')")
        ui('.tour-next').click()
        assert page.evaluate('spoken===null')
        for n,count in [(0,3),(1,4),(2,6)]:
            ui('.tour-length button').nth(n).click()
            expect(ui('.tour-time')).to_contain_text('1 / '+str(count))
            seen=set()
            for i in range(count):
                current=ui('.tour-stage h3').inner_text()
                assert current and current not in seen
                seen.add(current)
                ui('.tour-next').click()
            expect(ui('.tour-time')).to_contain_text('1 / '+str(count))
        ui('.tour-stage details summary').click()
        expect(ui('.tour-stage details p').first).to_contain_text('° →')
        original=ui('.tour-stage h3').inner_text()
        ui('.tour-test').click()
        expect(ui('.tour-stage')).not_to_contain_text(original)
        ui('.tour-test').click()
        expect(ui('.tour-stage h3')).to_have_text(original)
        # Leave an altered target, an open question and a non-default duration
        # at a middle stop. The full chart must be a temporary detour.
        ui('.tour-next').click()
        ui('.tour-next').click()
        expect(ui('.tour-time')).to_contain_text('3 / 6')
        original=ui('.tour-stage h3').inner_text()
        ui('.tour-alt').click()
        expect(ui('.tour-stage h3')).not_to_have_text(original)
        ui('.tour-stage details summary').click()
        when=ui('.tour-time').get_attribute('datetime')
        target=ui('.tour-stage h3').inner_text()
        ui('.tour-speak').click()
        ui('.tour-map').click()
        expect(ui('#sky-map time')).to_have_attribute('datetime',when)
        expect(ui('#sky-map select option:checked')).to_have_text(target)
        assert page.evaluate('spoken===null')
        ui('#sky-map select').select_option('Sun')
        ui('#sky-map input[type=range]').press('ArrowRight')
        page.keyboard.press('Escape')
        expect(ui('#sky-map')).to_have_count(0)
        expect(ui('.tour-map')).to_be_focused()
        expect(ui('.tour-time')).to_contain_text('3 / 6')
        expect(ui('.tour-length button').last).to_have_attribute('aria-pressed','true')
        expect(ui('.tour-stage details')).to_have_attribute('open','')
        expect(ui('.tour-speak')).to_have_text('Felolvasás')
        expect(ui('.tour-time')).to_have_attribute('datetime',when)
        expect(ui('.tour-stage h3')).to_have_text(target)
        page.keyboard.press('Enter')
        expect(ui('#sky-map time')).to_have_attribute('datetime',when)
        expect(ui('#sky-map select option:checked')).to_have_text(target)
        ui('#sky-map .sm-compare').click()
        expect(ui('#hemispheres')).to_be_visible()
        page.keyboard.press('Escape')
        expect(ui('#sky-map')).to_be_visible()
        ui('#sky-map .sm-close').click()
        expect(ui('.tour-map')).to_be_focused()
        ui('.tour-next').click()
        expect(ui('.tour-time')).to_contain_text('4 / 6')
        ui('.tour-nav button').first.click()
        expect(ui('.tour-stage h3')).to_have_text(target)
        page.keyboard.press('Escape')
        expect(ui('#sky-lab')).to_have_count(0)
        ui('.topbar .sky-open').click()
        expect(ui('#sky-map')).to_be_visible()
        page.keyboard.press('Escape')
        expect(ui('#sky-map')).to_have_count(0)
        expect(ui('#sky-lab')).to_have_count(0)

        open_tool(page,'week')
        ui('.week-target').select_option('Capella')
        expect(ui('.week-night')).to_have_count(7)
        assert 1<=ui('.week-night[data-forecast=known]').count()<7
        expect(ui('.week-night').last).to_contain_text('A felhőzet nem ismert')
        ui('.week-save').click()
        expect(ui('.week-save')).to_be_disabled()
        with page.expect_download() as downloaded:
            ui('.week-best .week-export').click()
        event=downloaded.value.path().read_bytes()
        assert b'SUMMARY:Capella' in event and b'LOCATION:Budapest' in event
        assert b'19.0402' not in event and b'47.4979' not in event
        assert max(map(len,event.split(b'\r\n')))<=75
        stamps=[datetime.strptime(line.split(':')[1],'%Y%m%dT%H%M%SZ') for line in
                event.decode().splitlines() if line.startswith(('DTSTART:', 'DTEND:'))]
        assert (stamps[1]-stamps[0]).total_seconds()==900
        ui('.week-best .week-map').click()
        expect(ui('#sky-map time')).to_have_attribute('datetime',stamps[0].isoformat()+'.000Z')
        expect(ui('#sky-map select')).to_have_value('Capella')
        page.keyboard.press('Escape')
        # A saved second location does not send any request until comparison.
        page.evaluate("""() => {
          const key='skyseeker.week.sites.v1', pins=JSON.parse(localStorage.getItem(key));
          pins.push({lat:35.6762,lon:139.6503,name:'Tokyo',elev:12,zone:'Asia/Tokyo'});
          localStorage.setItem(key,JSON.stringify(pins));
        }""")
        requests=[]
        page.on('request',lambda r:requests.append(r.url) if '35.6762' in r.url else None)
        open_tool(page,'week')
        ui('.week-target').select_option('Capella')
        expect(ui('.week-site')).to_have_count(1)
        assert not requests
        ui('.week-compare').click()
        expect(ui('.week-site')).to_have_count(2)
        expect(ui('.week-site').last).to_contain_text('Asia/Tokyo')
        expect(ui('.week-site').last.locator('[data-forecast=known]').first).to_be_visible()
        assert requests
        assert ui('.week-night').count()==14
        assert ui('#sky-lab').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        saved_action=ui('.week-site').last.locator('.week-night').nth(3).locator('.week-export')
        saved_action.focus()
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        expect(saved_action).to_be_focused()
        ui('.lab-body > details').first.locator('summary').click()
        ui('.week-remove').last.click()
        expect(ui('.week-night')).to_have_count(7)
        page.keyboard.press('Escape')
        expect(ui('#place')).to_have_text('Budapest')
        page.goto(page.url.split('#')[0]+'#lab-week')
        expect(ui('#sky-lab')).to_have_attribute('data-tool','week')
        page.keyboard.press('Escape')
        assert not page.url.endswith('#lab-week')

    # Before dawn include the remaining part of the current night.
    with visit(browser,'Budapest',now='2027-01-02T00:15:00Z',weather=False) as page:
        open_tool(page,'week')
        page.locator('.week-target').select_option('Jupiter')
        expect(page.locator('.week-night[data-forecast=unknown]')).to_have_count(7)
        expect(page.locator('.week-best')).to_contain_text('A felhőzet nem ismert',timeout=15000)
        first=page.locator('.week-night').first.get_attribute('data-at')
        assert '2027-01-02T00:15'<=first<'2027-01-02T06:30',first
        page.keyboard.press('Escape')
        page.evaluate("""() => localStorage.setItem('skyseeker.horizon.v1:47.4979,19.0402',
          JSON.stringify(Array(72).fill(90)))""")
        page.reload()
        open_tool(page,'week')
        expect(page.locator('.week-export')).to_have_count(0)
        page.keyboard.press('Escape')
        open_tool(page,'tour')
        expect(page.locator('.tour-next')).to_have_count(0)
        expect(page.locator('#sky-lab')).to_contain_text('Nincs megfelelő célpont')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:
            check_week_time(browser)
            check_week_boundary(browser)
            exercise(browser)
        finally:
            browser.close()
    print('PASS: guided walks, alternatives, local charts, saved sites, seven nights, local years, keyboard focus, forecast gaps, horizon, iCalendar')
