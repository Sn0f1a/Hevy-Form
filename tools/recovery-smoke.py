"""Simulated workouts only. Check cards on the real app and WebGL viewer."""
import runpy,sys
from pathlib import Path
out=Path(sys.argv[1]) if len(sys.argv)>1 else None
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
if out:out.mkdir(exist_ok=True,parents=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 expect.set_options(timeout=30000)
 page.on('pageerror',lambda e: errors.append(str(e)))
 loc=page.locator
 headers={'X-HForm-View':'test-login','X-HForm-Session-Expires':'2099-01-01T00:00:00Z'}
 history=[{'id':f'w{i}','title':f'Upper {i}','date':(datetime.now(timezone.utc)-timedelta(days=i,hours=1)).isoformat(),
 'exercises':[{'id':'a','index':0,'name':'Bench press','sets':9 if not i else 5,'failureSets':1}]} for i in [0,8,15,22,29]]
 def api(route):
    url=route.request.url
    rows=history if 'kind=workouts' in url else [{'id':'a','title':'Bench Press','muscle':'chest','primary':'chest','equipment':'barbell','custom':False,'secondary':[]}]
    route.fulfill(json={'pages':1,'items':rows},headers=headers)
 page.route('**/api/**',api)
 def shot(name):
    assert not errors,errors
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    if out:page.screenshot(path=str(out/f'{name}.png'))
    print(name,'OK',flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/app?bodyView=Recovery#body',wait_until='domcontentloaded')
 expect(loc('.hfActivityLine')).to_contain_text('1 group above usual')
 loc('.hfRestLegend .hfRank').click()
 loc('.hfRestRow').filter(has_text='Chest').click()
 expect(loc('.hfActivityCard')).to_contain_text('5 usual (+4)')
 expect(loc('.hfActivityCard')).to_contain_text('High volume')
 shot('group')
 loc('.hfCheck summary').first.click()
 loc('.hfCheck select').click()
 loc('.picker22 .item22').filter(has_text='Sharp or unusual pain').click()
 expect(loc('.hfCheck [role=status]')).to_contain_text('urgent care')
 loc('.hfCheck [role=status]').scroll_into_view_if_needed()
 shot('advice')
 loc('.hfCheck summary').filter(has_text='Recent sessions').click()
 expect(loc('.hfCheck a[href*="hevy.com/workout/"]')).to_have_count(3)
 loc('.hfCheck summary').filter(has_text='Sources').click()
 expect(loc('.hfCheck a[href*="doi.org"]')).to_have_count(3)
 loc('.hfCheck a').last.scroll_into_view_if_needed()
 shot('sources')
 loc('.hfSheetClose').click()
 page.evaluate("window.hfBodyStore.reset()")
 expect(loc('.hfActivityLine')).to_contain_text('Continue with Hevy')
 shot('reset')
 b.close()
 server.shutdown()
