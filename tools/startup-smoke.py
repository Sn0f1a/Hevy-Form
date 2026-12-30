"""Delay the actual shell resource in a local test. Check boot, touch and deep links."""
from pathlib import Path
import runpy,sys,time
out=Path(sys.argv[1]) if len(sys.argv)>1 else None
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
if out:out.mkdir(exist_ok=True,parents=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 for width,motion in [(390,'no-preference'),(1280,'no-preference'),(390,'reduce')]:
    p=b.new_page(viewport={'width':width,'height':844},is_mobile=width<600,has_touch=width<600,reduced_motion=motion)
    errors=[];hold=[];downloads=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r: downloads.append(r.url) if '/assets/' in r.url or 'three43.js' in r.url else None)
    p.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true}})")
    p.route('**/api/**',lambda r:r.fulfill(status=401,json={}))
    p.route('**/app-shell.js*',lambda r:hold.append(r))
    base=f'http://127.0.0.1:{server.server_port}/app'
    p.goto(base+'#home',wait_until='commit')
    p.locator('.hfBootWave').wait_for()
    p.evaluate('window.bootWave=document.querySelector(".hfWave")')
    if out:p.screenshot(path=str(out/f'boot{width}-{motion}.png'))
    assert len(hold)==1 and not downloads and not errors,(hold,downloads,errors)
    until=p.evaluate("hfWave.until")
    assert (until==0)==(motion=='reduce')
    hold.pop().continue_()
    p.locator('.hero .primary').wait_for()
    assert p.evaluate("performance.now()")>=until-5
    p.locator('.hero .flow svg').wait_for()
    assert p.evaluate("bootWave===document.querySelector('.flow svg') && document.querySelectorAll('.hfWave').length===1")
    if out:p.screenshot(path=str(out/f'home{width}-{motion}.png'))
    hero=p.locator('.hero')
    active="document.querySelector('.hero').style.getPropertyValue('--flow-x')"
    if width<600:
        c=p.context.new_cdp_session(p)
        box=hero.bounding_box()
        def touch(kind,pts):c.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':pts})
        touch('Start',[{'x':box['x']+box['width']*.75,'y':box['y']+100}])
        p.wait_for_timeout(100)
        assert bool(p.evaluate(active))==(motion!='reduce')
        touch('End',[])
    else:
        hero.hover(position={'x':120,'y':70})
        p.wait_for_function(active)
        p.mouse.move(0,0)
    p.wait_for_function('!'+active)
    if motion=='reduce':assert p.evaluate('document.getAnimations().length')==0
    p.locator('.hero .primary').click()
    p.locator('.screen[aria-label=Coach]').wait_for()
    assert p.locator('.hfWave').count()==0
    p.locator('nav button').filter(has_text='Home').click()
    p.locator('.hero .flow svg').wait_for()
    assert p.evaluate("bootWave===document.querySelector('.flow svg')")
    assert not errors and not downloads,(errors,downloads)
    print(width,motion,'shared wave, interaction, idle, navigation, no speculative 3D OK',flush=True)
    p.evaluate("sessionStorage.setItem('hf-auth-return',String(Date.now()+60000))")
    p.unroute('**/app-shell.js*')
    p.reload()
    p.locator('.hero .primary').wait_for()
    assert p.evaluate("hfWave.until===0 && !sessionStorage.getItem('hf-auth-return')")
    p.close()
 b.close()
 server.shutdown()
