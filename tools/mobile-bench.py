"""Repeat the same local cold and warm opens, without sending real account data."""
import runpy,sys
from pathlib import Path
from datetime import datetime,timezone
out=sys.argv[1:]
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
public=repo/'public'
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=public)) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 calls=[]
 def api(route):
    url=route.request.url
    if 'body-activity' in url:calls.append(url.split('kind=')[1].split('&')[0])
    items=[{'id':'a','primary':'chest','secondary':[]}] if 'templates' in url else [{'id':'w','date':datetime.now(timezone.utc).isoformat(),'exercises':[{'id':'a','name':'Bench press','sets':5}]}] if 'workouts' in url else []
    route.fulfill(json={'pages':1,'items':items},headers={'X-HForm-View':'test-login','X-HForm-Session-Expires':'2099-01-01T00:00:00Z'})
 page.route('**/api/**',api)
 page.add_init_script("""{
 const orig=window.fetch;
 window.fetch=async function(path,...args){
   if(String(path).includes('/api/body-activity'))await new Promise(r=>setTimeout(r,180));
   return orig.call(window,path,...args)
 };
 const p=WebGL2RenderingContext.prototype;
 for(const fn of ['compileShader','linkProgram','getProgramInfoLog','getProgramParameter']){
   const f=p[fn];p[fn]=function(...a){const now=performance.now();try{return f.apply(this,a)}finally{window.shaderTime+=performance.now()-now}}
 }
 Object.defineProperty(navigator,'connection',{value:{saveData:true}});
}""")
 src=(public/'model4322.js').read_text().replace('function tick(now){','function tick(now){window.ticks++;').replace('await Promise.all(jobs);','await Promise.all(jobs);window.loadedAt=performance.now();').replace('renderer.render(world,camera)','renderer.render(world,camera);if(!window.drawAt){window.drawAt=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>window.shown=performance.now()))}')
 page.route('**/model4322.js*',lambda r:r.fulfill(body=src,content_type='application/javascript'))
 page.goto(f'http://127.0.0.1:{server.server_port}/app#home',wait_until='domcontentloaded')
 page.wait_for_function('!!window.hfRead && !!customElements.get("hf-model")')
 for move in ['Pull-up','Pull-up','','']:
    calls.clear()
    result=page.evaluate("""async move=>{
      const root=document.createElement('section');root.className=move?'':'hfBody';document.body.prepend(root);
      const m=document.createElement('hf-model');if(move)m.setAttribute('move',move);
      window.ticks=window.shown=window.shaderTime=window.drawAt=window.loadedAt=0;
      const start=performance.now();
      let summary=0;
      const observer=new MutationObserver(()=>{if(!summary&&m.querySelector('.hfActivityLine')?.textContent.includes('5 mapped'))summary=performance.now()});
      observer.observe(root,{childList:true,subtree:true});
      root.append(m);
      while((!shown||(!move&&!summary))&&performance.now()-start<18000)await new Promise(r=>setTimeout(r,12));
      const delta=t=>t?Math.round(t-start):null;
      const before=ticks;await new Promise(r=>setTimeout(r,600));
      const log={move:move||'Body',assets:delta(loadedAt),shaderCallsMs:Math.round(shaderTime),firstDraw:delta(drawAt),twoRAF:delta(shown),summary:delta(summary),idleTicks:ticks-before};
      observer.disconnect();root.remove();return log
    }""",move)
    print(result,calls,flush=True)
    assert not errors,errors
    assert result['firstDraw'] and (move or result['summary'])
 b.close()
 server.shutdown()
