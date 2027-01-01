"""Sample the motion UI in Chromium on desktop and a touch viewport."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright
from review import offline


def exercise(browser, url, output, mobile):
    w,h=(390,844) if mobile else (1240,880)
    page=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,
                          reduced_motion='reduce')
    page.set_default_timeout(30000)
    errors,requests=[],[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
    if mobile:
        page.set_content((output/'H-Form-Anatomy.html').read_text())
    else:
        page.goto(url+'#motion')
    page.wait_for_selector('canvas')
    def click(selector):
        item=page.locator(selector)
        item.tap() if mobile else item.click()
    def settle():
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
    def capture(label):
        settle()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight')
        page.screenshot(path=output/f'{w}-{label}.png')
    assert page.locator('.styles [aria-pressed=true]').inner_text()=='Studio'
    if mobile:
        assert page.locator('#controls').is_hidden()
        click('#motion')
    assert page.locator('#controls').is_visible()
    assert page.locator('#play').get_attribute('aria-pressed')=='false'
    for mode,angle in [('turn',1),('nod',0),('bend',1),('roll',2)]:
        page.locator('#movement').select_option(mode)
        page.locator('#scrub').fill('500')
        capture(mode+'-end')
        click('.angles button:nth-child('+str(angle+1)+')')
        page.locator('#scrub').fill('0')
        capture(mode+'-start')
        if not mobile:
            page.locator('#scrub').fill('750')
            capture(mode+'-return')
        if mode=='bend':
            # Hit the colour on a rendered limb. The first ray hit, not the
            # screen half or nearest projected landmark, must decide the ID.
            from io import BytesIO
            from PIL import Image
            import numpy as np
            click('.angles button:first-child')
            for muscle in (5,6):
                click(f'[data-muscle="{muscle}"]')
            def tap_colour(muscle):
                el=page.locator(f'[data-muscle="{muscle}"]')
                assert el.get_attribute('aria-pressed')=='true'
                settle()
                canvas=page.locator('canvas')
                box=canvas.bounding_box()
                im=np.asarray(Image.open(BytesIO(canvas.screenshot())).convert('RGB')).astype(float)
                red,green,blue=im.transpose(2,0,1)
                pixels=(red-blue>85)&(red>135)&((green/red.clip(1)>.48) if muscle==6 else (green/red.clip(1)<.43))
                yy,xx=np.nonzero(pixels)
                assert len(xx)>35
                k=np.argmin((xx-np.median(xx))**2+(yy-np.median(yy))**2)
                x=box['x']+(xx[k]+.5)*box['width']/im.shape[1]
                y=box['y']+(yy[k]+.5)*box['height']/im.shape[0]
                (page.touchscreen.tap if mobile else page.mouse.click)(x,y)
                assert el.get_attribute('aria-pressed')=='false'
            capture('biceps')
            tap_colour(5)
            page.locator('#scrub').fill('140')
            click('.angles button:nth-child(2)')
            capture('biceps-short')
            tap_colour(6)
            click('[data-muscle="5"]')
            click('.styles button:nth-of-type(2)')
            capture('biceps-natural')
            tap_colour(5)
            click('.styles button:nth-of-type(1)')
        if mode=='roll':
            assert page.locator('#biceps').is_hidden()
        if mode=='turn':
            for j in [2,3,4,5,1]:
                click('.styles button:nth-of-type('+str(j)+')')
                settle()
                assert page.locator('#scrub').input_value()==('0' if mobile else '750')
                capture('turn-style-'+str(j))
    # Hand focus tracks the posed wrist. Reset must restore both the camera
    # and the mesh and stop the frame loop.
    click('nav button:nth-of-type(4)')
    capture('hand')
    click('#play')
    before=page.locator('#scrub').input_value()
    page.wait_for_function("old=>document.getElementById('scrub').value!==old",arg=before)
    page.locator('#scrub').fill('380')
    settle()
    assert page.locator('#play').get_attribute('aria-pressed')=='false'
    assert page.locator('#scrub').input_value()=='380'
    click('#reset')
    assert page.locator('#controls').is_hidden()
    assert page.locator('nav button').first.get_attribute('aria-pressed')=='true'
    capture('reset')
    if mobile:
        assert not requests, requests
        page.set_viewport_size({'width':844,'height':390})
        click('#motion')
        capture('landscape')
    else:
        page.emulate_media(reduced_motion='no-preference')
        click('#motion')
        assert page.locator('#play').get_attribute('aria-pressed')=='true'
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_selector('#play[aria-pressed=false]')
    assert not errors,errors
    print(w,h,'OK',len(requests),'HTTP requests',flush=True)
    page.close()


if __name__=='__main__':
    out=Path(sys.argv[1]).resolve()
    out.mkdir(exist_ok=True,parents=True)
    (out/'H-Form-Anatomy.html').write_text(offline())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
                                    args=['--enable-unsafe-swiftshader'])
        for mobile in [True,False]:
            exercise(browser,sys.argv[2],out,mobile)
        browser.close()
