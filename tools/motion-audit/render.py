"""Headless WebGL regression sheets. Requires Python Playwright and Chromium."""
import argparse
import base64
import functools
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import threading
from playwright.sync_api import sync_playwright

public=Path(__file__).resolve().parents[2]/'public'
args=argparse.ArgumentParser()
args.add_argument('output',type=Path)
args.add_argument('--update-covers',action='store_true')
args.add_argument('--covers-only',action='store_true',help='Only refresh the thumbnails for the selected guides')
args.add_argument('--only',nargs='+')
opts=args.parse_args()
opts.output.mkdir(exist_ok=True,parents=True)

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Local,directory=public))
threading.Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.route("**/api/**",lambda r:r.fulfill(json={"pages":1,"items":[]}))
    page.goto(f'http://127.0.0.1:{server.server_port}/coach-v4322.html#home',wait_until='domcontentloaded')
    names=page.evaluate("""async()=>{
      await hfLoadBody(true);
      const canvas=document.createElement("canvas");
      const view=hfScene(canvas);
      window.capture=(name,cover,variant='')=>{
        const shots=cover?[[name===''?0:.31,/^Weighted|weighted|Assisted pull-up/.test(name)?-.27:0,0]]:
          [[0,0,0],[1/6,0,0],[1/3,0,0],[.5,0,0],[.5,'side'],[.5,'front'],
           [.5,'back'],[.5,'left'],[2/3,'diagonal'],[.75,'below'],[5/6,'above'],[1,0,0]];
        const fixed=new Map();
        const size=cover?384:204;
        view.renderer.setSize(size,size,false);
        view.grid.visible=!cover;
        const out=document.createElement('canvas'),ctx=out.getContext('2d');
        out.width=size*shots.length;out.height=size;
        ctx.fillStyle=cover?'#1a232a':'#101513';
        ctx.fillRect(0,0,out.width,out.height);
        for(let i=0;i<shots.length;i++){
          const [phase,angle,tilt]=shots[i];
          let ax=angle,ay=tilt;
          if(typeof angle==='string'){
            const [,,,,yaw,pitch]=view.render.cam;
            ax=({side:Math.PI/2,left:-Math.PI/2,front:0,back:Math.PI,diagonal:Math.PI/4,above:0,below:0})[angle]-yaw;
            ay=(angle==='above'?1.39:angle==='below'?-1.39:0)-pitch;
          }
          view.render(name,phase,ax,ay,1,null,true,0,null,{variant});
          // A camera underneath the opaque track sees only its backing.
          // Hide the track just for this anatomical inspection, then restore it.
          if(name==='Walking lunge'&&angle==='below'){
            const world=view.grid.parent;
            const track=['Track backing','Walking lane'].map(label=>world.getObjectByName(label));
            const visible=track.map(m=>m.visible);
            track.forEach(m=>m.visible=false);
            try{view.renderer.render(world,view.camera)}
            finally{track.forEach((m,j)=>m.visible=visible[j])}
          }
          const matrix=JSON.stringify([view.camera.matrixWorld.elements,view.camera.projectionMatrix.elements]);
          if(fixed.has(angle)&&fixed.get(angle)!==matrix)throw Error('Moving camera: '+name);
          fixed.set(angle,matrix);
          ctx.drawImage(canvas,i*size,0)
        }
        if(!cover){
          const first=ctx.getImageData(0,0,size,size).data;
          const last=ctx.getImageData(out.width-size,0,size,size).data;
          let changed=0,lit=0;
          for(let i=0;i<first.length;i+=4){
            if(Math.abs(first[i]-last[i])>15)changed++;
            if(first[i]>40)lit++;
          }
          if(lit<300||changed>size*size*.02)throw Error('Empty frame or discontinuous loop: '+name);
        }
        return out.toDataURL('image/webp',cover?.82:.94)
      };
      return [Object.keys(hfZones),hfMotionVariants];
    }""")
    names,variants=names
    covers={}
    selected=opts.only or names
    for name in selected:
        index=names.index(name)
        for variant,_ in ([] if opts.covers_only else variants.get(name,[['','']])):
            strip=page.evaluate('([n,v])=>capture(n,false,v)',[name,variant])
            suffix='-'+variant if variant else ''
            (opts.output/f'{index:02}{suffix}.webp').write_bytes(base64.b64decode(strip.split(',')[1]))
        if opts.update_covers or opts.covers_only:
            covers[name]=page.evaluate('n=>capture(n,true)',name)
        if errors: raise RuntimeError(errors)
        print(index,name,flush=True)
    (opts.output/'variants.json').write_text(json.dumps(variants))
    (opts.output/'names.json').write_text(json.dumps(names))
    if opts.update_covers or opts.covers_only:
        source=public/'model4322.js'
        prefix,previous=source.read_text().rsplit('window.hfThumb=',1)
        images=json.loads(previous.strip().rstrip(';'))
        images.update(covers)
        images['']=page.evaluate("capture('',true)")
        assert all(n in images for n in names)
        source.write_text(prefix+'window.hfThumb='+json.dumps(images,separators=(',',':'))+';')
    browser.close()
server.shutdown()
