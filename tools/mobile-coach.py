"""Use synthetic camera tracks, vision and wake lock. Real local MediaRecorder."""
import runpy,sys
from pathlib import Path
out=Path(sys.argv[1]) if len(sys.argv)>1 else None
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
if out:out.mkdir(exist_ok=True,parents=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 errors=[]
 page.set_default_timeout(10000)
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
  track.getSettings=()=>({facingMode:video.facingMode.exact||'user'});
  window.tracks.push(track);
  return s
 };
}""")
 page.goto(f'http://127.0.0.1:{server.server_port}/app/motion')
 loc=page.locator
 for action in ['hidden','disconnect','late','denied','pagehide']:
    page.evaluate("action=>{window.delay=action==='late';window.deny=action==='denied'}",action)
    loc('#open').click()
    expect(loc('#record')).to_be_enabled()
    assert loc('#view').evaluate("e=>getComputedStyle(e).scale")=='-1 1'
    if action=='hidden':
        loc('#flip').click()
        expect(loc('#record')).to_be_enabled()
        assert loc('#view').evaluate("e=>getComputedStyle(e).scale")=='none'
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
        loc('#clear').click()
    assert page.evaluate("locks===0&&tracks.every(t=>t.readyState==='ended')")
    assert not errors,errors
    print(action,'OK',flush=True)
 b.close()
 server.shutdown()
