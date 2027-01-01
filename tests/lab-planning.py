"""Walk, forecast horizon, saved sites, download, expiry and local-time tests."""
from datetime import datetime
import os
from playwright.sync_api import sync_playwright, expect
from station import visit


def open_tool(page, tool):
    page.locator('#lab-tools [data-lab='+tool+']').click()
    expect(page.locator('#sky-lab')).to_have_attribute('data-tool',tool)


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
        ui('.tour-alt').click()
        expect(ui('.tour-stage h3')).not_to_have_text(original)
        when=ui('.tour-time').get_attribute('datetime')
        target=ui('.tour-stage h3').inner_text()
        ui('.tour-map').click()
        expect(ui('#sky-map time')).to_have_attribute('datetime',when)
        expect(ui('#sky-map select option:checked')).to_have_text(target)
        page.keyboard.press('Escape')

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
            exercise(browser)
        finally:
            browser.close()
    print('PASS: guided walks, alternatives, local charts, saved sites, seven nights, forecast gaps, horizon, iCalendar')
