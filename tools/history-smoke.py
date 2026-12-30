"""Reproduce the Profile → Recent workouts round trip without a real login."""
from pathlib import Path
import runpy
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 for width in [390,1280]:
  p=b.new_page(viewport={'width':width,'height':844},is_mobile=width<600,has_touch=width<600,reduced_motion='reduce')
  p.set_default_timeout(90000)
  errors=[];calls=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  date=datetime.now(timezone.utc).isoformat()
  def api(r):
    path=urlsplit(r.request.url)
    data={'pages':1,'items':[dict(id='a',title='Bench Press',muscle='chest',secondary=[],equipment='barbell')]}
    if 'kind=templates' in path.query:data={'pages':1,'items':[dict(id='a',primary='chest',secondary=[])]}
    elif path.path=='/api/body-activity':
      calls.append(path.query)
      data={'pages':1,'items':[dict(id='w',date=date,exercises=[dict(id='a',name='Bench press',sets=9)])],
            'recent':[dict(id='w',date=date,title='Chest day',exercises=[dict(name='Bench press',sets=[[120,12,None,None]])])]}
    r.fulfill(json=data,headers={'X-HForm-View':'test','X-HForm-Session-Expires':'2099-01-01T00:00:00Z'})
  p.route('**/api/**',api)
  p.goto(f'http://127.0.0.1:{server.server_port}/app#home',wait_until='domcontentloaded')
  p.locator('.pill').filter(has_text='Connected').wait_for()
  p.locator('[data-view=Activity]').click()
  p.locator('.hfActivityLine').filter(has_text='9 mapped').wait_for()
  p.evaluate("""()=>{window.firstStore=hfBodyStore.current();window.syncs=[];
    new MutationObserver(list=>{for(const r of list)for(const n of r.addedNodes)
     if(n.textContent.includes('Syncing Hevy activity'))syncs.push(1)
    }).observe(document.body,{childList:true,subtree:true})}""")
  def nav(tab):p.locator('nav button').filter(has_text=tab).click()
  nav('Profile')
  p.get_by_text('Recent workouts',exact=True).click()
  p.locator('.hfWorkoutHistory summary').click()
  p.get_by_text('120 kg × 12 reps').wait_for()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  p.screenshot(path=f'/tmp/recent-{width}.png')
  nav('Home')
  nav('Body')
  p.locator('.hfActivityLine').filter(has_text='9 mapped').wait_for()
  assert p.evaluate('firstStore===hfBodyStore.current() && !syncs.length')
  assert calls==['kind=workouts&page=1'] and not errors,(calls,errors)
  nav('Profile')
  p.get_by_text('Recent workouts',exact=True).click()
  p.locator('.hfWorkoutHistory summary').wait_for()
  p.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'hf-signed-out'}))")
  p.locator('.hfWorkoutHistory summary').wait_for(state='detached')
  assert p.evaluate('!hfBodyStore.current()')
  print(width,'single activity read, same snapshot, no sync message, logout cleared cards',flush=True)
  p.close()
 b.close()
 server.shutdown()
