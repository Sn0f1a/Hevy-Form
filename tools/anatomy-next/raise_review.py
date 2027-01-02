"""Review upper body motion controls and selection on the moving, rendered skin."""
from io import BytesIO
from pathlib import Path
import shutil
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from playwright.sync_api import sync_playwright
from review import offline


def review(browser, out, url, mode):
    errors, requests = [], []
    page = browser.new_page(viewport=dict(width=390, height=844), is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda r: requests.append(r.url) if r.url.startswith('http') else None)
    page.set_default_timeout(90000)
    if url:
        page.goto(url + '#' + mode)
    else:
        page.set_content((out/'H-Form-Anatomy.html').read_text())
        page.wait_for_selector('canvas')
        page.locator('#motion').tap()
        page.locator('#movement').select_option(mode)
    scrub = page.locator('#scrub')
    scrub.wait_for()
    assert page.locator('#play').get_attribute('aria-pressed') == 'false'

    def capture(name):
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
        assert not errors, errors
        blocked = page.evaluate("""() => [...document.querySelectorAll('button,select,input')].filter(el=>{
            if(!el.getClientRects().length)return false;
            const r=el.getBoundingClientRect();
            return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                || (el.tagName==='BUTTON' && el.scrollWidth>el.clientWidth+1);
        }).map(el=>el.id||el.innerText)""")
        image = page.screenshot(path=out/(name+'.png'))
        assert not blocked, (name, blocked)
        print(name, page.locator('#readout').inner_text(), flush=True)
        return image

    capture('start')
    if mode=='curl':
        assert scrub.input_value() == '0'
    scrub.fill('500')
    image = capture('top')
    if mode=='curl':
        assert '106°' in page.locator('#readout').inner_text()
        page.locator('#movement').select_option('hammer')
        capture('hammer')
        assert scrub.input_value() == '500'
        page.locator('button[data-region=forearms]').tap()
        assert page.locator('#movement').input_value() == 'hammer'
        page.locator('#dumbbells').tap()
        capture('open')
        page.locator('#dumbbells').tap()
        assert scrub.input_value() == '500'
    elif mode=='press':
        assert page.locator('#readout').inner_text() == 'Elevation 162°'
        page.locator('#dumbbells').tap()
        capture('open')
        page.locator('#dumbbells').tap()
        assert scrub.input_value() == '500'
        page.locator('button[data-raise=scapula]').tap()
        capture('back')
        page.locator('button[data-raise=delts]').tap()
    else:
        assert page.locator('#readout').inner_text() == 'Elevation 100°'
        # Tap a visible red infraspinatus pixel on the raised arm.
        r,g,b = np.asarray(Image.open(BytesIO(image))).astype(float)[:,:,:3].transpose(2,0,1)
        mask = (r-g>45) & (g-b<.35*(r-g))
        box = page.locator('canvas').bounding_box()
        mask[round(box['y']+box['height']):] = False
        y,x = np.unravel_index(distance_transform_edt(mask).argmax(), mask.shape)
        assert mask[y,x]
        page.touchscreen.tap(float(x),float(y))
        assert page.locator('[data-muscle="22"]').get_attribute('aria-pressed') == 'false'
        page.locator('[data-muscle="22"]').tap()
        for name in ['traps','delts','scapula']:
            page.locator('button[data-raise='+name+']').tap()
            assert scrub.input_value() == '500'
            capture(name)
    for w,h in [(320,620),(568,320),(844,390),(1240,880)]:
        page.set_viewport_size(dict(width=w,height=h))
        capture(str(w))
    page.locator('.styles button').nth(1).tap()
    scrub.fill('750')
    capture('natural')
    page.locator('#movement').select_option('bend')
    assert page.locator('#controls[data-raise]').count() == 0
    page.locator('#movement').select_option(mode)
    page.locator('#map').tap()
    page.locator('#muscle-map').select_option('22')
    assert scrub.is_hidden()
    page.locator('#motion').tap()
    assert page.locator('#movement').input_value() == 'raise' and scrub.is_visible()
    page.locator('#reset').tap()
    assert page.locator('#controls').is_hidden()
    assert not errors, errors
    if not url:
        assert not requests, requests
    print('OK', len(requests), 'requests', flush=True)
    page.close()


if __name__ == '__main__':
    mode = 'raise'
    for flag in ['--curl', '--press']:
        if flag in sys.argv:
            mode = flag[2:]
            sys.argv.remove(flag)
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True, parents=True)
    (out/'H-Form-Anatomy.html').write_text(offline())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                      args=['--enable-unsafe-swiftshader'])
        review(browser, out, sys.argv[2] if len(sys.argv)>2 else None,
               mode)
        browser.close()
