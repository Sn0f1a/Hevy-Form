// Bundle the real WebGL sheets as an offline QA report, independently of /app.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createRig} from '../../tests/rig.mjs';
import '../../public/exercise-names.js';

const [folder,dest]=process.argv.slice(2);
if(!folder||!dest)throw Error('Use gallery.mjs path/to/sheets output.html');
const {window:w,names}=createRig();
const rows=[];
for(const [i,name] of names.entries()){
 for(const [variant,label] of w.hfMotionVariants[name]||[['','']]){
  const slug=String(i).padStart(2,'0')+(variant?'-'+variant:'');
  const raw=readFileSync(join(folder,slug+'.webp')).toString('base64');
  rows.push({title:globalThis.hfNames.display(name),label,slug,
    roles:w.hfMuscleRoles[name].map(ids=>ids.map(id=>w.hfMuscleNames[id]).join(', ')),
    sheet:'data:image/webp;base64,'+raw});
 }
}
rows.sort((a,b)=>a.title.localeCompare(b.title,'en'));
const svg=readFileSync(new URL('../../public/hform.svg',import.meta.url),'utf8');
writeFileSync(dest,`<!doctype html><html lang="sv"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>H/FORM · Rörelsegranskning 4.3.28</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1280px;padding:24px;color:#eff5f1;background:#0e1210;font:15px/1.5 system-ui,sans-serif}
header,nav,.top{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{border-bottom:1px solid #29342e;padding-bottom:22px;color:#b5f47a;font-size:12px;font-weight:650;letter-spacing:1px}
header svg{width:136px}h1{font-size:clamp(25px,4vw,36px);line-height:1.15;letter-spacing:-.04em;margin:28px 0 8px}
p{margin:0;color:#afbbb3;max-width:64ch}main{display:grid;grid-template-columns:296px 1fr;gap:26px;margin-top:24px}
aside,article{min-width:0}aside{border:1px solid #303c34;border-radius:20px;overflow:hidden;padding:10px;background:#141a17}
input,button,select{font:inherit;color:inherit;background:#243029;border:none;border-radius:11px;padding:12px;cursor:pointer}
input{cursor:text;width:100%;margin-bottom:10px}button:hover,button[aria-pressed=true]{background:#364d3c;color:#c1fc98}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #b5f47a;outline-offset:-2px}
#results{height:60vh;overflow:auto}#results button{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:transparent;font-size:13px;font-weight:600;padding:7px}
#results button[aria-pressed=true]{background:#263b2b;color:#b5f47a}#results button:hover{background:#243029}
#results small{display:block;color:#a8b7ac;margin-top:2px;font-weight:450}
.frame{background-repeat:no-repeat;background-size:1200% 100%;background-position:0 0;aspect-ratio:1;border-radius:14px;display:block;width:100%;background-color:#101513}
#results .frame{min-width:45px;width:45px;border-radius:9px}.top{margin:10px 0 17px}
h2{font-size:23px;margin:0;letter-spacing:-.04em;line-height:1.15}#variant{color:#b5f47a;font-size:14px}
nav button{padding:9px 15px;font-size:20px}#grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
#grid button{font-size:12px;background:#1a231e;border:1px solid #28352d;line-height:1.25;color:#cad9ce;display:grid;gap:10px;padding:5px 5px 11px}
#grid button:hover{border-color:#b5f47a}#roles{display:flex;gap:16px;flex-wrap:wrap;margin:20px 0}
#roles div{flex:1;min-width:120px;color:#c4cfc8;font-size:14px}#roles b{display:block;color:var(--tone);font-size:12px;text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px}
footer{font-size:13px;line-height:1.6;border-top:1px solid #29342e;color:#a1afa6;padding-top:16px}
dialog{background:#151d19;border:1px solid #38493d;border-radius:18px;color:white;width:min(94vw,480px)}
dialog::backdrop{background:#000b}dialog .frame{margin-bottom:14px}
select{display:none}#count{font-variant-numeric:tabular-nums;font-size:13px;color:#adbaaf}
@media(max-width:920px){main{grid-template-columns:1fr;gap:7px}body{padding:15px}#results{display:none}select{display:block;width:100%;font-size:14px}#grid{grid-template-columns:repeat(3,minmax(0,1fr))}header svg{width:104px}}
@media(max-width:560px){#grid{grid-template-columns:repeat(2,minmax(0,1fr))}h2{font-size:18px}nav{gap:5px}nav button{padding:6px 12px}#roles{gap:10px}#roles div{min-width:96px;font-size:13px}header{font-size:10px}}
</style>
<header>${svg}<span>4.3.28 &nbsp; / &nbsp; WEBGL</span></header>
<h1>Rörelsegranskning</h1><p>${names.length} övningar och ${rows.length-names.length} extra varianter. Välj en övning och öppna en bild för att se den i större format.</p>
<main><aside><input type="search" placeholder="Sök på övning eller muskel" aria-label="Sök på övning eller muskel">
<select aria-label="Övning"></select><div id="results"></div></aside>
<article><div class="top"><div aria-live="polite"><h2></h2><div id="variant"></div></div>
<nav><button aria-label="Föregående">‹</button><span id="count"></span><button aria-label="Nästa">›</button></nav></div>
<div id="grid"></div><div id="roles"></div>
<footer>Stillbilder från H/FORMs 3D-vy. Bilderna visar faser från start till nästa repetition samt alternativa vinklar. Muskelrollerna är pedagogiska uppskattningar. Exempelvikterna hör till modellen. Inga personliga pass ingår.</footer>
</article></main><dialog><span class="frame"></span><div class="top"><b></b><button>Stäng</button></div></dialog>
<script>
const data=${JSON.stringify(rows)},q=s=>document.querySelector(s),list=q('#results'),menu=q('select'),input=q('input'),grid=q('#grid'),dialog=q('dialog');
const phases=['Start','På väg ut','Mellanläge','Vändläge','Höger','Framifrån','Bakifrån','Vänster','45° på väg tillbaka','Underifrån','Ovanifrån','Slut'];
const tags=['Primary','Secondary','Involved'];
let matches=[],at=0;
function frame(o,i){const v=document.createElement('span');v.className='frame';v.style.backgroundImage='url('+o.sheet+')';v.style.backgroundPositionX=(i*100/11)+'%';return v}
function show(index){
 if(!matches.length)return;
 at=(index+matches.length)%matches.length; const o=matches[at];
 q('article').hidden=false;
 q('h2').textContent=o.title;q('#variant').textContent=o.label;q('#count').textContent=(at+1)+' / '+matches.length;
 [...list.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===at)));
 list.children[at].scrollIntoView({block:'nearest'});menu.selectedIndex=at;
 grid.replaceChildren();q('#roles').replaceChildren();
 phases.forEach((phase,i)=>{
   if(o.title.startsWith('Walking Lunge')&&i===9)phase='Underifrån utan matta';
   const b=document.createElement('button');b.append(frame(o,i),phase);b.onclick=()=>{
    dialog.querySelector('.frame').replaceWith(frame(o,i));dialog.querySelector('b').textContent=o.title+' · '+phase;dialog.showModal()
   };grid.append(b)
 });
 o.roles.forEach((role,i)=>{
   const box=document.createElement('div'),b=document.createElement('b');b.textContent=tags[i];box.style.setProperty('--tone',['#ff857e','#f7ce5b','#5adcce'][i]);box.append(b,role);q('#roles').append(box)
 });
}
function filter(){
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 matches=data.filter(o=>normalize([o.title,o.label,...o.roles].join(' ')).includes(normalize(input.value)));
 list.replaceChildren();menu.replaceChildren();
 matches.forEach((o,i)=>{
   const item=document.createElement('button'),text=document.createElement('span'),sub=document.createElement('small');
   text.textContent=o.title;sub.textContent=o.label;text.append(sub);item.append(frame(o,0),text);
   item.onclick=()=>show(i);list.append(item);menu.add(new Option(o.title+(o.label?' · '+o.label:''),i))
 });
 if(!matches.length){list.textContent='Ingen träff';menu.add(new Option('Ingen träff'));q('article').hidden=true;return}
 show(0)
}
input.oninput=filter;menu.onchange=()=>show(menu.selectedIndex);q('nav button').onclick=()=>show(at-1);q('nav button:last-child').onclick=()=>show(at+1);q('dialog button').onclick=()=>dialog.close();filter();
</script></html>`);
