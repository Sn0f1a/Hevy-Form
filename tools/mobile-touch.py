"""Exercise Chromium's touch pipeline against the actual 3D model on localhost."""
import runpy,sys
from pathlib import Path
out=Path(sys.argv[1]) if len(sys.argv)>1 else None
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
if out:out.mkdir(exist_ok=True,parents=True)
public=repo/'public'
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=public)) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 errors=[]
 expect.set_options(timeout=18000)
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/api/**',lambda r:r.fulfill(json={'pages':1,'items':[]},headers={'X-HForm-View':'test-login','X-HForm-Session-Expires':'2099-01-01T00:00:00Z'}))
 src=(public/'model4322.js').read_text().replace('const api={render,renderer,grid','const api=window.fixture={render,renderer,grid')
 page.route('**/model4322.js*',lambda r:r.fulfill(body=src,content_type='application/javascript'))
 page.goto(f'http://127.0.0.1:{server.server_port}/app?bodyView=Anatomy#body',wait_until='domcontentloaded')
 loc=page.locator
 page.wait_for_function('window.fixture?.camera.top>10')
 session=page.context.new_cdp_session(page)
 dock=loc('.hfDock')
 canvas=loc('.hfBody canvas')
 def touch(kind,*pairs):
    session.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[{'id':i,'x':x,'y':y} for i,(x,y) in enumerate(pairs)]})
 x,y=canvas.evaluate('e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
 top=page.evaluate('fixture.camera.top')
 touch('Start',(x-42,y),(x+42,y))
 touch('Move',(x-76,y+20),(x+76,y+20))
 touch('End')
 page.wait_for_function('top=>fixture.camera.top<top*.85',arg=top)
 expect(dock).to_be_hidden()
 touch('Start',(x,y))
 touch('Move',(x+100,y))
 touch('End')
 page.wait_for_function('Math.abs(fixture.camera.position.x)>180')
 expect(dock).to_be_hidden()
 loc('.hfTools button').nth(2).tap()
 page.wait_for_function('top=>Math.abs(fixture.camera.top-top)<.5',arg=top)
 loc('.hfLight').tap()
 page.wait_for_function('fixture.camera.position.z< -400')
 loc('.hfLight').tap()
 page.wait_for_function('fixture.camera.position.z>440')
 print('pinch, swipe, reset, back and front OK',flush=True)
 pos=canvas.evaluate("""e=>{
  const r=e.getBoundingClientRect();
  for(const y of [.4,.38,.32,.28,.18,-.34])for(const x of [.05,.1,-.05,-.1]){
   if(fixture.pick(x,y)>=0)return [r.x+r.width*(1+x)/2,r.y+r.height*(1-y)/2]
  }
 }""")
 assert pos
 page.touchscreen.tap(*pos)
 expect(dock).to_be_visible()
 expect(loc('.hfSheetTitle strong')).to_be_visible()
 print('tap',loc('.hfSheetTitle strong').inner_text(),flush=True)
 loc('.hfSheetClose').tap()
 expect(dock).to_be_hidden()
 page.evaluate("""async()=>{
  const b=document.querySelector('.hfBrowse'),dock=document.querySelector('.hfDock');
  b.click();await new Promise(r=>setTimeout(r,115));b.click();
  if(!dock.inert)throw Error('close never started');
  b.click()
 }""")
 expect(dock).to_be_visible()
 page.wait_for_timeout(410)
 assert dock.evaluate('e=>!e.hidden&&!e.inert&&getComputedStyle(e).opacity==="1"')
 loc('.hfSheetClose').tap()
 expect(dock).to_be_hidden()
 for w,h in [(390,844),(844,390),(320,568),(768,1024)]:
    page.set_viewport_size({'width':w,'height':h})
    page.wait_for_timeout(550)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),w
    sizes=page.evaluate("""[...document.querySelectorAll('.hfBody .hfTools button,.hfBody .hfLight')].map(e=>{
     const r=e.getBoundingClientRect();
     return [r.width,r.height,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===e]
    })""")
    print(w,sizes,flush=True)
    if out:page.screenshot(path=str(out/f'{w}-touch.png'))
    assert len(sizes)>=5 and all(a>=44 and b>=44 and ok for a,b,ok in sizes),sizes
 assert not errors,errors
 b.close()
 server.shutdown()
