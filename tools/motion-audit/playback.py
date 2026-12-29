"""Small browser regression for variant switches, real playback and WebGL ownership."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import sys
import threading
from playwright.sync_api import sync_playwright, expect

class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

public = Path(__file__).resolve().parents[2] / "public"
output = Path(sys.argv[1]) if len(sys.argv)>1 else None
if output:
    output.mkdir(parents=True,exist_ok=True)
with ThreadingHTTPServer(("127.0.0.1",0),partial(Local,directory=public)) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":360,"height":800},reduced_motion="reduce")
    page.set_default_timeout(120000)
    expect.set_options(timeout=60000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.route("**/api/**",lambda r:r.fulfill(json={"pages":1,"items":[]}))
    page.goto(f"http://127.0.0.1:{server.server_port}/coach-v4322.html#exercises")
    page.locator('.search input').fill("Sit-Up (Bodyweight)")
    page.locator('.entry').filter(has_text="Sit-Up (Bodyweight)").first.click()
    viewer=page.locator('.moveDialog hf-model')
    viewer.locator("canvas").wait_for()
    expect(viewer.locator('.hfVariant span')).to_contain_text('Crossed arms')
    viewer.get_by_role('button',name='Next variant').click()
    expect(viewer.locator('.hfVariant span')).to_contain_text('Hands behind head')
    expect(viewer.locator('.hfDetail')).to_contain_text("If your feet lift")
    expect(viewer.locator('.hfLegend span')).to_have_count(3)
    assert viewer.locator('.hfRole').evaluate_all("bs=>bs.every(b=>b.hasAttribute('aria-label'))")
    if output:
        page.screenshot(path=str(output/'variant.png'))
    viewer.get_by_role('button',name='Previous variant').click()
    expect(viewer.locator('.hfVariant span')).to_contain_text('Crossed arms')
    expect(viewer.locator('.hfPlay')).to_have_text('Play')
    viewer.locator('.hfPlay').click()
    page.wait_for_function("document.querySelector('.moveDialog hf-model input').valueAsNumber>0")
    viewer.locator('.hfPlay').click()
    page.locator('.moveDialog .close').click()
    print('Variant, legend, advice and playback OK',flush=True)
    stats=page.evaluate("""async()=>{
      await hfLoadBody(true);
      const canvas=document.createElement('canvas'),v=hfScene(canvas);
      v.renderer.setSize(144,144,false);
      const reps=[];
      for(let i=0;i<3;i++){
        for(const [move,variant,kg] of [
          ['Bench press (barbell)','',135],['Weighted pull-up','',40],['Cable biceps curl','',22.5],
          ['Assisted pull-up','single'],['Standing calf raise','step'],['Walking lunge',''],['Sit-up','head']
        ]){
          const load=kg?hfLoads.plan(kg,hfLoads.kindFor(move)):null;
          v.render(move,.25,0,0,1,null,true,0,null,{variant,load,playing:true});
          canvas.toDataURL();
        }
        reps.push({...v.renderer.info.memory,programs:v.renderer.info.programs.length});
      }
      v.dispose();
      return reps
    }""")
    print('GPU objects at the end of each run',stats,flush=True)
    assert stats[-1]==stats[-2],stats
    assert not errors,errors
    browser.close()
    server.shutdown()
