"""Simulate one unavailable 3D script. Compare point picking to the full CPU map."""
from pathlib import Path
import runpy
globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})
public=repo/'public'
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=public)) as server,sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 p=b.new_page()
 errors=[];requests=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('**/api/**',lambda r:r.fulfill(status=401,json={}))
 p.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true}})")
 source=(public/'model4322.js').read_text().replace('window.hfLoadBody=loadBody;', '''window.hfLoadBody=loadBody;
 window.testAtlas=()=>[atlasPick,atlasTexture.image,atlasState];''')
 p.route('**/model4322.js*',lambda r:r.fulfill(body=source,content_type='application/javascript'))
 def engine(r):
    requests.append(r.request.url)
    if len(requests)==1:r.abort()
    else:r.continue_()
 p.route('**/three43.js',engine)
 p.goto(f'http://127.0.0.1:{server.server_port}/app#home')
 p.wait_for_function('!!window.hfLoadBody')
 assert not requests
 assert p.evaluate("()=>hfLoadBody().then(()=>false,e=>e.message==='3D engine unavailable')")
 p.evaluate('()=>Promise.all([hfLoadBody(),hfLoadBody(),hfLoadBody()])')
 assert len(requests)==2,requests
 ids=p.evaluate("""()=>{
  const [pick,img,state]=testAtlas(),n=img.width;
  if(state.probe||pick(null)!==-1)throw Error('Eager sampler');
  const c=document.createElement('canvas');c.width=c.height=n;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  const a=ctx.getImageData(0,0,n,n).data;
  const ids=new Set();
  for(let i=0;i<n*n;i++){
    const expected=a[i*4]===63||a[i*4+1]<31?-1:a[i*4];
    if(ids.has(expected)&&i%2053)continue;
    ids.add(expected);
    const x=i%n,y=Math.floor(i/n);
    if(pick({x:(x+.5)/n,y:1-(y+.5)/n})!==expected)throw Error('Mismatch at '+i);
  }
  if(state.probe.canvas.width!==1||state.probe.canvas.height!==1)throw Error('Large sampler');
  ids.delete(-1);return [...ids].sort((a,b)=>a-b)
 }""")
 print('Deferred engine, failure, shared retry and sampled atlas match. Muscle IDs:',ids)
 # The shipped 4.3.27 atlas uses 44 of the 58 label IDs.
 assert ids==[0,1,2,3,4,5,6,8,9,11,12,13,14,15,18,19,20,22,23,24,25,26,27,29,30,31,33,35,37,38,39,40,41,42,43,44,47,50,51,52,53,54,55,57]
 assert not errors,errors
 b.close()
 server.shutdown()
