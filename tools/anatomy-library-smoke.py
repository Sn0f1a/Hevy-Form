"""Test real library and Lab UI with synthetic template responses."""
from pathlib import Path
import re
import runpy
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})

with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    # A regular app visit must keep its normal catalog and load no lab assets.
    base=f'http://127.0.0.1:{server.server_port}/app'
    normal=browser.new_page(reduced_motion='reduce')
    assets=[]
    normal.on('request',lambda r:assets.append(r.url) if '/anatomy-lab/' in r.url else None)
    normal.route('**/api/**',lambda r:r.fulfill(status=401,json={}))
    normal.goto(base+'#exercises')
    normal.get_by_placeholder('Search exercises').fill('curl')
    normal.locator('.entry').filter(has_text=re.compile(r'^Biceps Curl \(Dumbbell\)')).click()
    assert not normal.locator('.anatomyLaunch').count() and not assets
    normal.close()
    print('Default route OK',flush=True)
    for width,height,connected in [(390,844,True),(568,320,False)]:
        page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True,reduced_motion='reduce')
        page.set_default_timeout(60000)
        errors,lab=[],[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r:lab.append(r.url) if '/anatomy-lab/' in r.url else None)
        rows=[dict(id=i,title=t+' (Dumbbell)',muscle='biceps',equipment='dumbbell',custom=False,type='weight_reps')
              for i,t in [('37FCC2BB','Bicep Curl'),('7E3BC8B6','Hammer Curl'),('C01F58D1','Seated Incline Hammer Curl')]]
        page.route('**/api/**',lambda r:r.fulfill(json={'items':rows if '/api/exercises' in r.request.url else [],'pages':1}) if connected else r.fulfill(status=401,json={}))
        page.goto(base+'?anatomy=preview#exercises')
        search=page.get_by_placeholder('Search exercises')
        search.fill('curl')
        if connected:
            page.locator('.entry').filter(has_text='Seated Incline').tap()
            assert not page.locator('.anatomyLaunch').count()
            page.locator('.moveTop .close').tap()
        page.get_by_role('button',name='3D',exact=True).tap()
        assert not lab
        for mode,title in [('hammer','Hammer Curl'),('curl','Biceps Curl (Dumbbell)')]:
            entry=page.locator('.entry').filter(has_text=re.compile('^'+re.escape(title)))
            assert entry.count()==1,page.locator('.entry').all_inner_texts()
            entry.tap()
            y=page.evaluate('scrollY')
            page.locator('.anatomyLaunch').tap()
            frame=page.frame_locator('.anatomyPreview iframe')
            frame.locator('canvas').wait_for()
            expect(frame.locator('main')).to_have_attribute('data-mode',mode)
            assert not frame.locator('#movement,.styles,#map').count()
            assert not any(url.endswith(('faces.bin','press.bin')) for url in lab)
            expect(frame.locator('#play')).to_have_text('Play')
            frame.locator('#play').tap()
            expect(frame.locator('#scrub')).not_to_have_value('0',timeout=20000)
            frame.locator('#scrub').fill('500')
            expect(frame.locator('#readout')).to_have_text('106°',timeout=30000)
            frame.locator('#frame').press('ArrowRight')
            frame.locator('#reset').tap()
            frame.locator('#forearms' if mode=='curl' else '#biceps').tap()
            expect(frame.locator('#scrub')).to_have_value('500')
            expect(frame.locator('#play')).to_have_text('Play')
            if output:page.screenshot(path=output/f'{width}-{mode}.png')
            if mode=='hammer':page.locator('.anatomyBack').tap()
            else:frame.locator('#scrub').press('Escape')
            page.locator('.anatomyPreview iframe').wait_for(state='detached')
            assert page.locator('.moveDialog').is_visible()
            page.locator('.moveTop .close').tap()
            assert page.locator('.chips [aria-pressed=true]').inner_text()=='3D'
            assert search.input_value()=='curl' and page.evaluate('scrollY')==y
            assert not errors,errors
            print(width,mode,y,'OK',flush=True)
        page.close()
    browser.close()
