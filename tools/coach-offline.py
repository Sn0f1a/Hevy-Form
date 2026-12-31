"""Bundle the real local review UI and rule modules for synthetic playback only."""
import base64
from pathlib import Path
import re
import sys

public=Path(__file__).resolve().parents[1]/'public'
page=(public/'motion-v4322.html').read_text()
page=page.replace('<link rel="stylesheet" href="/coach-review.css?v=1">','<style>'+(public/'coach-review.css').read_text()+'</style>')
page=re.sub(r'<link[^>]*>', '', page)
page=page.replace('<title>',"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src blob:">
<title>Offline demo · """)
page=page.replace('<main class="motionScreen">','''<style>
#setup,#ref,#history,#clear,#closeReview,#review>a,#review>small,header a:not(.brand){display:none!important}
#examples{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 16px}
#examples button{flex:1;padding:8px;white-space:nowrap;min-height:44px}
#examples button[aria-pressed=true]{background:var(--lime);color:#152110}
</style><main class="motionScreen">''')
page=page.replace('</h2><div id="tabs"', '''</h2>
<div id="examples" role="group" aria-label="Simulated sets">
 <button id="squatExample">Squat</button><button id="pushExample">Push-up</button><button id="holdExample">Plank</button>
</div><div id="tabs"''')
page=page.replace('</style><script src="/interface.js', '</style><style>'+(public/'interface.css').read_text()+'</style><script src="/interface.js',1)
page=page.replace('/hform.svg','data:image/svg+xml;base64,'+base64.b64encode((public/'hform.svg').read_bytes()).decode())
page=re.sub(r'<script src="/([a-z-]+\.js)\?[^"]+"></script>',lambda m:'<script>'+(public/m[1]).read_text()+'</script>',page)
def embed(m):
    source=(public/m[2]).read_text().replace('export function ', 'function ')
    return 'const {'+m[1]+'}=(()=>{\n'+source+'\n return {'+m[1]+'};\n})();'
page=re.sub(r"import \{([^}]+)\} from '/(coach-[a-z]+\.mjs)\?[^']+';",embed,page)
assert 'export function ' not in page and 'function coachFeedback(' in page and 'function createTracker(' in page
page=page[:page.index("if(consumeLaunch(")]+page[page.index("const squatDemo="):]
page=page[:page.index("if(params.get('demo')==='squat')")]+"""
function holdDemo(){
 el('exercise').value='Forearm plank';select();start('demo');demo=true;
 v.style.aspectRatio='640/420';show('stage');canvas.width=640;canvas.height=420;duration=9
 for(let i=0;i<=108;i++){
  const t=i/12, drift=4*Math.sin(t*3);
  feed(t,t>=4&&t<5?null:[[130,170],[130,270],[48,270],[310,210+drift],[425,240],[540,270]])
 }
 review()
}
const examples={squatExample:()=>squatDemo('Bodyweight squat','both'),pushExample:()=>el('demo').click(),holdExample:holdDemo};
function selectDemo(id){
 pause();
 for(const key of Object.keys(examples))el(key).setAttribute('aria-pressed',String(key===id));
 examples[id]();
}
for(const key of Object.keys(examples))el(key).onclick=()=>selectDemo(key)
el('open').disabled=el('file').disabled=true;
selectDemo('squatExample')
</script></html>
"""
page=page.replace('href="/app#home"', 'href="#review"').replace('aria-label="H Form home"', 'aria-label="Set review"')
page=re.sub(r'function read\(\)\{.*?\n','function read(){return []}\n',page)
page=page.replace("const s=await navigator.mediaDevices.getUserMedia(", "const s=await Promise.reject(")
page=page.replace("await import(sdk+'/vision_bundle.mjs')","await Promise.reject()")
assert 'getUserMedia(' not in page and 'await import(' not in page
Path(sys.argv[1]).write_text(page)
