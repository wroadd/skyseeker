"""Start the static site first. Run with python3 -B tests/lab-events.py."""
import json
import os
from playwright.sync_api import sync_playwright, expect
from freshness import NOW, FEEDS, URL, intercept


def exercise(page):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: intercept(route, dict.fromkeys(FEEDS, 'fresh')))
    page.clock.install(time=NOW)
    page.add_init_script("""if(!localStorage.getItem('holdnaptar.loc.v1'))
      localStorage.setItem('holdnaptar.loc.v1', JSON.stringify({
        lat:47.4979,lon:19.0402,name:'Budapest',country_code:'HU',elev:104}));
      localStorage.setItem('holdnaptar.lang.v1','hu');""")
    page.goto(URL)
    ui=page.locator
    dialog=ui('#sky-lab')
    body=dialog.locator('.lab-body')

    def check_layout():
        assert body.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        assert 'undefined' not in body.inner_text()

    def calendar(selector):
        with page.expect_download() as downloaded:
            ui(selector).first.click()
        file=downloaded.value
        assert file.suggested_filename.endswith('.ics')
        return file.path().read_text().replace('\n ','')

    ui('#ev .e').filter(has_text='Holdfogyatkozás').locator('button.event-open').click()
    expect(body.locator('.lab-answer')).to_contain_text('Félárnyékos')
    expect(body.locator('.ev-track canvas')).to_have_count(2)
    check_layout()
    page.keyboard.press('Escape')

    ui('#lab-tools button[data-lab=events]').click()
    select=body.locator('.ev-select')
    select.select_option(index=6)
    expect(body.locator('.lab-answer')).to_contain_text('Részleges')
    expect(body.locator('.ev-comparison')).to_have_count(3)
    for i,answer in enumerate(['Teljes','Részleges','nem látható']):
        expect(body.locator('.ev-comparison').nth(i)).to_contain_text(answer)
    assert 'science.nasa.gov/eclipses/safety/' in body.locator('.ev-safety a').get_attribute('href')
    slider=body.locator('input[type=range]')
    original=slider.get_attribute('aria-valuetext')
    play=body.locator('.lab-event-chart button').first
    play.click()
    page.clock.fast_forward(500)
    play.click()
    assert original!=slider.get_attribute('aria-valuetext')
    ics=calendar('.ev-window button')
    assert 'DTSTART:20270802T0816' in ics and 'DTEND:20270802T1026' in ics
    assert 'science.nasa.gov/eclipses/safety/' in ics
    check_layout()
    select.select_option(index=3)
    expect(body.locator('.lab-event-chart p')).to_contain_text('Szaturnusz')
    expect(body.locator('.lab-event-chart p')).to_contain_text('Vénusz')
    check_layout()
    page.keyboard.press('Escape')

    ui('#ev .e button[data-lab=meteors]').first.click()
    expect(body.locator('.meteor-plans .lab-grid button')).to_have_count(3)
    expect(body.locator('.meteor-table')).to_contain_text('34%')
    expect(body.locator('.meteor-plans .lab-answer')).to_contain_text('Felhőzet 34%')
    select.select_option(index=3)
    expect(body.locator('.meteor-table')).to_contain_text('—')
    expect(body.locator('.meteor-plans .lab-answer')).to_contain_text('nincs friss adat')
    assert 'DTSTART:202708' in calendar('.meteor-plans .lab-answer button')
    check_layout()
    controls=body.locator('.meteor-counter button')
    controls.nth(0).click()
    expect(select).to_be_disabled()
    controls.nth(1).click()
    controls.nth(1).click()
    controls.nth(2).click()
    page.clock.fast_forward(62000)
    controls.nth(3).click()
    expect(select).to_be_enabled()
    expect(body.locator('.meteor-counter li')).to_contain_text('1 × · 00:01:')
    page.keyboard.press('Escape')
    page.reload()
    ui('#lab-tools [data-lab=meteors]').click()
    expect(body.locator('.meteor-counter li')).to_contain_text('Perseidák')
    expect(body.locator('.meteor-counter li')).to_contain_text('1 × · 00:01:')

    def deny_meteor_storage(both=False):
        page.evaluate("""both => {
          const set=Storage.prototype.setItem,get=Storage.prototype.getItem;
          Storage.prototype.setItem=function(key,value){
            if(key.startsWith('skyseeker.meteor') && (both || this===localStorage))
              throw new DOMException('Blocked',both?'SecurityError':'QuotaExceededError');
            return set.call(this,key,value);
          };
          Storage.prototype.getItem=function(key){
            if(both && key.startsWith('skyseeker.meteor'))throw new DOMException('Blocked','SecurityError');
            return get.call(this,key);
          };
          window.allowWrites=()=>{
            Storage.prototype.setItem=set;
            Storage.prototype.getItem=get;
          };
        }""",both)

    # A full store must leave the session recoverable, even when Escape ends it.
    deny_meteor_storage()
    controls.nth(0).click()
    controls.nth(1).click()
    page.clock.fast_forward(3000)
    page.keyboard.press('Escape')
    notice=ui('#meteor-notice')
    expect(notice).to_contain_text('meteorészleléseket')
    expect(notice).to_be_in_viewport()
    expect(notice).not_to_contain_text('beállítás')
    notice.locator('.meteor-retry').click()
    expect(notice).to_be_visible()
    with page.expect_download() as downloaded:
        notice.locator('.meteor-export').click()
    rows=json.loads(downloaded.value.path().read_text())
    assert len(rows)==1 and rows[0]['count']==1 and rows[0]['durationMs']>=3000
    assert set(rows[0])=={'shower','startUTC','count','durationMs'}
    page.reload()
    expect(notice).to_be_visible()
    ui('#lang-sel').select_option('en')
    expect(notice).to_contain_text('meteor observations')
    ui('#lang-sel').select_option('hu')
    ui('#lab-tools [data-lab=meteors]').click()
    expect(body.locator('.meteor-warning')).to_contain_text('meteorészleléseket')
    body.locator('.meteor-retry').click()
    expect(body.locator('.meteor-warning')).not_to_be_visible()
    expect(body.locator('.meteor-counter li')).to_have_count(2)
    page.keyboard.press('Escape')
    expect(notice).not_to_be_visible()
    page.reload()
    expect(notice).not_to_be_visible()
    assert page.evaluate("JSON.parse(localStorage.getItem('skyseeker.meteorSessions.v1')).length") == 2

    # If both stores are denied, retain multiple sessions in this tab,
    # including a zero-count observation, and merge new history on retry.
    deny_meteor_storage(both=True)
    ui('#lab-tools [data-lab=meteors]').click()
    controls.nth(0).click()
    controls.nth(3).click()
    expect(body.locator('.meteor-warning')).to_contain_text('0 ×')
    controls.nth(0).click()
    controls.nth(1).click()
    dialog.locator('.lab-close').click()
    expect(notice.locator('li')).to_have_count(2)
    ui('#lab-tools [data-lab=meteors]').click()
    expect(body.locator('.meteor-warning li')).to_have_count(2)
    check_layout()
    page.keyboard.press('Escape')
    page.evaluate("""() => {
      window.allowWrites();
      const key='skyseeker.meteorSessions.v1';
      const records=JSON.parse(localStorage.getItem(key));
      records.unshift({at:Date.now(),code:'GEM',ms:20000,count:9});
      localStorage.setItem(key,JSON.stringify(records));
    }""")
    notice.locator('.meteor-retry').click()
    expect(notice).not_to_be_visible()
    page.reload()
    saved=page.evaluate("JSON.parse(localStorage.getItem('skyseeker.meteorSessions.v1'))")
    assert [row['count'] for row in saved]==[1,0,9,1,1]
    assert not errors,errors


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('SKY_BROWSER','chrome'))
        exercise(browser.new_page(viewport=dict(width=360,height=800), timezone_id='America/Chicago'))
        browser.close()
        print('Local events, playback, calendars, meteor recovery, retry and private export OK')
