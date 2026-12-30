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
 noteReads=[]
 def api(route):
    url=route.request.url
    if 'kind=note' in url:
        noteReads.append(1)
        route.fulfill(json={'text':'Fick ont i vänster armbåge <img>'},headers=headers)
        return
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
 history[0]['page']=1
 history[0]['exercises'][0]['note']={'area':'elbow','side':'left','kind':'discomfort'}
 history[0]['exercises'].append({'id':'b','name':'Shoulder press','sets':2,'index':1,'performanceDrop':{'before':12,'after':2},'dropContext':{'failure':True,'weight':120,'rpe':10}})
 loc('.hfRefresh').click()
 expect(loc('.hfActivityLine')).to_contain_text('Workout notes')
 loc('.hfActivityLine button').filter(has_text='Workout notes').click()
 expect(loc('.hfSignalCard')).to_have_count(2)
 expect(loc('.hfSignalCard').first).to_contain_text('elbow · left')
 assert len(noteReads)==0
 loc('.hfEvent button').filter(has_text='View original note').click()
 expect(loc('.hfOriginal')).to_have_text('Fick ont i vänster armbåge <img>')
 assert len(noteReads)==1 and not loc('.hfOriginal img').count()
 loc('.hfEvent summary').filter(has_text='Confirm or correct').click()
 loc('select[aria-label=Area]').select_option('1')
 loc('select[aria-label=Side]').select_option('right')
 loc('.hfEvent button').filter(has_text='Confirm').click()
 expect(loc('.hfSignalCard').first).to_contain_text('Shoulders · right')
 shot('confirmed')
 loc('.hfEvent button').filter(has_text='Mark as resolved').first.click()
 expect(loc('.hfSignalCard').first).to_contain_text('Resolved')
 loc('.hfEvent select[aria-label="What happened?"]').select_option('fatigue')
 expect(loc('.hfSignalCard').last).to_contain_text('Your answer · Fatigue')
 expect(loc('.hfEvent select[aria-label="What happened?"]')).to_have_count(0)
 loc('.hfSignalCard').last.locator('button').filter(has_text='Clear my answer').click()
 loc('.hfEvent select[aria-label="What happened?"]').select_option('pain')
 expect(loc('.hfSignalCard').last).to_contain_text('You reported discomfort')
 loc('.hfSignalCard').last.scroll_into_view_if_needed()
 shot('review')
 assert page.evaluate("!JSON.stringify(localStorage).includes('Fick ont')")
 loc('.hfSheetClose').click()
 page.evaluate("window.hfBodyStore.reset()")
 expect(loc('.hfActivityLine')).to_contain_text('Continue with Hevy')
 shot('reset')
 b.close()
 server.shutdown()
