"""Anonymous shared lessons, live lunar atlas and local-only journal tests."""
import json
import os
from playwright.sync_api import expect, sync_playwright
from station import URL, visit


def mobile(page):
    page.set_viewport_size(dict(width=320, height=660))
    assert page.locator('#sky-lab').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
    page.set_viewport_size(dict(width=1280, height=990))


def exercise(browser):
    with visit(browser,'Budapest',now='2027-01-01T21:40:00Z') as page:
        page.set_default_timeout(5000)
        ui=page.locator
        ui('#lab-tools [data-lab=class]').click()
        ui('#class-a').select_option('bud')
        ui('#class-b').select_option('cpt')
        ui('#class-task').select_option('higher')
        ui('#class-target').select_option('Polaris')
        ui('#class-time').fill('2027-01-02T18:00')
        link=ui('#class-link').input_value()
        assert '#lesson=1.bud.cpt.higher.Polaris.' in link
        ui('#class-vote button').first.click()
        expect(ui('#class-answer')).to_have_attribute('data-correct','true')
        plot=ui('#class-charts circle').evaluate_all("ns=>ns.map(n=>n.getAttribute('cy'))")
        assert float(plot[0])<70<float(plot[1])
        mobile(page)

        # Different language, device time zone and saved home.
        student=browser.new_page(locale='en-US',timezone_id='Asia/Tokyo')
        errors=[]
        student.on('pageerror',lambda e: errors.append(str(e)))
        student.route('**/*',lambda route:route.continue_() if route.request.url.startswith(URL) else route.fulfill(status=503))
        home={'name':'Tokyo','country_code':'JP','lat':35.6762,'lon':139.6503,'elev':120}
        student.add_init_script(f"""localStorage.setItem('holdnaptar.lang.v1','en');
          localStorage.setItem('holdnaptar.loc.v1',JSON.stringify({json.dumps(home)}));""")
        student.goto(link)
        expect(student.locator('#class-editor')).to_be_hidden()
        student.locator('#class-vote button').first.click(timeout=5000)
        expect(student.locator('#class-answer')).to_have_attribute('data-correct','true')
        assert plot==student.locator('#class-charts circle').evaluate_all("ns=>ns.map(n=>n.getAttribute('cy'))")
        assert home==student.evaluate("JSON.parse(localStorage.getItem('holdnaptar.loc.v1'))")
        assert not errors,errors
        student.close()

        ui('#class-again').click()
        ui('#class-task').select_option('phase')
        ui('#class-vote button').last.click()
        expect(ui('#class-answer')).to_have_attribute('data-correct','true')
        expect(ui('#class-charts canvas')).to_have_count(2)
        ui('#class-a').select_option('trm')
        ui('#class-b').select_option('qto')
        ui('#class-task').select_option('day')
        ui('#class-vote button').nth(1).click()
        expect(ui('#class-answer')).to_have_attribute('data-correct','true')
        ui('#class-b').select_option('trm')
        expect(ui('#class-copy')).to_be_disabled()
        page.keyboard.press('Escape')

        ui('#lab-tools [data-lab=atlas]').click()
        expect(ui('#atlas-gear')).to_have_accessible_name('Mivel figyeled meg a Holdat?')
        expect(ui('#atlas-pair .edu-pin')).to_have_count(32)
        assert page.evaluate('async()=>!!await window.lunarTexture')
        # With no sunlit plains the fallback should offer another date.
        ui('#atlas-start').fill('2027-01-08')
        expect(ui('#atlas-picks button')).to_have_text('Következő nap')
        ui('#atlas-picks button').click()
        expect(ui('#atlas-start')).to_have_value('2027-01-09')
        ui('#atlas-start').fill('2027-01-15')
        ui('#atlas-end').fill('2027-01-22')
        ui('#atlas-gear').select_option('2')
        ui('#atlas-pair .edu-pin[data-feature="5"]').first.click()
        expect(ui('#atlas-info')).to_contain_text('Tycho')
        ui('#atlas-pair .edu-pin[data-kind="landing"]').first.click()
        expect(ui('#atlas-info')).to_contain_text('Apollo')
        expect(ui('#atlas-pair .edu-pin[aria-pressed=true]')).to_have_count(2)
        assert ui('#atlas-pair canvas').first.evaluate("c=>c.getContext('2d').getImageData(260,260,1,1).data[3]===255")
        mobile(page)
        page.keyboard.press('Escape')

        ui('#lab-tools [data-lab=journal]').click()
        expect(ui('#journal-save')).to_be_enabled()
        for i in range(6):
            ui('#journal-field').select_option(str(i))
            assert ui('#journal-sky polyline').count() >= 1
            assert ui('#journal-sky polyline').evaluate_all(
                'paths=>paths.every(p=>p.points.length>=2 && !p.getAttribute("points").includes("NaN"))')
        ui('#journal-field').select_option('0')
        mobile(page)
        ui('#journal-guess').fill('1')
        ui('#journal-note').fill('PRIVATE <img src=broken>')
        ui('#journal-cloud').fill('100')
        ui('#journal-save').click()
        expect(ui('#journal-history details')).to_have_count(1)
        expect(ui('#journal-history img')).to_have_count(0)
        ui('#journal-site').select_option('rural')
        ui('#journal-guess').fill('3')
        ui('#journal-cloud').fill('0')
        ui('#journal-stars input:enabled').first.check()
        ui('#journal-form details summary').click()
        ui('#journal-pad').click()
        ui('#journal-save').click()
        expect(ui('#journal-history details')).to_have_count(2)
        expect(ui('#journal-history img')).to_have_count(1)
        expect(ui('#journal-compare .lab-panel p').first).to_contain_text('0 /')
        expect(ui('#journal-compare .lab-panel p').last).to_contain_text('1 /')
        page.reload()
        ui('#lab-tools [data-lab=journal]').click()
        expect(ui('#journal-history details')).to_have_count(2)
        with page.expect_download() as downloaded:
            ui('#journal-export').click()
        data=downloaded.value.path().read_text()
        assert all(w not in data for w in ['PRIVATE','Budapest','47.4979','19.0402','image','note'])
        a,b=json.loads(data)
        assert a['site']=='rural' and a['cloud']==0 and len(a['seen'])==1
        assert b['site']=='city' and b['cloud']==100 and not b['seen']
        assert a['moonLight']==b['moonLight']
        page.on('dialog',lambda msg:msg.accept())
        ui('#journal-history summary').first.click()
        ui('#journal-history button').first.click()
        expect(ui('#journal-history details')).to_have_count(1)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        try:
            exercise(browser)
            print('Anonymous lessons, Moon atlas, local journal and export OK')
        finally:
            browser.close()
