let smooth,stable,badSince,lastMessage='',lastSpoken=-10000
const synth=window.speechSynthesis
if(!synth||!window.SpeechSynthesisUtterance){el('voice').value=0;el('voice').disabled=true}
function silence(){synth?.cancel()}
function speak(message,delay=6000){
 if(!+el('voice').value||!synth||synth.speaking||synth.pending||performance.now()-lastSpoken<delay)return
 const u=new SpeechSynthesisUtterance(message);u.lang='en-US';u.rate=.94
 lastSpoken=performance.now();synth.speak(u);return true
}
function lenses(devices,settings){
 const cams=devices.filter(x=>x.kind==='videoinput'&&x.deviceId)
 const re={uw:/ultra.?wide|ultravid|0[.,]5x/i,tp:/telephoto|teleobjektiv|telelens/i,front:/front|fram|selfie|facetime/i,main:/back|rear|bak|environment/i}
 for(const id of Object.keys(re)){
 const b=el(id),d=cams.find(c=>re[id].test(c.label)&&(id!=='main'||![re.uw,re.tp,re.front,/dual|triple/i].some(r=>r.test(c.label))))
 b.disabled=!d;b.setAttribute('aria-pressed',String(!!d&&settings.deviceId===d.deviceId));b.onclick=()=>d&&camera(d.deviceId)
 }
 const flash=el('flash');flash.disabled=el('lamp').disabled;flash.onclick=()=>el('lamp').click()
 function reflect(){flash.setAttribute('aria-pressed',el('lamp').getAttribute('aria-pressed'))}
 reflect();if(!flash.watch){flash.watch=new MutationObserver(reflect);flash.watch.observe(el('lamp'),{attributes:true})}
}
function preview(id){
 let then=-1000,announced=""
 function tick(now){
 if(job!==id||mode!=='preview')return
 if(now-then>155&&v.readyState>=2){
 then=now
 try{detect(now/1000)}catch{return fail(id,'Preview tracking unavailable. Try a video.')}
 const f=frames.pop();draw(f)
 let message='Step into view. Keep your hands and feet visible.'
 if(f?.m){
 const xs=f.p.map(p=>p[0]/canvas.width),ys=f.p.map(p=>p[1]/canvas.height)
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
 if(Math.max(right-left,bottom-top)<.33)message='Move a little closer to the camera.'
 else if(Math.min(left,1-right,top,1-bottom)<.04)message='Move a little farther away from the camera.'
 else if(left+right<.65||left+right>1.35)message='Move toward the centre of the frame.'
 else if(hold?!shape(f.m):key==='push'&&f.m.tilt>35||key==='pull'&&!f.m.over||key==='inverted'&&!f.m.up||Math.sign(peak-base)*(f.m[metric]-base)>10)message='Move into the starting position.'
 else message='Framing looks ready. Tap record when ready.'
 }
 if(message!==lastMessage){stable=now;lastMessage=message;announced=''}
 if(now-stable>850){say(message);if(announced!==message&&speak(message,5000))announced=message}
 }
 raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick)
}
let readyTime=null,ready=false
function advise(t){
 const level=+el('voice').value
 if(!level)return
 const f=frames.at(-1)
 if(!f?.m){badSince=readyTime=null;return}
 if(!ready){
 const ok=hold?shape(f.m):Math.sign(peak-base)*(f.m[metric]-base)<7&&(!['push','row'].includes(key)||f.m.tilt<35)&&!f.bad
 if(!ok){readyTime=null;return}
 readyTime??=t
 if(t-readyTime>.65){speak('Ready. You can begin.',0);ready=true}
 return
 }
 if(level<2)return
 if(!f.bad){
 badSince=null
 if(level===3&&rows.length&&t-rows.at(-1).end<.14)speak('Movement captured.',6000)
 return
 }
 badSince??=t
 if(t-badSince>.8&&frames.slice(-6).every(x=>x.bad))speak(f.text.replace(/^Body bend reaches .*?\. /,''),level===3?5000:8000)
}
function tab(i){
 Array.from(el('tabs').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 show('events',i===1);show('advanced',i===2);show('tip',i===0)
}
Array.from(el('tabs').children).forEach((b,i)=>b.onclick=()=>tab(i))
function summary(coverage,notes,flagged,times,good){
 tab(0)
 const issues=good.filter(f=>f.bad&&rows.some(r=>r.start<=f.t&&r.end>=f.t))
 let text=''
 if(coverage<70)text='Too much of the movement was unclear to give reliable technique feedback. Try again with even lighting, a side view and more room around your body.'
 else if(!rows.length)text='I could see movement, but could not identify a complete '+(hold?'hold':'repetition')+'. Check the selected exercise and include the start and finish in the clip.'
 else {
 const consistent=times.length>=3&&Math.max(...times)<Math.min(...times)*1.25
 text=hold?'Your longest continuous position lasted '+Math.max(...times).toFixed(1)+' seconds. ':consistent?'Your movement timing stayed consistent throughout the set. ':'I detected '+times.length+' complete movement '+(times.length===1?'cycle. ':'cycles. ')
 if(flagged&&issues.length){
 const f=issues[Math.floor(issues.length/2)]
 const issue=['push','knees','row'].includes(key)?'Your hips moved out of line with your torso. On the next set, try moving your shoulders and hips together.':f.text
 text+='Here’s one thing to review at '+fmt(f.t)+'. '+issue
 }else if(!hold&&rows.length>1){
 const delta=(rows.at(-1).extreme-rows[0].extreme)*Math.sign(peak-base)
 text+=delta< -10?'Your final rep covered less range than the first. Compare those two reps in slow motion and see whether the change was intentional.':Math.abs(delta)<9?'Your first and last reps reached similar positions. Try to repeat that range on the next set.':'Your end position changed across the set. Compare the first and last reps at half speed.'
 }else text+='Replay the movement at half speed to check the transitions.'
 }
 report.summary=text;el('tip').textContent=text
 el('analysis').textContent=coverage+'% tracking coverage. '+notes.join(' ')
 el('chart').replaceChildren()
 const longest=Math.max(...times,.01)
 times.forEach((v,i)=>{const b=document.createElement('button');b.style.height=42+v/longest*80+'px';b.textContent='#'+(i+1)+' · '+v.toFixed(1);b.onclick=()=>{pause();jump(rows[i].start);el('stage').scrollIntoView({block:'center'})};el('chart').append(b)})
 if(!el('events').children.length)el('events').textContent='No complete movement to show.'
 el('review').scrollIntoView({block:'start'})
}
