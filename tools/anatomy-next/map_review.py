"""Check map picking, all catalogue routes, mesh switches and standalone use in Chromium."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright
from review import offline


def review(browser,out,url):
    errors=[]
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',
                          is_mobile=True,has_touch=True)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.set_default_timeout(60000)
    if url:
        page.goto(url.rstrip('#')+'#map')
    else:
        page.evaluate("location.hash='map'")
        page.set_content((out/'H-Form-Anatomy.html').read_text())
    menu=page.locator('#muscle-map')
    menu.wait_for()
    def capture(name):
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
        assert not errors,errors
        page.screenshot(path=out/(name+'.png'))
        print(name,flush=True)
    def check(key):
        marked=page.locator('.parts button[aria-pressed=true]')
        assert marked.count()==1 and marked.get_attribute('data-muscle')==key,key
        assert menu.is_hidden()
        if key in ['36','32']:
            angle=3 if key=='36' else 0
            assert page.locator('.angles button').nth(angle).get_attribute('aria-pressed')=='true'
        capture(key)
        page.locator('#map').tap()
    capture('front')
    page.touchscreen.tap(185,286)
    check('14')
    page.locator('.angles button').nth(3).tap()
    capture('back')
    page.locator('.styles button').nth(1).tap()
    capture('natural')
    page.locator('.styles button').first.tap()
    for key in ['36','32','0','13']:
        menu.select_option(key)
        check(key)
    ids=menu.evaluate("""menu=>{
        const keys=[...menu.options].map(opt=>opt.value).filter(k=>k!=='');
        for(const key of keys){
          menu.value=key;
          menu.dispatchEvent(new Event('change'));
          const marked=document.querySelectorAll('.parts button[aria-pressed=true]');
          if(marked.length!==1||marked[0].dataset.muscle!==key)throw Error('map selection '+key);
          document.querySelector('#map').click();
        }
        return keys.map(Number)
    }""")
    assert sorted(ids)==list(range(58)),ids
    page.locator('#reset').tap()
    assert menu.is_hidden()
    capture('reset')
    page.close()
    print('OK',len(ids),'routes',flush=True)


if __name__=='__main__':
    out=Path(sys.argv[1]).resolve()
    out.mkdir(exist_ok=True,parents=True)
    local=out/'H-Form-Anatomy.html'
    local.write_text(offline())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
                                    args=['--enable-unsafe-swiftshader'])
        review(browser,out,sys.argv[2] if len(sys.argv)>2 else None)
        browser.close()
