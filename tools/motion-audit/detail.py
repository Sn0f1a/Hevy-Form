"""Fixed orthographic close-ups of the shipped WebGL scene. Synthetic data only."""
import base64, functools, json, os, shutil, sys, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
public=Path(os.environ.get('HF_REFERENCE',Path(__file__).resolve().parents[2]))/'public'
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
pull='Pull-up'
curl='Cable biceps curl'
shots={
 'hang':(pull,0,20,173,-6,53,.15,0),
 'rear':(pull,0,20,173,-6,53,3.55,-.34),
 'inside':(pull,.22,23,194,-6,56,1.04,-.61),
 'under':(pull,.5,24,213,-16,57,.83,-.71),
 'back':(pull,.5,20,215,-17,56,2.77,-.27),
 'curl':(curl,.5,24,126,12,52,1.72,.13),
 'hangside':(pull,0,20,173,-6,49,1.3,-.24),
 'side':('',0,17,132,0,42,.53,0),
 'rib':('',0,16,125,4,30,.20,-.26),
 'thigh':('',0,2,81,1,29,2.88,-.25),
 'lateral':('Push-up',0,0,50,53,60,1.12,-.2),
 'insideleg':('',0,0,79,1,31,-.23,-.76),
 'leg':('',0,0,85,0,40,.12,-.14),
 'face':('',0,0,163,0,32,.46,.05),
 'foot':('',0,13,5,5,29,.46,.97),
 'hand':('',0,31,85,4,26,-.27,0),
 'grip':(pull,0,28,229,0,23,.57,.53),
 'cable':(curl,.25,26,79,85,165,2.76,.08),
 'crown':(curl,0,31,137,85,54,2.87,.42),
 'pin':(curl,.25,37,62,85,55,2.78,.16),
 'profile':('',0,0,163,0,31,1.42,.05),
 'arch':('',0,13,5,5,31,-1.2,.26),
}
with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Local,directory=public)) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.route("**/api/**",lambda r:r.fulfill(json={"pages":1,"items":[]}))
    page.goto(f'http://127.0.0.1:{server.server_port}/coach-v4322.html#home',wait_until='domcontentloaded')
    print(page.evaluate("""async()=>{
      const start=performance.now();await hfLoadBody(true);
      const canvas=document.createElement("canvas"),view=hfScene(canvas);
      view.renderer.setSize(472,472,false);view.grid.visible=false;
      window.frame=([name,t,x,y,z,h,yaw,pitch])=>{
        if(name&&!(name in hfZones))throw Error(name);
        view.render(name,t,0,0,1,null,true,0,null,{});
        const cam=view.render.cam;
        view.render(name,t,yaw-cam[4],pitch-cam[5],Math.max(29,h*1.35)/h,null,true,0,null,{focus:[x,y,z,h,0,0,1]});
        const {calls,triangles}=view.renderer.info.render;
        return [calls,triangles,canvas.toDataURL()]
      };
      return {setupMs:performance.now()-start};
    }"""),flush=True)
    for k in sys.argv[2:] or shots:
        calls,tris,url=page.evaluate('s=>frame(s)',shots[k])
        (out/f'{k}.png').write_bytes(base64.b64decode(url.split(',')[1]))
        if errors: raise RuntimeError(errors)
        print(k,calls,tris,flush=True)
    browser.close()
    server.shutdown()
