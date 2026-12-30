"""Measure direct Anatomy and Home → Anatomy from fresh Chromium contexts.
Run with optional paths to additional checkouts. No account or real workouts.
"""
import json, os, runpy, sys
from pathlib import Path
roots=[Path(__file__).resolve().parents[1],*[Path(arg).resolve() for arg in sys.argv[1:]]]
sys.argv=sys.argv[:1]
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
repeats=int(os.environ.get('HF_REPEATS','3'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
 for i in range(repeats):
  for root in (roots if i%2==0 else roots[::-1]):
   with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=root/'public')) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/app'
    for direct in [True,False]:
     p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
     p.set_default_timeout(60000)
     errors=[]
     p.on('pageerror',lambda e: errors.append(str(e)))
     p.route('**/api/**',lambda r:r.fulfill(status=401,json={}))
     p.add_init_script("""{
      Object.defineProperty(navigator,'connection',{value:{saveData:true}});
      window.times={start:0};
      const root=new MutationObserver(()=>{
       if(!times.home&&document.querySelector('.hero .primary'))times.home=performance.now();
       if(!times.cover&&document.querySelector('.hfBody .loadingView img'))times.cover=performance.now();
      });
      root.observe(document,{subtree:true,childList:true});
     }""")
     source=(root/'public/model4322.js').read_text()
     anchor='renderer.render(world,camera)'
     assert source.count(anchor)==1
     source=source.replace(anchor,anchor+""";if(!times.draw){
       times.draw=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>times.raf=performance.now()));
     }""")
     p.route('**/model4322.js*',lambda r:r.fulfill(body=source,content_type='application/javascript'))
     p.goto(url+('?bodyView=Anatomy#body' if direct else '#home'),wait_until='domcontentloaded')
     if not direct:
      p.wait_for_function('times.home')
      p.evaluate("""()=>{times.start=performance.now();document.querySelector('[data-view="Anatomy"]').click()}""")
     p.wait_for_function('times.raf')
     result=p.evaluate("""()=>Object.fromEntries(Object.entries(times).filter(([k])=>k!=='start')
      .map(([k,v])=>[k,Math.round(v-(k==='home'?0:times.start))]))""")
     assert not errors,errors
     assert result['cover']<=result['draw']<=result['raf']
     print(json.dumps(dict(run=i,root=root.name,direct=direct,**result)),flush=True)
     p.close()
    server.shutdown()
 b.close()
