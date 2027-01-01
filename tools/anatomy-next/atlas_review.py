"""Verify the rendered atlas with actual pointer/touch hits on the nearest visible skin."""
from pathlib import Path
import shutil
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from playwright.sync_api import sync_playwright
from review import offline


def exercise(browser,output,width,height,url):
    mobile=width<600
    errors,requests,hits=[],[],[]
    page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,
                          has_touch=mobile,reduced_motion='reduce')
    page.set_default_timeout(60000)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
    if mobile:
        page.set_content((output/'H-Form-Anatomy.html').read_text())
    else:
        page.goto(url)
    page.wait_for_selector('canvas')
    def click(selector):
        item=page.locator(selector)
        item.tap() if mobile else item.click()
    def capture(name):
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
        assert page.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
          document.documentElement.scrollHeight<=innerHeight &&
          [...document.querySelectorAll('.parts button,.regions button,#region')].every(el=>{
            const r=el.getBoundingClientRect();
            return el.scrollWidth<=el.clientWidth+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          })"""), name
        path=output/f'{width}-{name}.png'
        page.screenshot(path=path)
        box=page.locator('canvas').bounding_box()
        im=np.asarray(Image.open(path).convert('RGB')).astype(float)
        return im[round(box['y']):round(box['y']+box['height'])],box['y']
    def hit(key,channel,photo):
        image,top=photo
        red,green,blue=image.transpose(2,0,1)
        masks=[(red-green>40)&(green-blue<.35*(red-green)),
               (green-blue>37)&(red-green>9)&(green-blue>.60*(red-green)),
               (green-red>45)&(blue-red>36)]
        mask=masks[channel]
        if page.locator('#projection').is_visible():
            mask[-55:]=False
        assert mask.sum()>18,(key,mask.sum())
        y,x=np.unravel_index(distance_transform_edt(mask).argmax(),mask.shape)
        item=page.locator(f'[data-muscle="{key}"]')
        assert item.get_attribute('aria-pressed')=='true',key
        if not mobile:
            page.mouse.move(float(x),float(y+top))
            assert item.get_attribute('data-hover') is not None,key
        (page.touchscreen.tap if mobile else page.mouse.click)(float(x),float(y+top))
        assert item.get_attribute('aria-pressed')=='false',key
        hits.append(key)
    for section in [2,4]:
        click(f'nav button:nth-of-type({section+1})')
        names=page.locator('#region option:not([hidden])').evaluate_all('els=>els.map(e=>e.value)')
        for name in names:
            page.locator('#region').select_option(name)
            items=page.locator('.parts button').evaluate_all(
                'els=>els.map(b=>[Number(b.dataset.muscle),b.hasAttribute("data-deep")])')
            print(width,name,items,flush=True)
            photo=capture(name)
            for slot,(key,deep) in enumerate(items):
                if not deep:
                    hit(key,slot,photo)
            for key,deep in items:
                if not deep:continue
                selector=f'[data-muscle="{key}"]'
                if page.locator(selector).get_attribute('aria-pressed')!='true':click(selector)
                assert page.locator('#projection').is_visible(),key
                hit(key,2,capture(name+'-'+str(key)))
                assert page.locator('#projection').is_hidden(),key
        click('#next-region')
        assert page.locator('#region').input_value()==names[0]
        click('#previous-region')
        assert page.locator('#region').input_value()==names[-1]
    assert len(set(hits))==41,hits
    click('#arms')
    assert page.locator('#play').is_visible()
    click('#reset')
    assert page.locator('#controls').is_hidden()
    assert not errors,errors
    if mobile:assert not requests,requests
    print(width,'OK',len(requests),'requests',sorted(hits),flush=True)
    page.close()


if __name__=='__main__':
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=True,parents=True)
    (out/'H-Form-Anatomy.html').write_text(offline())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
                                    args=['--enable-unsafe-swiftshader'])
        for w,h in [(390,844),(1240,880)]:
            exercise(browser,out,w,h,sys.argv[2])
        browser.close()
