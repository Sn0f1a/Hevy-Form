"""Sample the motion UI in Chromium on desktop and a touch viewport."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright
from review import offline


def check_arm_controls(page):
    # A fully visible page can still have absolute controls over the header or muscle buttons.
    blocked = page.evaluate("""() => {
        const stage = document.querySelector('.stage').getBoundingClientRect();
        return [...document.querySelectorAll('.stage button, #arm-study button, #forearm-layer')].filter(button => {
            if (!button.getClientRects().length) return false;
            const r = button.getBoundingClientRect();
            if (button.closest('.stage') && (r.top < stage.top || r.bottom > stage.bottom)) return true;
            return !button.contains(document.elementFromPoint(r.left+r.width/2, r.top+r.height/2));
        }).map(button => button.id || button.innerText);
    }""")
    assert not blocked, blocked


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
            from scipy.ndimage import distance_transform_edt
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
                # Read hue differences, since the neutral highlights and contact
                # shadows vary with pose, camera and the curvature of the arm.
                if muscle in (4,7,10,13,49,52):
                    pixels=(blue-red>45)&(green-red>55)
                elif muscle in (1,3,6,9,12,51,54):
                    pixels=(green-blue>36)&(red-green>7)
                else:
                    pixels=(red-green>36)&(red-blue>45)&(green-blue<.4*(red-green))
                yy,xx=np.nonzero(pixels)
                assert len(xx)>35,(muscle,len(xx))
                k=np.argmax(distance_transform_edt(pixels)[yy,xx])
                x=box['x']+(xx[k]+.5)*box['width']/im.shape[1]
                y=box['y']+(yy[k]+.5)*box['height']/im.shape[0]
                if not mobile:
                    page.mouse.move(x,y)
                    assert el.get_attribute('data-hover') is not None, muscle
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
            click('[data-region="triceps"]')
            assert page.locator('#scrub').input_value()=='140'
            assert page.locator('#projection').is_hidden()
            capture('triceps')
            tap_colour(8)
            tap_colour(9)
            click('[data-muscle="10"]')
            assert page.locator('#projection').is_visible()
            capture('triceps-deep')
            tap_colour(10)
            assert page.locator('#projection').is_hidden()
            click('[data-muscle="10"]')
            click('[data-region="delts"]')
            assert page.locator('#projection').is_hidden()
            assert page.locator('#scrub').input_value()=='140'
            capture('delts')
            tap_colour(2)
            tap_colour(3)
            tap_colour(4)
            click('[data-region="triceps"]')
            assert page.locator('#projection').is_visible()
            assert page.locator('[data-muscle="8"]').get_attribute('aria-pressed')=='false'
            click('[data-region="biceps"]')
            click('[data-muscle="7"]')
            capture('brachialis')
            tap_colour(7)
            assert page.locator('#projection').is_hidden()
        if mode=='roll':
            assert page.locator('#arm-study').is_visible()
            assert page.locator('#projection').is_hidden()
            assert page.locator('#forearm-layer').input_value()=='forearms'
            page.locator('#scrub').fill('0')
            capture('supination')
            tap_colour(11)
            page.locator('#scrub').fill('500')
            capture('pronation')
            tap_colour(12)
            tap_colour(13)
            capture('forearm-shape')
            layer=page.locator('#forearm-layer')
            for name,ids in [('flexors',(50,51,52)),('extensors',(53,54))]:
                layer.select_option(name)
                capture(name)
                check_arm_controls(page)
                for muscle in ids:
                    tap_colour(muscle)
            layer.select_option('flexors')
            assert page.locator('.parts [aria-pressed=true]').count()==0
            layer.select_option('forearms')
            assert page.locator('.parts [aria-pressed=true]').count()==0
            click('[data-muscle="13"]')
            click('[data-region="triceps"]')
            assert page.locator('#movement').input_value()=='bend'
            assert '80°' in page.locator('#readout').inner_text()
            click('[data-region="forearms"]')
            assert page.locator('#movement').input_value()=='roll'
            assert page.locator('[data-muscle="12"]').get_attribute('aria-pressed')=='false'
            page.locator('#movement').select_option('bend')
            page.locator('#scrub').fill('500')
            capture('brachioradialis-curl')
            page.locator('#movement').select_option('roll')
        if mode=='turn':
            for j in [2,3,4,5,1]:
                click('.styles button:nth-of-type('+str(j)+')')
                settle()
                assert page.locator('#scrub').input_value()==('0' if mobile else '750')
                capture('turn-style-'+str(j))
    click('nav button:nth-of-type(3)')
    assert page.locator('#play').is_hidden()
    capture('chest')
    tap_colour(0)
    tap_colour(1)
    click('[data-muscle="49"]')
    capture('pec-minor')
    assert page.locator('#projection').is_visible()
    tap_colour(49)
    assert page.locator('#projection').is_hidden()
    click('#arms')
    assert page.locator('#forearm-layer').input_value()=='forearms'
    assert page.locator('[data-muscle="12"]').get_attribute('aria-pressed')=='false'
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
        click('#arms')
        if page.locator('#forearm-layer').is_hidden():
            click('[data-region="forearms"]')
        page.set_viewport_size({'width':568,'height':320})
        for name in ['forearms','flexors','extensors']:
            page.locator('#forearm-layer').select_option(name)
            capture(name+'-compact')
            check_arm_controls(page)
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
