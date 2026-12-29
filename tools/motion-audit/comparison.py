"""Bundle unmodified WebGL captures in an offline before/after viewer."""
from pathlib import Path
import base64, json, sys

before,after,output=map(Path,sys.argv[1:])
logo=(Path(__file__).resolve().parents[2]/'public/hform.svg').read_text()
def frame(path):
    return 'data:image/png;base64,'+base64.b64encode(path.read_bytes()).decode()

shots=[
    ('hang','Överarm vid häng','Titta på kanten av överarmen intill biceps. Huden sitter nu ihop med samma trianglar som i den stilla kroppsvyn.'),
    ('rear','Axel bakifrån','Den nya ytan följer axelns rotation hela vägen ut mot överarmen.'),
    ('hangside','Armhåla från sidan','Följ övergången mellan överarmen och sidan av bröstkorgen.'),
    ('inside','På väg upp','Samma rörelse sedd underifrån, strax före halva draget.'),
    ('under','Toppläge underifrån','Armbåge och armhåla i den övre vändningen av en pull-up.'),
    ('back','Toppläge bakifrån','Följ vecket där rygg och överarm möts.'),
    ('curl','Bicepscurl','Anatomiska färgroller och grepp är kvar när armen arbetar framför kroppen.'),
    ('side','Bröstkorg','Serratus följer revbenen i avsmalnande delar.'),
    ('leg','Insida lår','Gradvis övergång mellan lår och bäcken. Höftböjarnas färgtoning är kvar.'),
    ('face','Ansikte','Konturer kring ögon, kindben, näsa, läppar och haka.'),
    ('profile','Profil','Jämför näsrygg, öron, panna och käklinje.'),
    ('hand','Avslappnad hand','Tummen får mer plats intill pekfingret. Fingrarna har olika tjocklek och böjning.'),
    ('grip','Grepp om stången','Knogar och fingrar följer stångens tvärsnitt.'),
    ('foot','Framfot','Tårna har egna konturer och sitter ihop vid tåbasen.'),
    ('arch','Fotvalv','Jämför hålfoten och övergången mot hälen.'),
    ('cable','Kabelstation','Magasinet är centrerat och sprinten vetter mot den som tränar. Titta även på detaljbilderna nedan.'),
]
rows=[(title,note,frame(before/(key+'.png')),frame(after/(key+'.png'))) for key,title,note in shots]
details=[(label,frame(after/(key+'.png'))) for label,key in [('Styrstänger och trissa','crown'),('Väljarsprint','pin'),('Serratus','rib'),('Insida lår','thigh')]]
html="""<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>H/FORM · Före och efter</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1020px;padding:26px 20px 50px;background:#090e10;color:#f5faf6;font:16px/1.5 system-ui,sans-serif}
header,nav,figure,section{display:flex;align-items:center;gap:12px}header{justify-content:space-between;margin-bottom:26px}svg{width:128px}
header span,strong{font:600 12px/1.4 ui-monospace,monospace;color:#b1f775;letter-spacing:.1em}h1{font-size:clamp(23px,4vw,36px);line-height:1.2;letter-spacing:-.03em;margin:16px 0 0}
p,small,figcaption{color:#b4c3c6}p{margin:8px 0 20px;max-width:80ch}button,select{min-height:44px;background:#151e22;color:#e5ecee;border:1px solid #354348;border-radius:12px;padding:8px 14px;font:inherit;cursor:pointer}
button:hover,select:hover{border-color:#b1f775}select{flex:1;min-width:0}figure{margin:0}figure div{width:50%;background:#101618;border-radius:18px;position:relative;overflow:hidden}img{display:block;width:100%;aspect-ratio:1;object-fit:contain}
figcaption{padding:10px 14px;font-size:14px;background:#192126}#status{font-variant-numeric:tabular-nums}h2{font-size:19px;margin:32px 0 14px}section{display:grid;grid-template-columns:repeat(4,1fr);margin-bottom:26px}section div{background:#101618;border-radius:12px;overflow:hidden}section div span{display:block;padding:10px;font-size:14px}
@media(max-width:620px){body{padding:18px 12px}figure,nav{gap:6px}section{grid-template-columns:1fr 1fr}figcaption{padding:9px;font-size:12px}nav button{padding:6px 12px}#status{font-size:13px}}
</style>
<header>LOGO<span>4.3.25 / WEBGL</span></header>
<nav><button aria-label="Föregående bild">←</button><select aria-label="Jämförelse"></select><span id="status"></span><button aria-label="Nästa bild">→</button></nav>
<h1 aria-live="polite"></h1><p></p><figure><div><figcaption>Före · 4.3.24</figcaption><img></div><div><figcaption><strong>Efter · 4.3.25</strong></figcaption><img></div></figure>
<h2>Detaljer i 4.3.25</h2><section></section>
<small>Lokala WebGL-bilder från Chromium. Varje par visar samma kamera och fas. Bilderna illustrerar resultatet vid en tidpunkt. De visar inte alla vinklar eller hela rörelseförloppet.</small>
<script>
const frames=FRAMES,details=DETAILS,q=s=>document.querySelector(s),menu=q('select');
frames.forEach(([title],i)=>menu.add(new Option(title,i)));
details.forEach(([label,url])=>{const box=document.createElement('div'),image=new Image(),span=document.createElement('span');image.alt=label;image.src=url;span.textContent=label;box.append(image,span);q('section').append(box)});
function show(i){
 menu.selectedIndex=(i+frames.length)%frames.length;
 const [title,note,old,current]=frames[menu.selectedIndex];
 q('h1').textContent=title;q('p').textContent=note;q('#status').textContent=(menu.selectedIndex+1)+' / '+frames.length;
 document.querySelectorAll('figure img').forEach((img,j)=>{img.alt=title+(j?' efter':' före');img.src=j?current:old})
}
q('nav button').onclick=()=>show(menu.selectedIndex-1);q('nav button:last-child').onclick=()=>show(menu.selectedIndex+1);
menu.onchange=()=>show(menu.selectedIndex);show(0);
</script></html>"""
output.write_text(html.replace('LOGO',logo).replace('FRAMES',json.dumps(rows)).replace('DETAILS',json.dumps(details)))
