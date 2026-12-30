"""Export the application's actual exercise viewer for offline QA. No session or API."""
import base64, json, re, sys
from pathlib import Path
public=Path(__file__).resolve().parents[2]/'public'
def read(name): return (public/name).read_text()
def embed(path):
    kind='image/png' if path.endswith('.png') else 'application/octet-stream'
    return 'data:'+kind+';base64,'+base64.b64encode((public/path.lstrip('/')).read_bytes()).decode()
model=read('model4322.js')
m=re.search(r'const graphics = (\{[^}]+\})',model)
assets=json.loads(m[1])
# The raw fallback would duplicate the two compressed streams in this export.
assets={key:embed(assets[key]) for key in ['skin','motion','shoulders','atlas']}
model=model[:m.start(1)]+json.dumps(assets)+model[m.end(1):]
css=re.search(r'<style>(.*?)</style>',read('coach-v4322.html'),re.S)[1]
css+='\n'+read('interaction.css')+'\n'+read('interface.css')
logo=read('hform.svg')
scripts=[read(name) for name in ['three43.js','guide-equipment.js','exercise-names.js','orbit.js']]+[model]
assert all('</script' not in s.lower() for s in scripts)
html="""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src data:; base-uri 'none'; form-action 'none'">
<title>H/FORM · 3D motion review</title>
<style>STYLESHEET
html,body{height:auto;overflow:auto;background:#0b0f0d}
#review{max-width:900px;margin:auto;padding:20px 22px 48px;line-height:1.45}
#review .brandbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;padding-bottom:18px;border-bottom:1px solid #26322b}
#review .brandbar svg{width:128px}
#review .brandbar small{font:600 11px/1.2 ui-monospace,monospace;color:#b5f47a;letter-spacing:.08em}
#review .choices{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;gap:8px}
#review .choices>*{width:100%;height:46px;background:#1a221e;color:#f3f9f5;border:1px solid #334239;text-align:center;border-radius:14px;cursor:pointer;font:600 17px system-ui}
#review .choices select{font-size:clamp(14px,3vw,19px);text-align:left;text-overflow:ellipsis;padding-inline:12px}
#review .choices button{display:grid;place-items:center;padding:0;font:500 26px/1 system-ui}
#review .choices button:hover{background:#324332;color:#b5f47a}
#review .choices>*:focus-visible{outline:2px solid #b5f47a}
#review .hfView canvas,#review .loadingView{width:100%;height:clamp(305px,54dvh,610px);touch-action:none}
#review .loadingView img{width:100%;height:100%;object-fit:contain}
#review .reviewNote{color:#a7b6ac;font-size:13px;margin:12px 0}
#review #guide{min-width:0}
@media(max-width:500px){#review{padding:14px 12px 40px}#review .brandbar{margin-bottom:14px;padding-bottom:12px}#review .brandbar svg{width:104px}}
</style>
<body><div id="review"><div class="brandbar">BRAND<small>3D REVIEW · 4.3.28</small></div>
<div class="choices"><button id="prev" aria-label="Previous exercise">‹</button><select id="exercise" aria-label="Choose exercise"></select><button id="next" aria-label="Next exercise">›</button></div>
<div id="guide" class="moveDialog"></div>
<p class="reviewNote" id="note">Drag to rotate. Use the arrow keys to turn, + and − to zoom. This offline preview uses example equipment and no training history.</p></div>
""".replace('STYLESHEET',css).replace('BRAND',logo)
html+=''.join('<script>'+s+'</script>' for s in scripts)
html+="""
<script>
(()=>{
const chooser=document.querySelector('#exercise'),guide=document.querySelector('#guide');
if(!window.DecompressionStream){guide.textContent='Open this file in a recent browser with WebGL and gzip support.';return}
const moves=Object.keys(hfZones).map(name=>[name,hfNames.display(name)]).sort((a,b)=>a[1].localeCompare(b[1]));
for(const [name,title] of moves)chooser.add(new Option(title,name));
chooser.value='Toes to bar';
function show(){
 const model=document.createElement('hf-model');
 model.setAttribute('move',chooser.value);
 guide.replaceChildren(model);
}
function advance(delta){
 chooser.selectedIndex=(chooser.selectedIndex+delta+moves.length)%moves.length;
 show();
}
chooser.onchange=show;
document.querySelector('#prev').onclick=()=>advance(-1);
document.querySelector('#next').onclick=()=>advance(1);
show();
})();
</script></body></html>"""
Path(sys.argv[1]).write_text(html)
