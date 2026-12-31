"""Use synthetic camera tracks, vision and wake lock. Real local MediaRecorder."""
import runpy,sys
from pathlib import Path
out=Path(sys.argv[1]) if len(sys.argv)>1 else None
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
if out:out.mkdir(exist_ok=True,parents=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 errors=[]
 page.set_default_timeout(20000)
 expect.set_options(timeout=15000)
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/vision_bundle.mjs',lambda r:r.fulfill(content_type='application/javascript',headers={'Access-Control-Allow-Origin':'*'},body="""
 export const FilesetResolver={forVisionTasks:async()=>({})};
 export const PoseLandmarker={createFromOptions:async()=>({close(){},detectForVideo(){
 return {landmarks:[]}
 }})}
 """))
 page.add_init_script("""{
 window.locks=0; window.tracks=[];
 Object.defineProperty(navigator,'wakeLock',{value:{request:async type=>{
  if(type!=='screen'||window.deny)throw Error('refused');
  if(window.delay)await new Promise(r=>window.resolveLock=r);
  window.locks++;return {release:async()=>{window.locks--}}
 }}});
 navigator.mediaDevices.enumerateDevices=async()=>[];
 navigator.mediaDevices.getUserMedia=async({video})=>{
  const c=document.createElement('canvas'),ctx=c.getContext('2d');
  c.width=640;c.height=360;
  const s=c.captureStream(20),track=s.getVideoTracks()[0];
  const id=setInterval(()=>{
    if(track.readyState==='ended')return clearInterval(id);
    ctx.fillStyle='#192e38';ctx.fillRect(0,0,640,360);
    ctx.fillStyle='#97e3bd';ctx.fillRect(60,40,12,270);
  },45);
  const facingMode=video.facingMode.exact||video.facingMode.ideal||'user';
  const settings={facingMode,zoom:1,torch:false};
  track.getSettings=()=>({...settings});
  track.getCapabilities=()=>facingMode==='environment'?{torch:true,zoom:{min:1,max:4,step:.1}}:{};
  track.applyConstraints=async opts=>Object.assign(settings,opts.advanced[0]);
  window.tracks.push(track);
  return s
 };
}""")
 page.add_init_script("""{
  window.permission=new EventTarget();
  permission.state=sessionStorage.testState||'granted';
  navigator.permissions.query=async descriptor=>{
    if(descriptor.name!=='camera'||permission.state==='unsupported')throw Error('unsupported')
    if(permission.state==='delayed'&&!window.resolveCameraPermission)await new Promise(r=>window.resolveCameraPermission=r);
    return permission
  };
 }""")
 page.goto(f'http://127.0.0.1:{server.server_port}/app/motion')
 loc=page.locator
 for action in ['hidden','disconnect','late','denied','pagehide']:
    page.evaluate("action=>{window.delay=action==='late';window.deny=action==='denied'}",action)
    loc('#open').click()
    expect(loc('#record')).to_be_enabled()
    assert loc('#view').evaluate("e=>getComputedStyle(e).scale")==('-1 1' if action=='hidden' else 'none')
    if action=='hidden':
        expect(loc('#lamp')).to_be_disabled()
        loc('#flip').click()
        expect(loc('#record')).to_be_enabled()
        assert loc('#view').evaluate("e=>getComputedStyle(e).scale")=='none'
        loc('#lamp').click()
        loc('#zoom').evaluate("e=>{e.value=2;e.dispatchEvent(new Event('input'))}")
        expect(loc('#zl')).to_have_text('Camera zoom · 2×')
        assert page.evaluate('tracks.at(-1).getSettings().torch===true')
        loc('#flash').click()
        expect(loc('#lamp')).to_have_attribute('aria-pressed','false')
        assert page.evaluate('tracks.at(-1).getSettings().zoom===2')
        print('Switch, torch and zoom constraints OK',flush=True)
    loc('#record').click()
    expect(loc('#tracking')).to_have_text('Tracking paused')
    expect(loc('#liveTime')).not_to_have_text('0:00')
    assert page.evaluate('locks')==(0 if action in ('late','denied') else 1)
    if action=='hidden':
        for w,h in [(390,844),(844,390),(320,568)]:
            page.set_viewport_size({'width':w,'height':h})
            page.wait_for_timeout(240)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),w
            assert page.evaluate("document.getElementById('tracking').getBoundingClientRect().bottom <= document.getElementById('end').getBoundingClientRect().top"),w
            if out:page.screenshot(path=str(out/f'{w}-recording.png'))
        page.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden")
    elif action=='disconnect':page.evaluate("tracks.at(-1).dispatchEvent(new Event('ended'))")
    elif action=='pagehide':page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    else:loc('#end').click()
    if action=='late':page.evaluate('resolveLock()')
    expect(loc('#liveMeter')).to_be_hidden()
    if action!='pagehide':
        expect(loc('#review')).to_be_visible()
        assert loc('#view').evaluate("e=>getComputedStyle(e).scale")=='none'
        loc('#closeReview').click()
    assert page.evaluate("locks===0&&tracks.every(t=>t.readyState==='ended')")
    assert not errors,errors
    print(action,'OK',flush=True)
 page.set_viewport_size({'width':390,'height':844})
 page.set_default_timeout(20000)
 page.route('**/api/**',lambda r:r.fulfill(json={'items':[],'pages':1}))
 base=f'http://127.0.0.1:{server.server_port}'
 page.goto(base+'/app#coach')
 loc('.entry').first.click()
 launch=loc('.moveDialog a[href*="/app/motion?exercise="]')
 expect(launch).to_be_visible(timeout=20000)
 launch.click()
 page.wait_for_url('**/app/motion?exercise=*')
 expect(loc('#record')).to_be_visible()
 expect(loc('#record')).to_be_enabled()
 assert page.evaluate("tracks.length===1 && !sessionStorage.getItem('hf-camera-launch')")
 assert not loc('#liveMeter').is_visible()
 assert not loc('#setup').is_visible()
 print('Granted Open coach previews once without recording OK',flush=True)
 if out:page.screenshot(path=str(out/'390-preview.png'))
 page.evaluate("""Object.defineProperty(document,'hidden',{value:true,configurable:true});
 document.dispatchEvent(new Event('visibilitychange'))""")
 assert page.evaluate("tracks.every(t=>t.readyState==='ended')")
 page.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
 expect(loc('#record')).to_be_visible()
 expect(loc('#record')).to_be_enabled()
 assert page.evaluate("tracks.length===2")
 page.evaluate("permission.state='denied';permission.dispatchEvent(new Event('change'))")
 expect(loc('#setup')).to_be_visible()
 assert page.evaluate("tracks.every(t=>t.readyState==='ended')")
 print('Restored preview and revoked permission OK',flush=True)
 page.reload()
 expect(loc('#open')).to_be_visible()
 assert page.evaluate("!tracks.length")
 for state in ['denied','prompt','unsupported','delayed']:
    page.evaluate("""state=>{
     sessionStorage.testState=state;
     sessionStorage.setItem('hf-camera-launch',JSON.stringify({exercise:document.querySelector('#exercise').value,at:Date.now()}))
    }""",state)
    page.reload()
    expect(loc('#open')).to_be_visible()
    if state=='denied':expect(loc('#status')).to_contain_text('Camera access is off')
    assert page.evaluate("!tracks.length")
    if state=='delayed':
        loc('#open').click()
        expect(loc('#record')).to_be_enabled()
        loc('#clear').click()
        page.evaluate("permission.state='granted';resolveCameraPermission()")
        assert page.evaluate("tracks.length===1&&tracks[0].readyState==='ended'")
    print('Permission',state,'OK',flush=True)
 assert not errors,errors
 b.close()
 server.shutdown()
