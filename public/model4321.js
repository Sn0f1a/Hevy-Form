import './three43.js';
const meshUrls = {
  "skin": "/assets/skin.902fe00ca775.bin",
  "articulation": "/assets/articulation.6e0c975b8a6a.bin",
  "rigid": "/assets/rigid.5d6ca1f55dd1.bin"
};
const meshes = {};
const pending = new Map();

// Each file has a little-endian header length, a padded JSON directory and aligned array data.
async function loadMesh(name) {
  const response = await fetch(meshUrls[name]);
  if (!response.ok) throw new Error('Mesh unavailable');
  const buffer = await response.arrayBuffer();
  const length = new DataView(buffer).getUint32(0, true);
  const fields = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)));
  const mesh = {};
  for (const [key, field] of Object.entries(fields)) {
    mesh[key] = key === 'matrices' ? field : new Uint8Array(buffer, 4 + length + field[0], field[1]);
  }
  meshes[name] = mesh;
}

function decode(bytes, Type) {
  return new Type(bytes.buffer, bytes.byteOffset, bytes.byteLength / Type.BYTES_PER_ELEMENT);
}

export async function prepare(move) {
  const sources = ['atlas', 'skin'];
  if (move) sources.push('rigid');
  if (rigidSquat(move)) sources.push('articulation');
  await Promise.all(sources.map(name => {
    if (!pending.has(name)) {
      const job = name === 'atlas' ? loadAtlas() : loadMesh(name);
      pending.set(name, job.catch(error => {
        pending.delete(name);
        throw error;
      }));
    }
    return pending.get(name);
  }));
}

function rigidSquat(name){return !!name&&!/^(Pull-up|Weighted pull-up|Chin-up|Neutral grip pull-up|Commando pull-up|Dead hang|Active hang)$/.test(name)}
const zones=window.hfZones, previewMoves=window.hfPreviewMoves;
const T=window.THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1),X=V(1),pi=Math.PI,rad=pi/180;
const names=['Chest','Shoulders','Biceps','Triceps','Forearms','Abs','Obliques','Upper back','Lats','Lower back','Glutes','Quads','Hamstrings','Calves'];
const holds=/plank|L-sit|Wall sit|hang$|handstand$|lever|hold|planche$/i;
const groups=['Chest','Shoulders','Biceps','Triceps','Forearms','Abs','Obliques','Upper back','Lats','Lower back','Glutes','Quads','Hamstrings','Calves'];
// Subregions share parent groups used by the existing exercise library.
const anatomy=[
[0,'Upper chest','Clavicular pectoralis major'],[0,'Mid / lower chest','Sternocostal pectoralis major'],
[1,'Front delt','Anterior deltoid'],[1,'Side delt','Lateral deltoid'],[1,'Rear delt','Posterior deltoid'],
[2,'Biceps long head','Biceps brachii · long head'],[2,'Biceps short head','Biceps brachii · short head'],[2,'Brachialis','Brachialis',true],
[3,'Triceps long head','Triceps brachii · long head'],[3,'Triceps lateral head','Triceps brachii · lateral head'],[3,'Triceps medial head','Triceps brachii · medial head',true],
[4,'Forearm flexors','Wrist and finger flexors'],[4,'Forearm extensors','Wrist and finger extensors'],[4,'Brachioradialis','Brachioradialis'],
[5,'Rectus abdominis','Rectus abdominis'],[6,'External oblique','External oblique'],[6,'Internal oblique','Internal oblique',true],[6,'Transversus abdominis','Transversus abdominis',true],
[7,'Upper traps','Upper trapezius'],[7,'Mid traps','Middle trapezius'],[7,'Lower traps','Lower trapezius'],[7,'Rhomboid major','Rhomboid major',true],[7,'Infraspinatus','Infraspinatus'],[7,'Teres major','Teres major'],
[8,'Lats','Latissimus dorsi'],[9,'Spinal erectors','Erector spinae'],
[10,'Gluteus maximus','Gluteus maximus'],[10,'Gluteus medius','Gluteus medius'],[10,'Gluteus minimus','Gluteus minimus',true],
[11,'Rectus femoris','Rectus femoris'],[11,'Vastus lateralis','Vastus lateralis'],[11,'Vastus medialis','Vastus medialis'],[11,'Vastus intermedius','Vastus intermedius',true],
[12,'Biceps femoris long head','Biceps femoris · long head'],[12,'Biceps femoris short head','Biceps femoris · short head',true],[12,'Semitendinosus','Semitendinosus'],[12,'Semimembranosus','Semimembranosus',true],
[13,'Gastrocnemius medial head','Gastrocnemius · medial head'],[13,'Gastrocnemius lateral head','Gastrocnemius · lateral head'],[13,'Soleus','Soleus'],
[14,'Adductors','Medial thigh · adductor group'],[14,'Gracilis','Gracilis'],[15,'Tibialis anterior','Tibialis anterior'],[15,'Fibularis group','Fibularis muscles'],
[17,'Serratus anterior','Serratus anterior'],
[1,'Supraspinatus','Supraspinatus',true],[1,'Subscapularis','Subscapularis',true],[7,'Teres minor','Teres minor'],
[7,'Rhomboid minor','Rhomboid minor',true],[0,'Pectoralis minor','Pectoralis minor',true],
[4,'Pronator teres','Pronator teres'],[4,'Flexor carpi radialis','Flexor carpi radialis'],[4,'Flexor carpi ulnaris','Flexor carpi ulnaris'],
[4,'Extensor carpi radialis','Extensor carpi radialis group'],[4,'Extensor carpi ulnaris','Extensor carpi ulnaris'],
[16,'Sartorius','Sartorius'],[16,'Iliopsoas','Iliacus and psoas major',true],[18,'Tensor fasciae latae','Tensor fasciae latae']
].map(([group,label,latin,deep=false],i)=>({id:i,group,label,latin,deep}));
const fineGroups=[...names,'Adductors','Shins','Hip flexors','Chest wall','Hip abductors'];
const regions=[{name:'Chest & core',groups:[0,5,6,17]},{name:'Back',groups:[7,8,9]},{name:'Arms & shoulders',groups:[1,2,3,4]},{name:'Legs',groups:[10,11,12,13,14,15,16,18]}];
const regionFor=g=>regions.find(r=>r.groups.includes(g))?.name||'Body';
const AID=Object.fromEntries(anatomy.map(o=>[o.label,o.id]));
const idsByGroup=g=>anatomy.filter(x=>x.group===g&&!x.deep).map(x=>x.id);
const groupFor=id=>anatomy[id]?.group;
window.hfAnatomy=anatomy;
// Head-specific associations are illustrative and intentionally limited.
// The other recommendations are explicitly identified as whole-group matches.
const headHints={
 'Front delt':/front raise|push-up|bench press|dip|planche|handstand/i,
 'Side delt':/lateral raise|upright row/i,
 'Rear delt':/reverse fly|rear delt|face pull|row/i,
 'Biceps long head':/biceps curl|incline curl/i, 'Biceps short head':/biceps curl|preacher curl/i,
 'Upper chest':/incline (bench|chest)|decline push-up/i,
 'Mid / lower chest':/bench press|push-up|dip/i,
 'Gluteus maximus':/squat|lunge|hip thrust|bridge|deadlift/i,
 'Gluteus medius':/hip abduction|side plank/i,
 'Gluteus minimus':/hip abduction/i,
 'Rectus femoris':/leg extension|squat|lunge/i,
 'Vastus lateralis':/leg extension|squat|lunge/i,
 'Vastus medialis':/leg extension|squat|lunge/i,
 'Vastus intermedius':/leg extension|squat|lunge/i,
 'Tibialis anterior':/tibialis raise|dorsiflexion/i,
 'Soleus':/seated calf raise/i,
 'Gastrocnemius medial head':/standing calf raise/i,
 'Gastrocnemius lateral head':/standing calf raise/i,
 'Adductors':/adduction|sumo squat/i,
 'Gracilis':/adduction/i
};
const hevyGroup={chest:0,shoulders:1,biceps:2,triceps:3,forearms:4,abdominals:5,upper_back:7,traps:7,lats:8,lower_back:9,glutes:10,quadriceps:11,hamstrings:12,calves:13,adductors:14,abductors:10};
function exerciseMatches(muscle){
 const g=muscle.group,hint=headHints[muscle.label]||({17:/push-up|serratus|scapular/i,18:/hip abduction/i,16:/hip flexion|hanging knee raise/i}[g]),library=window.hfLibrary||Object.keys(zones).map(title=>({title,profile:title}));
 const seen=new Set(),out=[];
 for(const item of library){
  if(item.custom&&hevyGroup[item.muscle]!==g)continue;
  const title=item.title,groupList=zones[item.profile||item.preview]||zones[title]||[],exact=!!hint?.test(title);
  const primary=groupList[0]===g||hevyGroup[item.muscle]===g;
  const linked=groupList.includes(g)||primary||(g===14&&/sumo squat|cossack|adduction/i.test(title))||(g===15&&/tibialis raise/i.test(title));
  if(!linked&&!exact)continue;
  if(seen.has(title.toLowerCase()))continue;seen.add(title.toLowerCase());
  out.push({item,rank:exact?0:primary?1:2,why:exact?'Relevant movement':primary?'Primary group · head unverified':'Secondary group · head unverified'});
 }
 return out.sort((a,b)=>a.rank-b.rank||Number(!(a.item.profile||a.item.preview))-Number(!(b.item.profile||b.item.preview))||a.item.title.localeCompare(b.item.title))
}

// All activity data stays in memory. Reference bands are illustrative volume
// comparisons, independent of injury risk, soreness and individual recovery.
const dayMs=86400000;
const activityGroup={...hevyGroup,abductors:18,obliques:6,hip_flexors:16,shins:15,serratus:17,quads:11,abs:5};
const periods=[['latest','Last workout'],['day','Today'],['week','7 days'],['month','30 days'],['year','365 days']];
function periodStart(key,now){
 if(key==='day'){const d=new Date(now);d.setHours(0,0,0,0);return d.getTime()}
 return now-({week:7,month:30,year:365}[key]||0)*dayMs
}
function activitySummary(workouts,templates,key,now=Date.now()){
 const ordered=workouts.filter(w=>Number.isFinite(Date.parse(w.date))&&Date.parse(w.date)<=now).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const list=key==='latest'?ordered.slice(0,1):ordered.filter(w=>Date.parse(w.date)>=periodStart(key,now));
 const muscles=Array.from({length:20},()=>({direct:0,indirect:0,score:0,days:0,last:null})), seen=muscles.map(()=>new Set());
 let all=0,mapped=0,unmapped=new Set();
 const availableGroups=new Set([...templates.values()].flatMap(t=>[t.primary,...(t.secondary||[])]).map(x=>activityGroup[x]).filter(x=>x!==undefined));
 for(const w of list){
  const date=new Date(w.date),localDay=date.getFullYear()+'-'+date.getMonth()+'-'+date.getDate();
  for(const ex of w.exercises||[]){
   const count=Number(ex.sets);if(!Number.isFinite(count)||count<=0)continue;all+=count;
   const tmp=templates.get(ex.id);
   const p=activityGroup[tmp?.primary];if(p===undefined){unmapped.add(ex.name||ex.id);continue}
   mapped+=count;const sec=new Set((tmp.secondary||[]).map(x=>activityGroup[x]).filter(x=>x!==undefined&&x!==p));
   muscles[p].direct+=count;seen[p].add(localDay);muscles[p].last=Math.max(muscles[p].last||0,+date);
   for(const g of sec){muscles[g].indirect+=count;seen[g].add(localDay);muscles[g].last=Math.max(muscles[g].last||0,+date)}
  }
 }
 muscles.forEach((g,i)=>{g.score=g.direct+.5*g.indirect;g.days=seen[i].size});
 const refDays=key==='month'?30:key==='year'?365:7;
 return {muscles,availableGroups,all,mapped,unmapped:[...unmapped],count:list.length,scale:refDays/7,latest:list[0]?.date||null}
}
function volumeColor(score,reference,scale=1){
 if(!score)return 0xf0f0eb;
 const ratio=score/(reference*scale);if(ratio>1)return 0xd94b45;const x=ratio,orange=new T.Color(0xe9ad68);
 return new T.Color(0xffebd5).lerp(orange,x).getHex()
}
window.hfActivitySummary=activitySummary;
window.hfVolumeColor=volumeColor;
async function activityPage(kind,page,signal){
 const r=await fetch('/api/body-activity?kind='+kind+'&page='+page,{signal,cache:'no-store',credentials:'same-origin'});
 if(!r.ok){const e=new Error(r.status===401?'Connect Hevy':r.status===403?'Read permission needed':r.status===404?'Activity API not installed':r.status===429?'Rate limit · try again':'Sync unavailable');e.status=r.status;throw e}
 const x=await r.json();if(!Array.isArray(x.items)||!Number.isInteger(x.pages)||x.pages<0)throw Error('Invalid activity data');return x
}

// One high-resolution lossless anatomy atlas, shared by every Form Guide viewer.
const atlasTexture=new T.Texture();
atlasTexture.colorSpace=T.NoColorSpace;atlasTexture.minFilter=T.NearestFilter;atlasTexture.magFilter=T.NearestFilter;atlasTexture.generateMipmaps=false;atlasTexture.flipY=true;
const atlasState={ready:0,ids:null,masks:null,size:3072};
function loadAtlas(){return new Promise((resolve,reject)=>{
 const img=new Image();
 img.onload=()=>{
  atlasTexture.image=img;atlasTexture.needsUpdate=true;
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  const a=ctx.getImageData(0,0,c.width,c.height).data,ids=new Uint8Array(c.width*c.height);
  const masks=new Uint8Array(ids.length);for(let i=0;i<ids.length;i++){ids[i]=a[4*i];masks[i]=a[4*i+1]}
  atlasState.ids=ids;atlasState.masks=masks;atlasState.size=c.width;c.width=c.height=1;
  atlasState.ready=1;resolve(true);
 };
 img.onerror=()=>reject(new Error('Atlas unavailable'));img.src='/assets/atlas.000c27cf439b.png';
})}
function atlasPick(uv){
 if(!atlasState.ids||!uv)return -1;
 const n=atlasState.size,x=Math.min(n-1,Math.max(0,Math.floor(uv.x*n))),y=Math.min(n-1,Math.max(0,Math.floor((1-uv.y)*n)));
 const id=atlasState.ids[y*n+x];return id===63||atlasState.masks[y*n+x]<31?-1:id;
}

function rig(){
 const root=new T.Group(),parts=[],bones=[],sphere=new T.SphereGeometry(1,24,16),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,32);
 const materials=new Map(),fiber=fiberTexture();
 function mat(c,striped=false){const key=c+':'+striped;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,roughness:.83,...(striped?{map:fiber,bumpMap:fiber,bumpScale:.105}:{})}));return materials.get(key)}
 const skin=0xdce1e4,muscle=0xeff2f4,gray=0xb6bfc7,shorts=0x414d56,metal=0x798692;
 function add(parent,geo,pos,scale,id=-1,c=skin){let o=new T.Mesh(geo,mat(c,id>=0));o.position.copy(pos);o.scale.copy(scale);o.userData={id,c};parts.push(o);parent.add(o);return o}
 function oval(p,x,y,z,w,h,d,id=-1,c=muscle){return add(p,sphere,V(x,y,z),V(w,h,d),id,c)}
 function bone(){const g=new T.Group();root.add(g);bones.push(g);return g}
 function place(g,a,b){g.position.copy(a);g.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());return g}
 // All underlying body sections are watertight, as are the selectable relief shells.
 // The neutral connective-tissue surface under the shells remains visible at joints and tendons.
 const hulls=new Map();
 function curve(rows,y,col){
   let i=1;while(i<rows.length-1&&y>rows[i][0])i++;
   const a=rows[i-1],b=rows[i],v=r=>r[col]??(col===3?0:1),d=(v(b)-v(a))/(b[0]-a[0]),h=b[0]-a[0],t=Math.max(0,Math.min(1,(y-a[0])/h));
   const slope=(l,r)=>l*r>0?2*l*r/(l+r):0;
   const m0=i>1?slope((v(a)-v(rows[i-2]))/(a[0]-rows[i-2][0]),d):d;
   const m1=i<rows.length-1?slope(d,(v(rows[i+1])-v(b))/(rows[i+1][0]-b[0])):d;
   return (2*t*t*t-3*t*t+1)*v(a)+(t*t*t-2*t*t+t)*h*m0+(-2*t*t*t+3*t*t)*v(b)+(t*t*t-t*t)*h*m1;
 }
 function sampleSurface(rings,y){return [curve(rings,y,1),curve(rings,y,2),curve(rings,y,3)]}
 const geom=(pts,ix,uv)=>{
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);
   if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.computeVertexNormals();geo.computeBoundingSphere();return geo
 };
 function loft(g,rings,id=-1,c=skin,shape=null){
   hulls.set(g,rings);const p=[],ix=[],N=48,dense=[];
   for(let i=0;i<rings.length-1;i++){for(let j=0;j<5;j++){const y=rings[i][0]+(rings[i+1][0]-rings[i][0])*j/5;dense.push([y,...sampleSurface(rings,y)])}}
   dense.push(rings[rings.length-1]);
   dense.forEach(([y,w,d,z=0],j)=>{for(let i=0;i<N;i++){const a=i*2*pi/N;const point=shape?shape(y,w,d,z,a):[w*Math.cos(a),y,z+d*Math.sin(a)];p.push(...point);if(j){const b=j*N+i,k=j*N+(i+1)%N;ix.push(b-N,b,k,k,k-N,b-N)}}});
   const bottom=p.length/3,top=bottom+1,first=dense[0],last=dense[dense.length-1];
   p.push(0,first[0],first[3]||0,0,last[0],last[3]||0);
   for(let i=0;i<N;i++){let k=(i+1)%N,o=(dense.length-1)*N;ix.push(bottom,i,k,top,o+k,o+i)}
   let mesh=add(g,geom(p,ix),V(),V(1,1,1),id,c);mesh.userData.closed=true;return mesh
 }
 // Original lightweight fiber texture with varying striation widths. UVs follow the
 // shape of each muscle and vary between longitudinal, fan-shaped and pennate families.
 function fiberTexture(){
   const N=256,data=new Uint8Array(N*N*4);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
     const u=x/N,v=y/N,k=(y*N+x)*4;
     const a=2*pi*(u*16+0.12*Math.sin(v*2*pi)+0.06*Math.sin(v*6*pi+u*7));
     const rib=Math.pow((1+Math.cos(a))/2,4),fine=(1+Math.cos(a*2+Math.sin(v*8)))/2;
     const noise=Math.sin(x*17.27+y*91.7)*Math.sin(x*.37-y*5.7);
     const z=Math.round(Math.max(0,Math.min(255,244-34*rib-7*fine+4*noise)));
     data[k]=data[k+1]=data[k+2]=z;data[k+3]=255;
   }
   const tex=new T.DataTexture(data,N,N,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex
 }
 function musclePatch(g,label,sections,bulge=.9){
  const id=AID[label],base=hulls.get(g);if(id===undefined||!base)throw Error('Missing anatomy '+label);
  const pts=[],ix=[],uv=[],N=24,M=(sections.length-1)*7,K=(N+1)*(M+1);
  const transverse=/chest|Mid traps|Serratus|Infraspinatus|Teres major/i.test(label);
  const oblique=/External oblique|Gluteus medius|Lats|Upper traps|Lower traps|Pronator|Vastus|Gastrocnemius|Side delt/i.test(label);
  for(let layer=0;layer<2;layer++)for(let j=0;j<=M;j++){
    const u=j/M,seg=Math.min(sections.length-2,Math.floor(u*(sections.length-1))),f=u*(sections.length-1)-seg;
    const a=sections[seg],b=sections[seg+1],y=a[0]+(b[0]-a[0])*f,theta=curve(sections,y,1)*rad,w=curve(sections,y,2)*rad,amp=curve(sections,y,3);
    const [rx,rz,z]=sampleSurface(base,y);
    const end=Math.min(1,u*7,(1-u)*7),blend=end*end*(3-2*end);
    for(let i=0;i<=N;i++){
      const v=i/N*2-1,phi=theta+w*v;
      const bell=Math.pow(Math.max(0,1-v*v),.74);
      // The boundary tapers into the solid base, eliminating floating plates.
      const relief=layer?-0.48:-.10+(bulge*.83*Math.max(0,amp)+.33)*bell*blend;
      pts.push((rx+relief)*Math.sin(phi),y,z+(rz+relief)*Math.cos(phi));
      uv.push(transverse?u+v*.27:((v+1)*.5+(oblique?u*.48:Math.sin(u*pi)*.06)),transverse?(v+1)*.5:u);
      if(j&&i){let k=layer*K+j*(N+1)+i;let face=[k-N-2,k-1,k,k-N-2,k,k-N-1];if(layer)for(let l=0;l<face.length;l+=3)[face[l+1],face[l+2]]=[face[l+2],face[l+1]];ix.push(...face)}
    }
  }
  // Complete the indexed perimeter of the outer and inner sheets.
  const boundary=[];for(let i=0;i<N;i++)boundary.push(i);for(let j=0;j<M;j++)boundary.push(j*(N+1)+N);
  for(let i=N;i>0;i--)boundary.push(M*(N+1)+i);for(let j=M;j>0;j--)boundary.push(j*(N+1));
  for(let i=0;i<boundary.length;i++){const a=boundary[i],b=boundary[(i+1)%boundary.length];ix.push(a,b,b+K,a,b+K,a+K)}
  const geo=geom(pts,ix,uv),norm=geo.attributes.normal,pos=geo.attributes.position,mid=Math.floor(K/2);
  if(norm.getX(mid)*pos.getX(mid)+norm.getZ(mid)*pos.getZ(mid)<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];geo.setIndex(ix);geo.computeVertexNormals()}
  if([2,3,11,12,13].includes(anatomy[id].group)){
    const delta=new Float32Array(pos.count*3);
    for(let i=0;i<K;i++){const u=Math.floor(i/(N+1))/M,v=i%(N+1)/N*2-1,w=Math.sin(pi*u)**2*(1-v*v)*.62,xx=pos.getX(i),zz=pos.getZ(i),len=Math.hypot(xx,zz)||1;delta[i*3]=w*xx/len;delta[i*3+2]=w*zz/len}
    geo.morphAttributes.position=[new T.Float32BufferAttribute(delta,3)];geo.morphTargetsRelative=true;
  }
  const mesh=add(g,geo,V(),V(1,1,1),id,0xc3cdd2);mesh.userData.closed=true;
 }
 const P=()=>{};
 const trunk=bone(),head=bone(),pelvis=bone();
 loft(trunk,[[-8,11,7.4],[0,15.2,9.7],[9,15.1,9.6],[16,14,9.1],[25,15.6,10],[34,18.5,11.1],[42,20.2,11.65],[48,20.4,10.6],[51,19.5,9.7],[54,15.2,8.1],[57,10.3,6.6],[60,6.6,5.5],[63,5.25,5.1],[65,5.0,4.8]],-1,0xbcc4c8);
 loft(head,[[-6,4.7,4.4,.2],[-3,5.5,5.6,1.0],[0,6.35,6.7,1.2],[3,7.2,7.2,.9],[6,7.8,7.6,.5],[9,8.05,8.15,.0],[12,8.15,8.5,-.3],[15,7.8,8.1,-.4],[18,6.6,7.0,-.4],[20,4.5,4.9,-.35],[21,.25,.25,-.2]],-1,skin,(y,w,d,z,a)=>{
 const x=w*Math.cos(a),f=Math.max(0,Math.sin(a));const g=(v,c,r)=>Math.exp(-Math.pow((v-c)/r,2));
 const nose=(2.7*g(y,6.3,1.9)+1.15*g(y,9,3.8))*g(x,0,1.35);
 const sockets=-.85*g(y,10.0,1.35)*(g(x,3.35,1.45)+g(x,-3.35,1.45));
 const brows=.72*g(y,11.55,.9)*(g(x,3.25,2.1)+g(x,-3.25,2.1));
 const cheeks=.65*g(y,6.8,2.2)*(g(x,4.3,1.8)+g(x,-4.3,1.8));
 const lips=.52*g(y,2.65,.48)*g(x,0,2.35)-.37*g(y,2.15,.23)*g(x,0,2.4)+.48*g(y,1.7,.45)*g(x,0,2.1);
 const chin=.58*g(y,-.05,1.5)*g(x,0,2.8);
 return [x,y,z+d*Math.sin(a)+Math.pow(f,3)*(nose+sockets+brows+cheeks+lips+chin)]
 });
 loft(pelvis,[[-12,4.2,5.3],[-9,11.2,8.5,-.4],[-4,16.2,10.8,-1.2],[1,17,11,-.7],[6,16.2,10.2],[10,14.8,9.4],[12,13.4,8.7]],-1,0xb0b9bd);
 const sides=[-1,1].map(s=>{
 const t=(a)=>s*a, l=(a)=>-s*a; // limbs' local lateral axis is reversed in the standing pose
 oval(head,s*7.75,6.8,-.4,1.3,2.9,1.65,-1,skin);
 P(trunk,'Upper chest',[[40,t(14),12,.16],[44,t(29),28,.85],[48,t(37),35,1],[51,t(41),28,.65],[53,t(58),9,.1]],1.5);
 P(trunk,'Mid / lower chest',[[32,t(23),12,.12],[34,t(30),28,.72],[38,t(34),33,1],[41,t(42),34,.86],[45,t(60),20,.5],[49,t(73),4,.12]],2);
 for(let j=0;j<4;j++){let y=7+j*6.45;P(trunk,'Rectus abdominis',[[y,t(15),12,.13],[y+1,t(16),14,.6],[y+4.6,t(16),15,.8],[y+6.6,t(14),9,.12]],.85)}
 P(trunk,'External oblique',[[3,t(47),6,.1],[10,t(48),20,.8],[21,t(56),22,1],[30,t(67),14,.5],[34,t(76),1,.1]],1.2);
 for(let j=0;j<3;j++){let y=25+j*4.5;P(trunk,'Serratus anterior',[[y,t(76),2,.15],[y+2,t(77),13,.8],[y+4.1,t(83),4,.1]],.65)}
 P(trunk,'Lats',[[10,t(155),3,.1],[18,t(145),16,.55],[29,t(119),25,1],[42,t(107),20,.7],[48,t(106),2,.1]],1.35);
 P(trunk,'Upper traps',[[47,t(159),20,.5],[53,t(149),25,.8],[57,t(163),14,.7],[61,t(177),4,.1]],.95);
 P(trunk,'Mid traps',[[37,t(172),7,.3],[43,t(158),19,.8],[48,t(155),20,.7],[51,t(154),4,.1]],.9);
 P(trunk,'Lower traps',[[24,t(177),2,.1],[31,t(170),7,.7],[37,t(162),16,.9],[42,t(154),18,.15]],.6);
 P(trunk,'Spinal erectors',[[2,t(168),7,.1],[9,t(168),9,.7],[17,t(169),9,1],[26,t(172),6,.2]],.9);
 P(trunk,'Infraspinatus',[[40,t(136),4,.2],[43,t(132),14,1],[47,t(128),17,.9],[50,t(122),4,.1]],.95);
 P(trunk,'Teres minor',[[38,t(136),2,.2],[41,t(124),6,1],[44,t(112),6,.8],[47,t(103),2,.18]],.8);
 P(trunk,'Teres major',[[34,t(136),2,.2],[37,t(125),8,.9],[40,t(112),8,1],[44,t(100),3,.25]],.85);
 P(pelvis,'Gluteus maximus',[[-11,t(153),8,.08],[-8,t(148),22,.55],[-3,t(151),27,1],[2,t(150),26,.95],[7,t(153),17,.5],[10,t(159),4,.08]],2.5);
 P(pelvis,'Gluteus medius',[[0,t(89),4,.1],[4,t(97),17,.8],[9,t(101),27,.9],[11,t(107),12,.2]],1.4);
 let arm=bone(),fore=bone(),hand=bone(),thigh=bone(),shin=bone(),foot=bone();
 oval(arm,0,0,0,5.5,6.0,5.7,-1,0xbcc4c8);oval(fore,0,0,0,3.95,4.8,3.95,-1,0xbcc4c8);oval(hand,0,0,0,2.65,3.2,2.1,-1,skin);oval(thigh,0,0,0,6.5,7.2,7.1,-1,0xbcc4c8);oval(shin,0,0,0,4.7,5.0,4.7,-1,0xbcc4c8);
 loft(arm,[[-8,.35,.35],[-6,3.8,4.1],[-4,5.5,5.5],[-2,6.5,6.4],[3,7.1,7],[10,6.2,6.2],[17,5.7,6.05],[24,4.6,4.5],[29,4.1,4.0],[32,3.5,3.6]],-1,0xbcc4c8);
 P(arm,'Front delt',[[-5,l(12),26,.2],[-1,l(27),33,.9],[5,l(32),27,1],[10,l(64),15,.55],[15,l(82),2,.1]],1.1);
 P(arm,'Side delt',[[-6,l(90),16,.2],[-2,l(90),31,.8],[5,l(96),28,1],[11,l(90),16,.7],[15,l(89),3,.1]],1.55);
 P(arm,'Rear delt',[[-5,l(166),19,.25],[0,l(151),26,.95],[6,l(145),25,.8],[13,l(112),3,.1]],1.15);
 P(arm,'Biceps long head',[[8,l(31),4,.1],[13,l(27),21,.85],[20,l(22),19,1],[26,l(8),9,.35],[28,l(5),2,.1]],1.1);
 P(arm,'Biceps short head',[[7,l(-21),4,.1],[13,l(-27),20,.9],[20,l(-25),19,1],[26,l(-11),8,.4],[28,l(-5),2,.1]],1);
 P(arm,'Triceps long head',[[6,l(194),4,.1],[12,l(202),24,.75],[19,l(205),29,1],[25,l(190),14,.6],[28,l(178),2,.1]],1.1);
 P(arm,'Triceps lateral head',[[6,l(132),7,.15],[11,l(128),20,.9],[17,l(133),24,1],[24,l(147),12,.5],[28,l(170),3,.1]],1);
 loft(fore,[[-4,3.7,3.8],[1,4.6,4.4],[7,5,4.8],[13,4.5,4.4],[21,3.25,3.25],[26,2.75,2.8],[27.3,2.5,2.6]],-1,0xbcc4c8);
 P(fore,'Forearm flexors',[[0,l(-13),6,.1],[4,l(-15),37,.8],[10,l(-28),45,.9],[20,l(-20),33,.35],[26,l(-9),13,.08]],.85);
 P(fore,'Forearm extensors',[[0,l(164),6,.1],[5,l(159),44,.9],[11,l(168),53,.9],[20,l(174),37,.35],[26,l(175),10,.05]],.75);
 P(fore,'Brachioradialis',[[0,l(93),7,.3],[5,l(72),27,1],[12,l(60),19,.65],[21,l(56),9,.2],[26,l(50),3,.05]],.8);
 P(fore,'Pronator teres',[[0,l(-60),8,.1],[3,l(-44),15,.8],[7,l(-16),12,1],[11,l(26),5,.1]],1.15);
 P(fore,'Flexor carpi radialis',[[4,l(-10),4,.1],[8,l(-5),12,.9],[14,l(-5),11,.7],[22,l(-2),6,.15],[26,l(0),3,.03]],1.0);
 P(fore,'Flexor carpi ulnaris',[[2,l(-64),5,.1],[6,l(-61),13,.9],[14,l(-62),12,.9],[23,l(-61),5,.15],[27,l(-64),2,.05]],.95);
 P(fore,'Extensor carpi radialis',[[2,l(113),5,.1],[6,l(117),15,.9],[14,l(116),12,.7],[23,l(104),6,.18],[27,l(100),2,.05]],1.0);
 P(fore,'Extensor carpi ulnaris',[[2,l(217),5,.1],[7,l(213),15,.9],[14,l(211),11,.85],[23,l(203),5,.2],[27,l(200),2,.05]],.95);

 // Hands: a closed palm and five articulated digits; all digit segments share lightweight sphere geometry.
 loft(hand,[[-3.2,2.35,2.0],[-1,2.55,1.85],[.8,2.85,1.75],[2.5,3.93,1.64],[4.6,4.2,1.48],[5.6,4,1.18],[6.1,3.52,.68]],-1,skin);
 const fingers=Array.from({length:4},()=>Array.from({length:3},()=>oval(hand,0,0,0,.65,1,.65,-1,skin)));
 const thumb=Array.from({length:2},()=>oval(hand,0,0,0,.8,1,.8,-1,skin));
 const digitShells=Array.from({length:5},()=>makeDigit(hand));for(const m of [...fingers.flat(),...thumb])m.visible=false;
 loft(thigh,[[-7.5,5.7,7],[0,8.25,9.9],[7,8.75,10],[15,8.25,9.15],[27,6.6,7],[35,6.1,6.2],[43,4.8,4.8],[46,4.1,4.2]],-1,0xbcc4c8);
 P(thigh,'Rectus femoris',[[0,l(5),6,.1],[8,l(1),26,.8],[18,l(0),25,1],[29,l(0),21,.7],[38,l(0),10,.35],[42,l(0),3,.05]],1.45);
 P(thigh,'Vastus lateralis',[[0,l(77),7,.1],[7,l(66),36,.8],[15,l(65),40,1],[26,l(58),36,.8],[36,l(42),25,.5],[42,l(20),5,.1]],1.4);
 P(thigh,'Vastus medialis',[[6,l(-42),4,.1],[15,l(-47),17,.65],[27,l(-43),25,.9],[34,l(-45),28,1],[39,l(-35),19,.6],[43,l(-12),3,.1]],1.5);
 P(thigh,'Adductors',[[0,l(-100),11,.25],[7,l(-97),26,1],[16,l(-95),23,.8],[25,l(-100),17,.5],[32,l(-108),6,.1]],1.2);
 P(thigh,'Gracilis',[[0,l(-133),5,.15],[9,l(-124),11,.7],[21,l(-122),9,.8],[35,l(-111),6,.4],[42,l(-96),2,.05]],.65);
 P(thigh,'Biceps femoris long head',[[0,l(145),10,.15],[7,l(147),29,.9],[18,l(151),28,1],[31,l(145),19,.6],[41,l(135),5,.15]],1.4);
 P(thigh,'Semitendinosus',[[0,l(198),6,.1],[8,l(198),26,.85],[18,l(204),25,1],[29,l(204),18,.65],[40,l(216),4,.15]],1.1);
 P(thigh,'Sartorius',[[-2,l(54),3,.2],[5,l(45),5,.7],[15,l(18),7,1],[25,l(-16),7,.8],[36,l(-55),5,.4],[43,l(-86),2,.1]],1.65);
 P(thigh,'Tensor fasciae latae',[[-4,l(91),4,.1],[0,l(83),12,.8],[6,l(88),15,1],[14,l(92),6,.15]],1.5);

 loft(shin,[[-3,4.4,4.5],[2,5.1,5.3],[9,5.5,6.2],[16,5.2,5.9],[24,4.2,4.8],[33,3.35,3.9],[41,3,3.15],[44,2.7,2.8]],-1,0xbcc4c8);
 P(shin,'Gastrocnemius lateral head',[[0,l(145),5,.15],[5,l(147),24,.8],[12,l(150),26,1],[19,l(160),19,.65],[25,l(172),4,.1]],1.45);
 P(shin,'Gastrocnemius medial head',[[0,l(203),7,.1],[5,l(210),25,.8],[14,l(209),28,1],[23,l(201),18,.7],[29,l(187),4,.1]],1.5);
 P(shin,'Soleus',[[12,l(113),10,.35],[20,l(122),19,.75],[27,l(142),28,.85],[33,l(180),35,.5],[38,l(180),13,.05]],.8);
 P(shin,'Tibialis anterior',[[0,l(28),5,.1],[5,l(34),24,.75],[14,l(33),24,1],[25,l(22),18,.6],[37,l(9),4,.1]],.8);
 P(shin,'Fibularis group',[[0,l(89),5,.2],[6,l(87),19,.7],[16,l(84),19,.9],[27,l(83),12,.5],[37,l(80),3,.1]],.65);
 // The foot is sculpted along its length, with a continuous plantar surface,
 // rounded heel pad, broad metatarsal area, low instep and separately shaped toes.
 const footRows=[[-5.65,.3,-5.7,-5.3],[-5.15,2.1,-7.2,-2.8],[-4.0,3.45,-8,-.4],[-1.8,3.8,-8,2.2],[0.2,3.8,-7.95,2.7],[3,3.55,-7.5,1.1],[5.7,3.5,-7.25,-.6],[8.8,4.12,-7.9,-2.6],[11.3,4.85,-8,-3.6],[13.2,4.82,-7.85,-4.65],[14.5,3.95,-7.4,-5.3],[15.2,.22,-6.8,-6.1]];
 const fv=[],fi=[],RN=48,RM=66;
 for(let j=0;j<=RM;j++){
  const z=footRows[0][0]+j/RM*(footRows.at(-1)[0]-footRows[0][0]);
  const w=curve(footRows,z,1),bottom=curve(footRows,z,2),top=curve(footRows,z,3);
  for(let k=0;k<RN;k++){
   const a=k/RN*2*pi,c=Math.cos(a),q=Math.sin(a),x=w*c;
   const arch=Math.exp(-((z-5.0)**2)/10)*Math.pow(Math.max(0,-s*c),2)*1.75;
   const y=q>=0?(bottom+top)*.5+(top-bottom)*.5*Math.pow(q,.86):(bottom+top)*.5-(top-bottom)*.5*Math.pow(-q,.39)+arch*Math.pow(-q,.55);
   fv.push(x,y,z);
   if(j){let b=j*RN+k,n=j*RN+(k+1)%RN;fi.push(b-RN,b,n,n,n-RN,b-RN)}
  }
 }
 fv.push(0,-5.5,footRows[0][0],0,-6.45,footRows.at(-1)[0]);
 for(let k=0;k<RN;k++){let n=(k+1)%RN,m=RM*RN;fi.push((RM+1)*RN,n,k,(RM+1)*RN+1,m+k,m+n)}
 add(foot,geom(fv,fi),V(),V(1,1,1),-1,skin);
 oval(foot,0,1.0,-.55,3.18,4.2,3.4,-1,skin);
 for(let k=0;k<5;k++){
  const x=[-3.65,-1.47,.58,2.55,4.12][k]*s,w=[1.43,1.05,.94,.85,.77][k],len=[3.35,3.13,2.85,2.44,2.0][k];
  oval(foot,x,-6.26+.07*k,14.55-.48*k,w,1.52-.095*k,len,-1,skin);
 }
 const toes=bone();return {s,arm,fore,hand,thigh,shin,foot,toes,fingers,thumb,digitShells}
 });
 // A single remeshed body shell with GPU skinning. The muscle relief meshes
 // retain their own IDs, material and exercise-specific deformations.
 let shell=null,skinBones=[],skinSources=[],hiddenHull=[];
 function setupShell(){
  const d=meshes.skin;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(decode(d.p,Float32Array),3));geometry.setIndex(new T.BufferAttribute(decode(d.i,Uint32Array),1));
  geometry.setAttribute('skinIndex',new T.BufferAttribute(decode(d.j,Uint16Array),4));
  geometry.setAttribute('skinWeight',new T.BufferAttribute(decode(d.w,Float32Array),4));geometry.setAttribute('normal',new T.BufferAttribute(decode(d.normal,Int16Array),3,true));geometry.computeBoundingSphere();
  skinSources=[trunk,pelvis,head,...sides.flatMap(s=>[s.arm,s.fore,s.hand,s.thigh,s.shin,s.foot]),...sides.map(s=>s.toes)];
  const excluded=new Set(sides.flatMap(s=>[...s.fingers.flat(),...s.thumb,...s.digitShells]));
  hiddenHull=parts.filter(m=>m.userData.id===-1&&skinSources.includes(m.parent)&&!excluded.has(m));
  skinBones=skinSources.map((_,i)=>{const b=new T.Bone();new T.Matrix4().fromArray(d.matrices[i]).decompose(b.position,b.quaternion,b.scale);root.add(b);return b});
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(skinBones,d.matrices.map(m=>new T.Matrix4().fromArray(m).invert()));
  const areas=decode(d.areas,Uint8Array),fade=decode(d.fade,Uint8Array);
  geometry.setAttribute('area',new T.BufferAttribute(Float32Array.from(areas,x=>x===255?63:x),1));
  geometry.setAttribute('relief',new T.BufferAttribute(fade,1,true));
  geometry.setAttribute('uv',new T.BufferAttribute(decode(d.uv,Uint16Array),2,true));
  geometry.setAttribute('dqMix',new T.BufferAttribute(decode(d.dqMix,Uint8Array),1,true));
  const envelopePositions=decode(d.outer,Float32Array),innerPositions=geometry.attributes.position.array,localNormals=geometry.attributes.normal;
  const gap=new Float32Array(areas.length);for(let i=0;i<gap.length;i++){const j=i*3;gap[i]=Math.max(0,(envelopePositions[j]-innerPositions[j])*localNormals.getX(i)+(envelopePositions[j+1]-innerPositions[j+1])*localNormals.getY(i)+(envelopePositions[j+2]-innerPositions[j+2])*localNormals.getZ(i));}
  geometry.setAttribute('envelopeGap',new T.BufferAttribute(gap,1));
  // Dual-quaternion skinning. The blend preserves cross-sectional volume even
// when adjacent segments rotate through large angles at the wrist/elbow.
const dqReal=Array.from({length:17},()=>new T.Vector4(0,0,0,1));
const dqDual=Array.from({length:17},()=>new T.Vector4());
const dqInverse=d.matrices.map(m=>new T.Matrix4().fromArray(m).invert());const dqMatrices=dqInverse.map(()=>new T.Matrix4());
const dqM=new T.Matrix4(),dqP=V(),dqQ=new T.Quaternion(),dqS=V(1,1,1),dqT=new T.Quaternion();
function updateDQ(){
 for(let i=0;i<skinBones.length;i++){
  const b=skinBones[i];dqM.compose(b.position,b.quaternion,b.scale).multiply(dqInverse[i]);dqMatrices[i].copy(dqM);dqM.decompose(dqP,dqQ,dqS);
  dqQ.normalize();dqT.set(dqP.x,dqP.y,dqP.z,0).multiply(dqQ);
  dqReal[i].set(dqQ.x,dqQ.y,dqQ.z,dqQ.w);dqDual[i].set(dqT.x*.5,dqT.y*.5,dqT.z*.5,dqT.w*.5);
 }
}

const art=meshes.articulation,readArt=(key,Type)=>decode(art[key],Type);
let ap,aj,aw,ac,ae,al,am,ai,at,basePose,solvedPose,solvedNormal,shoulderMask;
const posePosition=new Float32Array(geometry.attributes.position.count*3),poseNormal=new Float32Array(geometry.attributes.position.count*3);
function initArt(){
 if(ap)return;
 const cache=window.hfArticulationDecoded4314||(window.hfArticulationDecoded4314={
   p:readArt('p',Float32Array),j:readArt('j',Uint16Array),w:readArt('w',Float32Array),c:readArt('c',Float32Array),
   e:readArt('e',Uint32Array),l:readArt('l',Float32Array),m:readArt('m',Float32Array),inv:readArt('inv',Uint32Array),i:readArt('i',Uint32Array)
 });
 ({p:ap,j:aj,w:aw,c:ac,e:ae,l:al,m:am,inv:ai,i:at}=cache);
 basePose=new Float32Array(ap.length);solvedPose=new Float32Array(ap.length);solvedNormal=new Float32Array(ap.length);
 shoulderMask=new Float32Array(ap.length/3);
 const step=(lo,hi,x)=>{const a=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return a*a*(3-2*a)};
 for(let i=0;i<shoulderMask.length;i++){const x=Math.abs(ap[i*3]),y=ap[i*3+1];shoulderMask[i]=step(11,17,x)*(1-step(24,30,x))*step(114,123,y)*(1-step(146,153,y))}

}
const activePose={value:0},artParents=[-1,0,0,0,3,4,1,6,7,0,9,10,1,12,13,8,14];
geometry.setAttribute('artPosition',new T.BufferAttribute(posePosition,3).setUsage(T.DynamicDrawUsage));
geometry.setAttribute('artNormal',new T.BufferAttribute(poseNormal,3).setUsage(T.DynamicDrawUsage));
const artRot=new Float32Array(17*4),artMat=new Float32Array(17*12);
let articulatedLast=null,artTime=-1;
let fixedPull=null;

function setRigidPull(name){
 const squatMode=rigidSquat(name);const enabled=squatMode||/^(Pull-up|Weighted pull-up|Chin-up|Neutral grip pull-up|Commando pull-up|Dead hang|Active hang)$/.test(name);
 shell.userData.rigidPull=enabled&&!squatMode;
 if(!enabled){shell.geometry=geometry;if(fixedPull)fixedPull.joints.forEach(o=>o.visible=false);return false}
 if(!fixedPull){
 const data=meshes.rigid;
 const p=decode(data.p,Float32Array),n=decode(data.n,Int16Array).slice(),refs=decode(data.r,Int32Array),bones=decode(data.b,Uint8Array),g=new T.BufferGeometry();
 g.setIndex(new T.BufferAttribute(decode(data.i,Uint32Array),1));
 // Smooth the closed cut surfaces into the surrounding rigid segments.
 const rimNormals=new Map(),keyAt=i=>bones[i]+'|'+p[i*3]+'|'+p[i*3+1]+'|'+p[i*3+2];
 for(let i=0;i<refs.length;i++)if(refs[i]>=0&&p[3*i+1]>80)rimNormals.set(keyAt(i),refs[i]);
 const sourceN=geometry.attributes.normal.array;
 for(let i=0;i<refs.length;i++){
 const j=refs[i]<0?rimNormals.get(keyAt(i)):refs[i];
 
 if(j!=null&&j>=0&&p[i*3+1]>80){
 for(let k=0;k<3;k++)n[3*i+k]=sourceN[3*j+k];
 }
 }
 rimNormals.clear();

 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3,true));
 for(const key of ['uv','area','relief','skinIndex','skinWeight','dqMix','envelopeGap']){
 const src=geometry.attributes[key],size=src.itemSize,a=new src.array.constructor(refs.length*size);
 for(let i=0;i<refs.length;i++){const j=refs[i];if(j<0){if(key==='area')a[i]=63;if(key==='skinWeight')a[4*i]=1;continue}
 for(let k=0;k<size;k++)a[i*size+k]=src.array[j*size+k]}
 g.setAttribute(key,new T.BufferAttribute(a,size,src.normalized))}
 for(const key of ['artPosition','artNormal'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(p.length),3).setUsage(T.DynamicDrawUsage));
 const joints=[];
 for(const side of sides)for(const [part,r] of [[side.fore,4.9],[side.hand,2.95]]){
 const o=new T.Mesh(sphere,mat(0xb4bdc0));o.scale.setScalar(r);part.add(o);joints.push(o)}
 // Feather the joint tone inward, keeping all muscle IDs intact.
 const feather=g.attributes.envelopeGap.array,idx=g.index.array;
 for(let i=0;i<refs.length;i++)feather[i]=refs[i]<0&&p[3*i+1]>120?1:0;
 const edges=new Set();
 for(let i=0;i<refs.length;i++)if(feather[i])edges.add(keyAt(i));
 for(let i=0;i<refs.length;i++)if(p[i*3+1]>120&&edges.has(keyAt(i)))feather[i]=1;
 for(let step=0;step<3;step++){
  const prev=feather.slice();
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2],x=Math.max(prev[a],prev[b],prev[c])-.28;
   if(x>0)for(const k of [a,b,c])feather[k]=Math.max(x,feather[k]);
  }
 }
 fixedPull={g,p,n,bones,joints,refs};shell.userData.pullGeometry=g;
 }
 const {g,p,n,bones,joints,refs}=fixedPull;for(const o of joints)o.visible=true;
 shell.geometry=g;const pos=g.attributes.artPosition,normal=g.attributes.artNormal;
 const a=pos.array,b=normal.array;
 for(let i=0;i<bones.length;i++){
 const m=dqMatrices[bones[i]].elements,k=i*3;
 for(let j=0;j<3;j++){
 a[k+j]=m[j]*p[k]+m[j+4]*p[k+1]+m[j+8]*p[k+2]+m[j+12];
 b[k+j]=(m[j]*n[k]+m[j+4]*n[k+1]+m[j+8]*n[k+2])/32767;
 }}
 if(squatMode){
 // Keep the entire upper trunk and each arm segment rigid. Retain the hip/knee solution below the waist and neck articulation above the collar.
 for(let i=0;i<bones.length;i++){
  if(bones[i]!==0||refs[i]<0)continue;
  const k=i*3,y=p[k+1],src=3*refs[i];
  const f=Math.max(0,Math.min(1,Math.max((112-y)/11,(y-151)/6)));
  if(!f)continue;
  const blend=f*f*(3-2*f);
  for(let j=0;j<3;j++){
   a[k+j]+=(posePosition[src+j]-a[k+j])*blend;
   b[k+j]+=(poseNormal[src+j]-b[k+j])*blend;
  }
 }
 }
 pos.needsUpdate=normal.needsUpdate=true;return true
}

// Cache only deforming vertices. Opposite phases share one pose.
let cycleName='',cycle=[],cycleIndices=null;
function solveArticulation(name,time){
 const squatMode=rigidSquat(name);
 if(!squatMode&&setRigidPull(name)){activePose.value=1;articulatedLast=null;return}
 if(!name){activePose.value=0;articulatedLast=null;return}
 activePose.value=1;
 if(articulatedLast===name&&Math.abs(artTime-time)<1e-9)return;
 initArt();articulatedLast=name;artTime=time;
 if(cycleName!==name){cycleName=name;cycle=[]}
 const tick=Math.min(time,1-time)*120,frame=Math.round(tick);
 const reusable=Math.abs(frame-tick)<1e-6;
 if(!cycleIndices){
  const indices=new Set();
  setRigidPull(name);const {p:rest,refs,bones}=fixedPull;
  for(let i=0;i<refs.length;i++){const y=rest[3*i+1];if(!bones[i]&&refs[i]>=0&&(y<112||y>151))indices.add(refs[i]*3)}
  cycleIndices=new Uint32Array(indices)
 }
 if(reusable && cycle[frame]){
  const saved=cycle[frame];
  for(let i=0;i<cycleIndices.length;i++){
   const k=cycleIndices[i],o=i*6;
   for(let j=0;j<3;j++){posePosition[k+j]=saved[o+j]/120;poseNormal[k+j]=saved[o+3+j]/32767}
  }
  setRigidPull(name);return
 }
 // Sign-consistent quaternion rotations along the actual anatomical hierarchy.
 for(let k=0;k<17;k++){
  const q=dqReal[k],o=k*4,parent=artParents[k],a=parent*4;
  const sign=parent>=0&&(q.x*artRot[a]+q.y*artRot[a+1]+q.z*artRot[a+2]+q.w*artRot[a+3])<0?-1:1;
  artRot[o]=q.x*sign;artRot[o+1]=q.y*sign;artRot[o+2]=q.z*sign;artRot[o+3]=q.w*sign;
  const b=dqMatrices[k].elements,j=k*12;
  artMat[j]=b[0];artMat[j+1]=b[4];artMat[j+2]=b[8];artMat[j+3]=b[12];
  artMat[j+4]=b[1];artMat[j+5]=b[5];artMat[j+6]=b[9];artMat[j+7]=b[13];
  artMat[j+8]=b[2];artMat[j+9]=b[6];artMat[j+10]=b[10];artMat[j+11]=b[14];
 }
 // Joint-centred skinning: rigid shaft vertices undergo a single rigid transform,
 // blended vertices rotate about a local skeletal joint instead of dragging distant tissue.
 const upAxis=V(0,1,0).applyQuaternion(skinBones[0].quaternion);
 const elevation=side=>Math.max(0,Math.min(1,(V(0,1,0).applyQuaternion(skinBones[side].quaternion).dot(upAxis)+.14)/1.14));
 const elevL=elevation(3),elevR=elevation(9);
 for(let i=0,n=am.length;i<n;i++){
  const k=i*3,h=i*4,cx=ac[k],cy=ac[k+1],cz=ac[k+2],x=ap[k]-cx,y=ap[k+1]-cy,z=ap[k+2]-cz;
  const linearMix=shoulderMask[i]*(ap[k]<0?elevL:elevR)*.96;
  let qx=0,qy=0,qz=0,qw=0,tx=0,ty=0,tz=0,lx=0,ly=0,lz=0;
  for(let b=0;b<4;b++){
   const w=aw[h+b];if(w<.000001)continue;
   const bone=aj[h+b],r=bone*4,m=bone*12;
   qx+=artRot[r]*w;qy+=artRot[r+1]*w;qz+=artRot[r+2]*w;qw+=artRot[r+3]*w;
   tx+=(artMat[m]*cx+artMat[m+1]*cy+artMat[m+2]*cz+artMat[m+3])*w;
   ty+=(artMat[m+4]*cx+artMat[m+5]*cy+artMat[m+6]*cz+artMat[m+7])*w;
   tz+=(artMat[m+8]*cx+artMat[m+9]*cy+artMat[m+10]*cz+artMat[m+11])*w;if(linearMix>.0001){lx+=(artMat[m]*x+artMat[m+1]*y+artMat[m+2]*z)*w;
   ly+=(artMat[m+4]*x+artMat[m+5]*y+artMat[m+6]*z)*w;
   lz+=(artMat[m+8]*x+artMat[m+9]*y+artMat[m+10]*z)*w;}
  }
  const len=1/Math.max(1e-8,Math.hypot(qx,qy,qz,qw));qx*=len;qy*=len;qz*=len;qw*=len;
  const ux=2*(qy*z-qz*y),uy=2*(qz*x-qx*z),uz=2*(qx*y-qy*x),rx=x+qw*ux+qy*uz-qz*uy,ry=y+qw*uy+qz*ux-qx*uz,rz=z+qw*uz+qx*uy-qy*ux;
  basePose[k]=rx+(lx-rx)*linearMix+tx;
  basePose[k+1]=ry+(ly-ry)*linearMix+ty;
  basePose[k+2]=rz+(lz-rz)*linearMix+tz;
 }
 solvedPose.set(basePose);
 // Alternating Gauss-Seidel strain limits: constrain the actual welded surface,
 // allowing ordinary joint flexion but preventing rubber-band-like small edges.
 const iterations=10;
 for(let pass=0;pass<iterations;pass++){
  for(let count=0;count<al.length;count++){
   const i=(pass&1)?al.length-1-count:count,a=ae[i*2],b=ae[i*2+1],u=a*3,v=b*3;
   const x=solvedPose[v]-solvedPose[u],y=solvedPose[v+1]-solvedPose[u+1],z=solvedPose[v+2]-solvedPose[u+2],ss=x*x+y*y+z*z;
   const rest=al[i],lo=Math.max(.012,rest*.64-.025),hi=rest*1.28+.035;
   if(ss<=hi*hi&&ss>=lo*lo||ss<1e-10)continue;
   const dist=Math.sqrt(ss),goal=dist>hi?hi:lo,err=.82*(dist-goal)/dist,den=1/(am[a]+am[b]),wa=err*am[a]*den,wb=err*am[b]*den;
   solvedPose[u]+=x*wa;solvedPose[u+1]+=y*wa;solvedPose[u+2]+=z*wa;
   solvedPose[v]-=x*wb;solvedPose[v+1]-=y*wb;solvedPose[v+2]-=z*wb;
  }
  for(let i=0;i<am.length;i++){
   if(solvedPose[3*i]===basePose[3*i]&&solvedPose[3*i+1]===basePose[3*i+1]&&solvedPose[3*i+2]===basePose[3*i+2])continue;
   const k=i*3,pin=.002+.045*(1-am[i])*(1-am[i]);
   let x=(solvedPose[k]-basePose[k])*(1-pin),y=(solvedPose[k+1]-basePose[k+1])*(1-pin),z=(solvedPose[k+2]-basePose[k+2])*(1-pin);
   const max=6.5*am[i]+.16+9*Math.max(0,1-Math.abs(ap[k])/9-Math.abs(ap[k+1]-81)/13),sq=x*x+y*y+z*z;if(sq>max*max){const s=max/Math.sqrt(sq);x*=s;y*=s;z*=s}
   solvedPose[k]=basePose[k]+x;solvedPose[k+1]=basePose[k+1]+y;solvedPose[k+2]=basePose[k+2]+z;
  }
 }
 // Distribute asymmetric leg strain across the local pelvic patch.
 if(!solveArticulation.band){
  const band=[],seen=new Set();
  for(let i=0;i<at.length;i++){
   const k=3*at[i],l=3*at[i%3===2?i-2:i+1];
   if(Math.abs(ap[k])>14 || Math.abs(ap[k+1]-82)>12)continue;
   const key=Math.min(k,l)*ap.length+Math.max(k,l);
   if(seen.has(key))continue;seen.add(key);
   band.push(k,l,Math.hypot(ap[k]-ap[l],ap[k+1]-ap[l+1],ap[k+2]-ap[l+2])*1.27+.04)
  }
  solveArticulation.band=new Float32Array(band)
 }
 const band=solveArticulation.band;
 for(let pass=0;pass<56;pass++){
  let worst=0;
  for(let j=0;j<band.length;j+=3){
   const i=pass%2?band.length-3-j:j,a=band[i],b=band[i+1];
   const x=solvedPose[b]-solvedPose[a],y=solvedPose[b+1]-solvedPose[a+1],z=solvedPose[b+2]-solvedPose[a+2],ss=x*x+y*y+z*z,limit=band[i+2];
   if(ss<=limit*limit)continue;
   const d=Math.sqrt(ss),w=.49*(1-limit/d);worst=Math.max(worst,d-limit);
   solvedPose[a]+=x*w;solvedPose[a+1]+=y*w;solvedPose[a+2]+=z*w;
   solvedPose[b]-=x*w;solvedPose[b+1]-=y*w;solvedPose[b+2]-=z*w;
  }
  if(worst<.04)break
 }
 // Recompute smooth normals on the welded corrected anatomy, retaining UV seams without geometric cracks.
 solvedNormal.fill(0);
 for(let i=0;i<at.length;i+=3){
  const a=at[i]*3,b=at[i+1]*3,c=at[i+2]*3,ux=solvedPose[b]-solvedPose[a],uy=solvedPose[b+1]-solvedPose[a+1],uz=solvedPose[b+2]-solvedPose[a+2],vx=solvedPose[c]-solvedPose[a],vy=solvedPose[c+1]-solvedPose[a+1],vz=solvedPose[c+2]-solvedPose[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  solvedNormal[a]+=x;solvedNormal[a+1]+=y;solvedNormal[a+2]+=z;solvedNormal[b]+=x;solvedNormal[b+1]+=y;solvedNormal[b+2]+=z;solvedNormal[c]+=x;solvedNormal[c+1]+=y;solvedNormal[c+2]+=z;
 }
 for(let i=0;i<am.length;i++){const k=i*3,len=1/Math.max(1e-10,Math.hypot(solvedNormal[k],solvedNormal[k+1],solvedNormal[k+2]));solvedNormal[k]*=len;solvedNormal[k+1]*=len;solvedNormal[k+2]*=len}
 for(let i=0;i<ai.length;i++){const a=ai[i]*3,b=i*3;posePosition[b]=solvedPose[a];posePosition[b+1]=solvedPose[a+1];posePosition[b+2]=solvedPose[a+2];poseNormal[b]=solvedNormal[a];poseNormal[b+1]=solvedNormal[a+1];poseNormal[b+2]=solvedNormal[a+2]}
 geometry.attributes.artPosition.needsUpdate=true;geometry.attributes.artNormal.needsUpdate=true;
 if(reusable && cycleIndices.length*12*61<26*1024*1024){
  const saved=new Int16Array(cycleIndices.length*6);let valid=true;
  for(let i=0;i<cycleIndices.length;i++){
   const k=cycleIndices[i],o=i*6;
   for(let j=0;j<3;j++){
    const v=Math.round(posePosition[k+j]*120);if(Math.abs(v)>32767)valid=false;
    saved[o+j]=v;saved[o+3+j]=Math.round(poseNormal[k+j]*32767)
   }
  }
  if(valid)cycle[frame]=saved;
 }
 if(squatMode)setRigidPull(name);
}

const dqShader=`
uniform vec4 dqReal[17],dqDual[17];attribute float dqMix;uniform float articulated;attribute vec3 artPosition,artNormal;
void blendedDQ(out vec4 qr,out vec4 qd){
 int i0=int(skinIndex.x),i1=int(skinIndex.y),i2=int(skinIndex.z),i3=int(skinIndex.w);
 vec4 a=dqReal[i0],b=dqReal[i1],c=dqReal[i2],e=dqReal[i3];
 vec4 w=skinWeight;
 w.y*=dot(a,b)<0.?-1.:1.;w.z*=dot(a,c)<0.?-1.:1.;w.w*=dot(a,e)<0.?-1.:1.;
 qr=a*w.x+b*w.y+c*w.z+e*w.w;
 qd=dqDual[i0]*w.x+dqDual[i1]*w.y+dqDual[i2]*w.z+dqDual[i3]*w.w;
 float invL=1./max(length(qr),.00001);qr*=invL;qd*=invL;
}
vec3 rotateDQ(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
vec3 positionDQ(vec3 p,vec4 q,vec4 d){return rotateDQ(q,p)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));}
`;
// Built-in skinning attributes are declared in the WebGLProgram prefix.
function useDQ(shader){
 shader.uniforms.dqReal={value:dqReal};shader.uniforms.dqDual={value:dqDual};shader.uniforms.articulated=activePose;
 shader.vertexShader=dqShader+shader.vertexShader.replace('#include <skinnormal_vertex>',`
 vec4 skinR,skinD; blendedDQ(skinR,skinD);
 mat4 hybridSkin=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;
 objectNormal=articulated>.5?artNormal:normalize(mix((hybridSkin*vec4(objectNormal,0.)).xyz,rotateDQ(skinR,objectNormal),dqMix));
 #ifdef USE_TANGENT
 objectTangent=rotateDQ(skinR,objectTangent);
 #endif
 `).replace('#include <skinning_vertex>',`
 transformed=articulated>.5?artPosition:mix((hybridSkin*vec4(transformed,1.)).xyz,positionDQ(transformed,skinR,skinD),dqMix);
 `);
}
// Same deformation for CPU selection and the numerical motion audit.
function cpuDeform(mesh,i,target){
 const gi=mesh.geometry.attributes,idx=gi.skinIndex,w=gi.skinWeight;
 const ids=[idx.getX(i),idx.getY(i),idx.getZ(i),idx.getW(i)];
 const ws=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];
 const r=new T.Vector4(0,0,0,0),d=new T.Vector4(0,0,0,0),ref=dqReal[ids[0]];
 for(let k=0;k<4;k++){const a=dqReal[ids[k]],v=ws[k]*(ref.dot(a)<0?-1:1);r.addScaledVector(a,v);d.addScaledVector(dqDual[ids[k]],v)}
 const l=1/Math.max(1e-8,r.length());r.multiplyScalar(l);d.multiplyScalar(l);
 target.fromBufferAttribute(gi.position,i).applyQuaternion(new T.Quaternion(r.x,r.y,r.z,r.w));
 const trans=new T.Quaternion(d.x,d.y,d.z,d.w).multiply(new T.Quaternion(-r.x,-r.y,-r.z,r.w));
 target.add(V(trans.x*2,trans.y*2,trans.z*2));
 const blend=gi.dqMix.getX(i);
 if(blend<.999){const original=V().fromBufferAttribute(gi.position,i),linear=V();
 for(let k=0;k<4;k++)if(ws[k])linear.addScaledVector(original.clone().applyMatrix4(dqMatrices[ids[k]]),ws[k]);
 target.lerp(linear,1-blend)}
 return target;
}

  const contact={barA:{value:new T.Vector4()},barB:{value:new T.Vector4()},seat:{value:new T.Vector4()},extents:{value:V()}};
  const palette=Array.from({length:64},()=>new T.Vector4()),paletteBytes=new Uint8Array(64*4);
  const paletteTex=new T.DataTexture(paletteBytes,64,1,T.RGBAFormat);
  paletteTex.colorSpace=T.NoColorSpace;paletteTex.magFilter=paletteTex.minFilter=T.NearestFilter;paletteTex.needsUpdate=true;
  const bodyMap={value:0},probeLight={value:new T.Vector2(-1,0)},energy=new Float32Array(64);
  const surface=new T.MeshStandardMaterial({roughness:.55,metalness:.0,transparent:false,depthWrite:true,side:T.FrontSide});
  surface.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,contact);shader.uniforms.bodyMap=bodyMap;
   shader.uniforms.probeLight=probeLight;shader.uniforms.palette={value:palette};shader.uniforms.anatomyMap={value:atlasTexture};shader.uniforms.paletteMap={value:paletteTex};shader.uniforms.anatomyReady={get value(){return atlasState.ready}};
   shader.vertexShader='uniform vec4 palette[64];attribute float area,relief,envelopeGap;varying vec3 tint;varying float axillaSoft;varying vec2 kitXY;varying float jointMix;varying vec2 anatomyUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec4 layer=palette[int(area)];
   float edge=smoothstep(.03,.85,relief);
   tint=mix(palette[63].rgb,layer.rgb,.2+.8*edge);
   anatomyUV=uv;kitXY=position.xy;jointMix=envelopeGap;
   float x=abs(position.x),y=position.y,z=position.z;
   axillaSoft=smoothstep(14.5,17.,x)*(1.-smoothstep(24.8,28.5,x))*smoothstep(113.,119.,y)*(1.-smoothstep(145.,151.,y));
   vec3 transformed=position;`);
   shader.vertexShader='uniform vec4 barA,barB,seat;uniform vec3 extents;\n'+shader.vertexShader.replace('#include <skinning_vertex>',`
   #include <skinning_vertex>
   if(barA.w>0.){
    vec3 off=transformed-barA.xyz;
    float along=dot(off,barB.xyz);
    vec3 radial=off-along*barB.xyz;
    float dist=length(radial);
    if(abs(along)<barB.w && dist<barA.w)transformed+=radial*(barA.w-dist)/max(dist,.0001);
   }
   if(seat.w>0.){
    vec3 rel=transformed-seat.xyz;
    vec3 gap=extents-abs(rel);
    if(min(min(gap.x,gap.y),gap.z)>0.){
     if(gap.y<=min(gap.x,gap.z))transformed.y+=sign(rel.y)*gap.y;
     else if(gap.x<=gap.z)transformed.x+=sign(rel.x)*gap.x;
     else transformed.z+=sign(rel.z)*gap.z;
    }
   }
   transformed.y=max(0.,transformed.y);
   `);
   useDQ(shader);
   shader.fragmentShader=`
   uniform sampler2D anatomyMap,paletteMap;
   uniform vec2 probeLight;
   // Sample only the illuminated regions of the anatomy atlas. No fullscreen pass.
   vec2 signalAt(vec2 uvp){
     vec2 cell=texture2D(anatomyMap,uvp).rg;
     float key=floor(cell.r*255.+.5);
     float power=texture2D(paletteMap,vec2((key+.5)/64.,.5)).a;
     float hot=1.-step(.5,abs(key-probeLight.x));
     return vec2(power,hot*probeLight.y)*smoothstep(.02,.84,cell.g);
   }
   uniform float anatomyReady,bodyMap;
   varying vec3 tint;varying float axillaSoft;varying vec2 kitXY;varying float jointMix;varying vec2 anatomyUV;
   vec4 decodeAnatomy(vec4 sampleData,float sharpness){
     float id=floor(sampleData.r*255.+.5);
     vec3 shellCol=texture2D(paletteMap,vec2(63.5/64.,.5)).rgb;
     vec3 muscleCol=texture2D(paletteMap,vec2((id+.5)/64.,.5)).rgb;
     float mask=smoothstep(.0,1.,sampleData.g);
     float strand=(sampleData.b-.5)*sharpness;
     vec3 c=mix(shellCol,muscleCol,mask);
     float crease=4.*mask*(1.-mask);
     c*=1.-.055*crease*sharpness;
     c*=1.+strand*.23*mask;
     // No engraved outline: color and fiber direction live on the continuous surface.
     float height=strand*.028*mask;
     return vec4(c,height);
   }
   vec4 anatomySample(vec2 coord){
     vec2 pix=coord*3072.-.5;vec2 f=fract(pix);vec2 base=(floor(pix)+.5)/3072.;
     float sharpness=(1.-smoothstep(1.7,4.2,max(length(dFdx(pix)),length(dFdy(pix)))))*mix(1.,.30,axillaSoft);
     vec4 a=decodeAnatomy(texture2D(anatomyMap,base),sharpness);
     vec4 b=decodeAnatomy(texture2D(anatomyMap,base+vec2(1./3072.,0.)),sharpness);
     vec4 c=decodeAnatomy(texture2D(anatomyMap,base+vec2(0.,1./3072.)),sharpness);
     vec4 d=decodeAnatomy(texture2D(anatomyMap,base+vec2(1./3072.)),sharpness);
     return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
   }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    vec4 bodyDetail=anatomyReady>.5?anatomySample(anatomyUV):vec4(tint,0.);
    float neutralMask=1.-smoothstep(.06,.22,bodyDetail.r-bodyDetail.b);
    diffuseColor.rgb=mix(bodyDetail.rgb,vec3(.497,.554,.544),jointMix*neutralMask);
    float kitY=kitXY.y; if(abs(kitXY.x)<21. && kitY>76. && kitY<99.){
      float activeColor=smoothstep(.04,.18,bodyDetail.r-bodyDetail.b);
      vec3 fabric=mix(vec3(.077,.102,.127),bodyDetail.rgb,.14+.78*activeColor);
      if(kitY>97.||kitY<76.6)fabric*=.72;
      diffuseColor.rgb=fabric;
    }
    if(bodyMap>.5&&anatomyReady>.5){
     vec4 areaSample=texture2D(anatomyMap,anatomyUV);
     float id=floor(areaSample.r*255.+.5);
     float integratedMask=smoothstep(.0,1.,areaSample.g);
     diffuseColor.a=mix(.70,.82,integratedMask);
    }
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 sx=dFdx(-vViewPosition);
    vec3 sy=dFdy(-vViewPosition);
    vec3 r1=cross(sy,normal),r2=cross(normal,sx);
    float det=dot(sx,r1);
    vec3 grad=sign(det)*(dFdx(bodyDetail.a)*r1+dFdy(bodyDetail.a)*r2);
    normal=normalize(normal*max(abs(det),.0000001)-grad*mix(.27,.08,axillaSoft));
   `).replace('#include <opaque_fragment>',`
    float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    outgoingLight*=1.-.11*axillaSoft*(1.-rim);
    outgoingLight+=vec3(.026,.037,.032)*rim;
    if(bodyMap<.5&&anatomyReady>.5){
     // Use the existing colour and fibre samples for the animation glow.
     float warmth=smoothstep(.03,.26,bodyDetail.r-bodyDetail.b);
     vec3 emissiveTone=mix(vec3(1.,.34,.046),vec3(1.,.045,.023),smoothstep(.20,.41,bodyDetail.r-bodyDetail.g));
     float edgeLight=min(1.,length(fwidth(bodyDetail.rgb))*1.9);
     outgoingLight+=warmth*emissiveTone*(.14+.34*rim+.21*edgeLight+bodyDetail.a*2.);
    }
    if(bodyMap>.5&&anatomyReady>.5){
     vec2 uv0=anatomyUV;
     vec2 core=signalAt(uv0);
     vec2 stepUV=clamp(fwidth(uv0)*1.25,vec2(.00038),vec2(.0024));
     vec2 dx=vec2(stepUV.x,0.),dy=vec2(0.,stepUV.y);
     vec2 around=(signalAt(uv0+dx)+signalAt(uv0-dx)+signalAt(uv0+dy)+signalAt(uv0-dy))*.25;
     vec2 contour=abs(core-around);
     vec2 power=core*(.14+.32*rim)+contour*.65+around*.07;
     vec3 fire=mix(vec3(1.,.37,.07),vec3(1.,.055,.019),smoothstep(.32,.52,bodyDetail.r-bodyDetail.g));
     vec3 lime=vec3(.48,1.,.16);
     if(bodyDetail.g>bodyDetail.r+.02 && bodyDetail.g>bodyDetail.b+.02)fire=vec3(.025,.35,.135);
     outgoingLight+=fire*power.x*(1.-core.y)+lime*power.y*1.07;
     outgoingLight+=vec3(.19,.26,.12)*contour.y;
     diffuseColor.a=min(.99,diffuseColor.a+.17*max(core.x,core.y));
    }
    #include <opaque_fragment>`);
  };
  shell=new T.SkinnedMesh(geometry,surface);shell.userData={energy,probeLight,palette,paletteTex,paletteBytes,areas,contact,updateDQ,bodyMap,solveArticulation};shell.renderOrder=1;shell.getVertexPosition=(i,target)=>activePose.value>.5?target.fromBufferAttribute(shell.geometry.attributes.artPosition,i):cpuDeform(shell,i,target);
  shell.name='Continuous body surface';shell.frustumCulled=false;root.add(shell);shell.bind(skeleton,new T.Matrix4());
  const depthMaterial=surface.clone();depthMaterial.colorWrite=false;depthMaterial.depthWrite=true;depthMaterial.transparent=false;
  depthMaterial.onBeforeCompile=shader=>{surface.onBeforeCompile(shader);shader.fragmentShader=shader.fragmentShader.replace('if(bodyMap>.5&&anatomyReady>.5){','if(false){');};
  depthMaterial.customProgramCacheKey=()=> 'hform-map-depth4311';
  const mapDepth=new T.SkinnedMesh(geometry,depthMaterial);mapDepth.bind(skeleton,new T.Matrix4());mapDepth.name='Body visibility depth';mapDepth.frustumCulled=false;mapDepth.renderOrder=-2;mapDepth.visible=false;root.add(mapDepth);shell.userData.mapDepth=mapDepth;
  const outerGeometry=new T.BufferGeometry();outerGeometry.setIndex(geometry.index);for(const key of ['skinIndex','skinWeight','dqMix','area','relief','uv'])outerGeometry.setAttribute(key,geometry.attributes[key]);
  outerGeometry.setAttribute('position',new T.BufferAttribute(decode(d.outer,Float32Array),3));
  outerGeometry.setAttribute('normal',new T.BufferAttribute(decode(d.outerNormal,Int16Array),3,true));outerGeometry.computeBoundingSphere();
  const skinMaterial=new T.MeshStandardMaterial({color:0xb8c6ce,roughness:.46,metalness:0,transparent:true,opacity:.18,depthWrite:false,side:T.FrontSide});
  skinMaterial.onBeforeCompile=shader=>{
   // Reuse the same contact corrections as the inner skin, but do not
   // displace the envelope with the highlighted muscle.
   Object.assign(shader.uniforms,contact);shader.uniforms.bodyMap=bodyMap;shader.uniforms.anatomyMap={value:atlasTexture};shader.uniforms.anatomyReady={get value(){return atlasState.ready}};
   shader.vertexShader='uniform vec4 barA,barB,seat;uniform vec3 extents;attribute float area,relief;varying float shellMuscle;varying vec2 skinUV;\n'+shader.vertexShader
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      shellMuscle=area<62.5?1.:0.;skinUV=uv;`)
    .replace('#include <skinning_vertex>',`#include <skinning_vertex>
      if(barA.w>0.){vec3 off=transformed-barA.xyz;float along=dot(off,barB.xyz);vec3 radial=off-along*barB.xyz;float dist=length(radial);if(abs(along)<barB.w && dist<barA.w)transformed+=radial*(barA.w-dist)/max(dist,.0001);}
      if(seat.w>0.){vec3 rel=transformed-seat.xyz;vec3 gap=extents-abs(rel);if(min(min(gap.x,gap.y),gap.z)>0.){if(gap.y<=min(gap.x,gap.z))transformed.y+=sign(rel.y)*gap.y;else if(gap.x<=gap.z)transformed.x+=sign(rel.x)*gap.x;else transformed.z+=sign(rel.z)*gap.z;}}
      transformed.y=max(0.,transformed.y);`);
   useDQ(shader);
   shader.fragmentShader='uniform float bodyMap,anatomyReady;uniform sampler2D anatomyMap;varying float shellMuscle;varying vec2 skinUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);
    float mapMask=anatomyReady>.5?texture2D(anatomyMap,skinUV).g:shellMuscle;
    float skinAlpha=mix(.70,.29,smoothstep(.12,.85,mapMask));
    diffuseColor.a=bodyMap>.5?mix(skinAlpha,.70,smoothstep(.16,.88,fresnel)):mix(.06,.145,shellMuscle)+fresnel*.28;
    outgoingLight=mix(outgoingLight,vec3(.29,.40,.45),.26+fresnel*.24);
    #include <opaque_fragment>`);
  };
  skinMaterial.customProgramCacheKey=()=> 'hform-outline4311';
  const outer=new T.SkinnedMesh(outerGeometry,skinMaterial);outer.bind(skeleton,new T.Matrix4());
  outer.name='Translucent skin envelope';outer.frustumCulled=false;outer.renderOrder=5;outer.visible=false;root.add(outer);
  shell.userData.outer=outer;outer.getVertexPosition=(i,target)=>cpuDeform(outer,i,target);
  hiddenHull.forEach(m=>m.visible=false);
 }
 function syncShell(){
  if(!shell)return;
  for(let i=0;i<skinBones.length;i++){skinBones[i].position.copy(skinSources[i].position);skinBones[i].quaternion.copy(skinSources[i].quaternion);skinBones[i].scale.copy(skinSources[i].scale)}
  shell.userData.updateDQ();shell.userData.solveArticulation(audit.name,audit.phase);
 }
 // Continuous finger surface generated along the existing grip path.
 function makeDigit(g){
  const N=12,M=16,v=new Float32Array((M+1)*N*3),idx=[];
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;idx.push(a,b,a+N,b,b+N,a+N)}
  for(let i=1;i<N-1;i++){idx.push(0,i+1,i,M*N,M*N+i,M*N+i+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setIndex(idx);
  const mesh=add(g,geo,V(),V(1,1,1),-1,0x83979f);mesh.frustumCulled=false;return mesh;
 }
 function drawDigit(mesh,points,r){
  const first=points[0].clone().addScaledVector(points[0].clone().sub(points[1]).normalize(),1.08),last=points.at(-1).clone().addScaledVector(points.at(-1).clone().sub(points.at(-2)).normalize(),r*.72);
  const curve=new T.CatmullRomCurve3([first,...points,last]),p=mesh.geometry.attributes.position,N=12,M=16;let prior=null,normal=null;
  for(let j=0;j<=M;j++){
   const t=j/M,center=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
   if(prior)normal.applyQuaternion(new T.Quaternion().setFromUnitVectors(prior,tangent));else{
    const axis=Math.abs(tangent.x)>.85?V(0,0,1):X;
    normal=axis.clone().addScaledVector(tangent,-axis.dot(tangent)).normalize();
   }prior=tangent.clone();
   const bin=tangent.clone().cross(normal).normalize(),tip=t>.86?Math.sqrt(Math.max(.004,1-((t-.86)/.14)**2)):1;
   const w=r*(1-.19*t)*tip;
   for(let i=0;i<N;i++){const a=i*2*pi/N,P=center.clone().addScaledVector(normal,w*Math.cos(a)).addScaledVector(bin,w*.88*Math.sin(a));p.setXYZ(j*N+i,P.x,P.y,P.z)}
  }
  p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();
 }

 // Model coordinates in centimeters. Equipment is independent from skeletal transforms.
 const LIM={upper:29,lower:27,thigh:43,shin:43,elbow:145*rad,knee:138*rad};
 const C=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=x=>{x=C(x,0,1);return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t,dir=(a)=>V(0,Math.cos(a*rad),Math.sin(a*rad));
 const minSpan=(a,b,max)=>Math.sqrt(a*a+b*b+2*a*b*Math.cos(max));
 const spanMax=(a,b)=>a+b-.08;
 function orient(g,a,b,front){
  const y=b.clone().sub(a).normalize();if(y.lengthSq()<.5)y.copy(Y);
  let z=front.clone().addScaledVector(y,-front.dot(y));if(z.lengthSq()<.0001){const backup=Math.abs(y.z)<.9?V(0,0,1):X;z=backup.clone().addScaledVector(y,-backup.dot(y))}z.normalize();
  const x=y.clone().cross(z).normalize();g.position.copy(a);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
 }
 function solve(a,target,l,m,hint,maxFlex,locked=false){
  const d0=target.clone().sub(a),raw=d0.length(),v=raw>.00001?d0.multiplyScalar(1/raw):Y.clone();
  const dist=C(raw,minSpan(l,m,maxFlex),spanMax(l,m)),b=locked?target.clone():a.clone().addScaledVector(v,dist);
  const x=(l*l-m*m+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,l*l-x*x));
  let bend=hint.clone().addScaledVector(v,-hint.dot(v));if(bend.lengthSq()<1e-8){const alt=Math.abs(v.z)<.9?V(0,0,1):X;bend=alt.clone().addScaledVector(v,-alt.dot(v))}
  const joint=a.clone().addScaledVector(v,x).addScaledVector(bend.normalize(),h);
  return {joint,end:b,error:Math.abs(raw-dist)}
 }
 const props=[];
 function prop(shape,c){let o=add(root,shape,V(),V(1,1,1),-2,c);props.push(o);return o}
 const bar=prop(cylinder,metal),plates=[-1,1].map(()=>prop(cylinder,shorts)),bench=prop(cube,shorts),supports=[-1,1].map(()=>prop(cube,metal)),handles=[-1,1].map(()=>prop(cylinder,metal));
 function box(o,x,y,z,w,h,d){o.visible=true;o.position.set(x,y,z);o.quaternion.identity();o.scale.set(w,h,d)}
 function rod(o,a,b,r){o.visible=true;place(o,a,b);o.position.lerp(b,.5);o.scale.set(r,Math.max(.001,a.distanceTo(b)),r)}
 function barbell(y,z,loaded){rod(bar,V(-88,y,z),V(88,y,z),1.6);if(loaded)plates.forEach((o,j)=>{let x=j?68:-68;rod(o,V(x-4,y,z),V(x+4,y,z),18)})}
 const dumbbells=[-1,1].map(()=>[prop(cylinder,metal),prop(cylinder,shorts),prop(cylinder,shorts)]);
 const straps=[-1,1].map(()=>prop(cylinder,metal)),rings=[-1,1].map(()=>prop(new T.TorusGeometry(9,1.3,10,36),metal)),weight=prop(cylinder,shorts);
 function barSupport(y,z){barbell(y,z,false);supports.forEach((o,i)=>box(o,i?82:-82,y/2,z,3,y,3))}
 function parallel(y,z=0,x=29){handles.forEach((o,j)=>{const a=j?x:-x;rod(o,V(a,y,z-30),V(a,y,z+30),2);box(supports[j],a,y/2,z-25,4,y,5)})}
 function ringSupport(y,z,x=30){rings.forEach((o,j)=>{const a=j?x:-x; o.visible=true;o.position.set(a,y+9,z);o.rotation.set(0,pi/2,0);rod(straps[j],V(a,y+18,z),V(a,225,z),.65)})}
 // Independent reusable kettlebell and cable handle geometry. Factories are available for new profiles;
 // no existing kettlebell/cable exercises are falsely substituted for another profile.
 function makeKettlebell(){const group=new T.Group();const bell=new T.Mesh(sphere,mat(shorts));bell.scale.set(6.4,6.6,6.4);bell.position.y=-10.7;group.add(bell);const h=new T.Mesh(cylinder,mat(metal));h.rotation.z=pi/2;h.scale.set(1.6,23,1.6);group.add(h);for(const x of [-10.5,10.5]){const r=new T.Mesh(cylinder,mat(metal));const a=V(x,0,0),b=V(x*.59,-7,0);place(r,a,b);r.position.lerp(b,.5);r.scale.set(1.6,a.distanceTo(b),1.6);group.add(r)}root.add(group);props.push(group);return {group,anchor:V(),axis:X.clone()}}
 function makeCableHandle(){const group=new T.Group();const h=new T.Mesh(cylinder,mat(metal));h.rotation.z=pi/2;h.scale.set(1.6,50,1.6);group.add(h);const loop=new T.Mesh(new T.TorusGeometry(2,.65,8,24),mat(shorts));loop.position.y=-2.5;group.add(loop);root.add(group);props.push(group);return {group,anchor:V(),axis:X.clone()}}
 const kb=makeKettlebell(),cable=makeCableHandle();
 // Get a foot's exact sole height from its original silhouette; cached per tilt degree.
 const soleTable=new Float64Array(361);const footGeo=sides[0].foot.children[0].geometry;
 const attr=new T.Float32BufferAttribute(sides[0].foot.children.flatMap(m=>{const a=m.geometry.attributes.position,arr=[];m.updateMatrix();for(let i=0;i<a.count;i++)arr.push(...V().fromBufferAttribute(a,i).applyMatrix4(m.matrix).toArray());return arr}),3);
 for(let a=-180;a<=180;a++){const r=a*rad,flex=Math.max(0,Math.min(75,a))*rad;let floor=Infinity;
  for(let i=0;i<attr.count;i++){let y=attr.getY(i),z=attr.getZ(i);
   const v=Math.max(0,Math.min(1,(z-11.65)/3.35)),w=v*v*(3-2*v),u=-flex*w,dy=y+6.15,dz=z-12.7;
   y=-6.15+dy*Math.cos(u)-dz*Math.sin(u);z=12.7+dy*Math.sin(u)+dz*Math.cos(u);
   floor=Math.min(floor,y*Math.cos(r)-z*Math.sin(r))
  }soleTable[a+180]=-floor}
 const sole=tilt=>{const a=C(tilt,-180,180)+180,i=Math.floor(a);return mix(soleTable[i],soleTable[Math.min(360,i+1)],a-i)}
 // Grip frame: local x aligns with the handle axis, local palm wraps around local (y,z).
 function frame(axis,approach,s){const x=axis.clone().normalize().multiplyScalar(Math.abs(axis.x)>.7?1:s<0?-1:1);let y=approach.clone().addScaledVector(x,-approach.dot(x));if(y.lengthSq()<.001)y=V(0,1,0).addScaledVector(x,-x.y);y.normalize();const z=x.clone().cross(y).normalize();return {x,y,z,q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}}
 function gripPoint(anchor,axis,approach,s,r=1.6){const f=frame(axis,approach,s),cy=5.0,cz=1.12+r;return {anchor:anchor.clone(),axis:axis.clone(),r,f,W:anchor.clone().addScaledVector(f.y,-cy).addScaledVector(f.z,-cz)}}
 function segmentDigit(o,a,b,r){place(o,a,b);o.position.lerp(b,.5);o.scale.set(r,a.distanceTo(b)/2+r*.56,r)}
 function digits(side,kind,r=1.6){
  const {fingers,thumb,s}=side;
  const shape=kind+':'+r;
  if(!recording&&side.lastShape===shape)return;
  if(!recording)side.lastShape=shape;
  for(let i=0;i<4;i++){const x=(i-1.5)*1.9,ln=[7.55,8.3,7.95,6.4][s>0?i:3-i],w=.85;
   let points;
   if(kind==='grip'){
    const cy=5,cz=1.12+r,R=(r+w+.13)/Math.cos(pi/6);
    points=[V(x,4.7,cz-R),V(x,cy+R*.86,cz-R*.50),V(x,cy+R*.86,cz+R*.50),V(x,cy+R*.12,cz+R*.99)];
   }else{points=[V(x,4.6,.12),V(x*1.075,5.4+ln*.43,kind==="flat"?.87:.12),V(x*1.09,5.4+ln*.77,kind==="flat"?1.07:.65),V(x*1.12,5.4+ln,kind==="flat"?1.13:1.55)]}
   for(let j=0;j<3;j++)segmentDigit(fingers[i][j],points[j],points[j+1],w*(1-j*.10));if(!recording)drawDigit(side.digitShells[i],points,w*1.06)
  }
  const sign=-s;const pts=kind==='grip'?[V(sign*1.15,.85,.25),V(sign*3.35,3.0,1.95),V(sign*1.9,4.1,4.5)]:[V(sign*1.15,.85,.20),V(sign*3.65,3.4,kind==='flat'?.83:.55),V(sign*5.05,6.45,kind==='flat'?1.13:1.5)];
  for(let j=0;j<2;j++)segmentDigit(thumb[j],pts[j],pts[j+1],.82-j*.13);if(!recording)drawDigit(side.digitShells[4],pts,1.07)
 }
 const audit={legs:[],arms:[],grips:[],contacts:[],name:''};
 let track,recording=false,lastMove=null;
 function pose(n,t){
  if(lastMove!==n){track=Array.from({length:8},()=>[]);recording=true;
   for(let i=0;i<=60;i++)evaluate(n,i/120);
   recording=false;lastMove=n;
  }
  const cam=evaluate(n,C(t,0,1));audit.phase=C(t,0,1);syncShell();return cam;
 }
 function evaluate(n,t){
  props.forEach(o=>o.visible=false);root.rotation.set(0,0,0);root.position.set(0,0,0);
  let q=(1-Math.cos(2*pi*t))/2;if(/Pause squat|Box squat/.test(n))q=smooth(C(q*1.13,0,1));
  let H=V(0,93,0),angle=0,cam=[0,91,0,202,n?.36:.23,.04],headAngle=null;
  const targets=sides.map(side=>({side,s:side.s,foot:null,hand:null,grip:null,footTilt:0,footYaw:side.s*5,footFixed:false,handFixed:false,knee:V(side.s*.08,0,1),elbow:V(side.s*.30,0,-1),explicitK:null,explicitE:null,kind:'open'}));
  const setFoot=(o,x,z,surface=0,tilt=0,yaw=o.s*5)=>{o.foot=V(x,surface+sole(tilt),z);o.footTilt=tilt;o.footYaw=yaw;o.footFixed=true;o.surface=surface};
  const setHand=(o,x,z,surface=0,direction=V(0,0,1))=>{o.hand=V(x,surface+2.02,z);o.handFixed=true;o.kind='flat';o.handDirection=direction;o.handSurface=surface};
  const setGrip=(o,x,y,z,axis=X,approach=null,r=1.6)=>{o.gripSpec={anchor:V(x,y,z),axis:axis.clone(),approach,r};o.handFixed=true;o.kind='grip'};
  const forearmFlat=(o,x,z,surf=0)=>{setHand(o,x,z+26,surf);o.explicitE=V(x,surf+7.6,z);o.hand.z=z+Math.sqrt(27*27-(7.6-2.02)**2);o.kind='flat'};
  const feetSpan=(width,z=0,surf=0,tilt=0)=>targets.forEach(o=>setFoot(o,o.s*width,z,surf,tilt));
  const grips=(width,y,z,axis=X,approach=null,r=1.6)=>targets.forEach(o=>setGrip(o,o.s*width,y,z,axis,approach,r));
  const shoulder=()=>H.clone().addScaledVector(dir(angle),52);
  const fromShoulder=(S,a)=>{angle=a;H=S.clone().addScaledVector(dir(a),-52)};
  const boxAt=(z,top,w=60,d=38)=>box(bench,0,top/2,z,w,top,d);
  const squat=/^(Bodyweight squat|Squat \(barbell\)|Pause squat|Sumo squat|Box squat|Wall sit)$/.test(n);
  const split=/split squat|lunge/i.test(n),single=/pistol|Shrimp/i.test(n);
  const mu=n==='Bar muscle-up (strict)',dip=/dip$/i.test(n),push=/push-up|plank/i.test(n)&&!/handstand|Side plank|Reverse plank/i.test(n);
  const hang=/pull-up|chin-up|hang|Hanging/i.test(n)&&!/Australian/i.test(n),row=/row|Australian/i.test(n),lever=/lever/i.test(n);
  const bridge=n==='Glute bridge'||n==='Hip thrust',press=n==='Bench press (barbell)',inverted=/handstand/i.test(n),toe=n==='Toes to bar';
  const core=/^(Lying leg raise|Sit-up|V-up|Reverse crunch|Seated knee tuck|Hollow body hold)$/.test(n);
  let style='standing',footFree=null,armFree=null,seatContact=null;
  if(squat){
   const wall=n==='Wall sit',sumo=n==='Sumo squat',bx=n==='Box squat';if(wall)q=1;
   H=V(0,93-(wall?42:bx?43:48)*q,-(wall?40:bx?30:24)*q);angle=wall?0:(bx?26:35)*q;style='squat';feetSpan(sumo?27:16);
   targets.forEach(o=>{o.knee=V(o.s*(sumo?.53:.15),0,1);o.footYaw=o.s*(sumo?25:10)});
   if(bx){const seatY=37.03;boxAt(-42,seatY,51,39);seatContact={y:seatY,q}}
   if(wall)box(bench,0,85,-54.55,80,170,4);
   if(n==='Squat (barbell)'){const S=shoulder().addScaledVector(dir(angle),2).addScaledVector(V(0,-Math.sin(angle*rad),Math.cos(angle*rad)),-10.8);barbell(S.y,S.z,true);grips(39,S.y,S.z,X,V(0,.15,-1));targets.forEach(o=>o.elbow=V(o.s*.75,-1,-.4))}
   else armFree=o=>{const A=shoulder().add(V(o.s*20));return A.add(V(-o.s*1.5,-8,53.6))};
   cam=[0,88,0,203,1.06,.07]
  }else if(split){
   style='squat';const lunge=/lunge/i.test(n),bul=n==='Bulgarian split squat',rev=n==='Reverse lunge',stride=lunge?smooth(q/.32):1,drop=lunge?smooth((q-.3)/.7):q;
   H=V(0,mix(90,bul?57:48,drop),lunge?(rev?-10:14)*stride:0);angle=9*drop;
   for(const o of targets){const lead=o.s===1,frontZ=lunge?(rev?0:42)*stride:30,backZ=lunge?(rev?-43:0)*stride:bul?-52:-37;
    const swing=lunge&&((rev&&!lead)||(!rev&&lead))?12*Math.sin(pi*stride):0;setFoot(o,o.s*11,lead?frontZ:backZ,(bul&&!lead?32:0)+swing,lead?0:bul?65:mix(4,51,stride),o.s*6);o.swing=swing>.05;o.knee=V(o.s*.08,0,1)}
   if(bul)boxAt(-47,32,55,46);armFree=o=>shoulder().add(V(o.s*20)).add(V(-o.s*8,-23,34));cam=[0,88,0,203,1.12,.07]
  }else if(single){
   H=V(0,92-48*q,-20*q);angle=38*q;style='squat';setFoot(targets[1],11,0);targets[1].knee=V(.07,0,1);
   footFree=(o,B)=>{if(o.s===1)return o.foot;const a=.18+1.22*q;if(n==='Shrimp squat'){const K=B.clone().add(V(0,-43*Math.cos(.58*q),-43*Math.sin(.58*q)));o.explicitK=K;return K.clone().add(V(0,43*Math.sin(.95*q),-43*Math.cos(.95*q)))}o.footTilt=-a/rad;const F=B.clone().add(V(0,-86*Math.cos(a),86*Math.sin(a)));F.y=Math.max(F.y,sole(o.footTilt)+1.2);return F};
   armFree=o=>shoulder().add(V(o.s*20)).add(V(-o.s*4,-5,50));
   if(n==='Assisted pistol squat'){rod(bar,V(-25,0,43),V(-25,166,43),2);setGrip(targets[0],-25,Math.max(68,shoulder().y-12),43,Y,V(0,0,1),2)}
   cam=[0,88,6,205,1.1,.07]
  }else if(mu){
   const nodes=[[0,151,-6,-3],[.38,193,-18,-9],[.56,213,-20,-6],[.72,230,0,36],[.86,244,10,34],[1,258,1,18]];
   fromShoulder(V(0,curve(nodes,q,1)+23,curve(nodes,q,2)),curve(nodes,q,3));barSupport(228,0);
   const gr=pi*smooth((q-.38)/.46);grips(27,228,0,X,V(0,Math.cos(gr),Math.sin(gr)));targets.forEach(o=>o.elbow=V(o.s*.85,-.35,-1));footFree=(o,B)=>B.clone().add(V(0,-86,2));cam=[0,157,0,344,1.06,.05];
  }else if(dip){
   const bd=n==='Bench dip',ring=n==='Ring dip',straight=n==='Straight bar dip';
   if(bd){boxAt(-27,43,82,37);H=V(0,49-24*q,5+3*q);angle=-6+9*q;feetSpan(11,82,0,-12);targets.forEach(o=>setHand(o,o.s*27,-10,43,V(0,0,1)));cam=[0,60,21,169,1.14,.08]}
   else{const gy=130;fromShoulder(V(0,gy+55-33*q,straight?1-9*q:4+12*q),straight?20+12*q:9+9*q);
    if(straight){barSupport(gy,0);grips(28,gy,0,X,V(0,-1,.4))}
    else if(ring){ringSupport(gy,0,30);grips(30,gy,0,V(0,0,1),V(0,-1,0),1.3)}
    else{parallel(gy);grips(29,gy,0,V(0,0,1),V(0,-1,0),2)}
    footFree=(o,B)=>B.clone().add(V(0,-84,-9));cam=[0,112,0,236,1.02,.08]
   }targets.forEach(o=>o.elbow=V(o.s*.23,0,-1));
  }else if(inverted){
   const wall=n.startsWith('Wall'),moving=/push-up/i.test(n),sy=57-(moving?27*q:0);
   fromShoulder(V(0,sy,0),180);style='inverted';headAngle=180;
   targets.forEach(o=>{setHand(o,o.s*23,0,0);o.elbow=V(o.s*(wall?1.55:.65),0,-1)});
   footFree=(o,B)=>B.clone().add(V(0,85.8,wall?-3:0));targets.forEach(o=>o.footTilt=180);
   if(wall)box(bench,0,108,-21.75,84,216,3);cam=[0,103,0,229,.8,.03];
  }else if(push){
   const incline=n==='Incline push-up',decline=n==='Decline push-up',pike=/pike/i.test(n),elev=n==='Elevated pike push-up',kn=n==='Knee push-up',pl=n==='Forearm plank';
   const hs=incline?34:0,fs=decline||elev?34:0,footZ=pike?-45:-76,ft=pike?0:kn?35:70;
   feetSpan(12,footZ,fs,ft);let F=targets[0].foot.clone();F.x=0;let sy=hs+(pl?31:kn?47:57)-(holds.test(n)?0:31*q),sz=F.z+Math.sqrt(Math.max(1,138*138-(sy-F.y)**2));
   if(kn){sy=48-29*q;const kz=-43,ky=6.6;sz=kz+Math.sqrt(95*95-(sy-ky)**2);let a=90-Math.asin((sy-ky)/95)/rad;fromShoulder(V(0,sy,sz),a);targets.forEach(o=>{setFoot(o,o.s*9,kz-Math.sqrt(43*43-(sole(20)-ky)**2),0,20);o.knee=V(0,-1,0)})}
   else if(pike){const S=V(0,51-17*q,40+4*q);const r=solve(S,F,52,86,V(0,1,0),153*rad,true);H=r.joint;const up=S.clone().sub(H).normalize();angle=Math.atan2(up.z,up.y)/rad;}
   else{const a=90-Math.asin(C((sy-F.y)/138,-.99,.99))/rad;fromShoulder(V(n.startsWith('Archer')?10*q:0,sy,sz),a)}
   let width=n==='Diamond push-up'?7.2:n==='Wide push-up'?37:n==='Close-grip push-up'?16:n.startsWith('Archer')?44:23;
   if(pl){const top=36.6,dz=Math.sqrt(137.7**2-(top-F.y)**2),base=F.z+dz;
    fromShoulder(V(0,top,base),Math.atan2(dz,top-F.y)/rad);
    targets.forEach(o=>forearmFlat(o,o.s*20,base,hs))}else targets.forEach(o=>setHand(o,o.s*width,pike?40:n.startsWith('Pseudo')?45:decline?54:48,hs,n==='Diamond push-up'?V(-o.s*.32,0,1).normalize():n.startsWith('Pseudo')?V(o.s*.75,0,.66).normalize():V(0,0,1)));
   targets.forEach(o=>o.elbow=V(o.s*(width>=35?1.1:.48),0,-1));
   if(incline)boxAt(56,34,88,43);if(decline||elev)boxAt(footZ-3,34,70,42);cam=[0,pike?56:incline?59:pl?31:43,0,pike?162:150,1.22,.13];style='horizontal';
  }else if(hang||toe){
   const pull=/pull-up|chin-up/i.test(n),comm=n==='Commando pull-up',neutral=n==='Neutral grip pull-up',f=pull?q:0;
   let sy=146.6+(comm?43:51.7)*f+(n==='Active hang'?4.5:0),sz=-6.4-17.2*f;let a=toe?-3-6*f:-1-3*f;
   if(toe){sy=153+22*q;sz=-10-6*q;a=-6-35*q}
   fromShoulder(V(comm?15*smooth(q/.60):0,sy+23,sz),a);
   if(comm){rod(bar,V(0,230,-65),V(0,230,65),1.6);targets.forEach(o=>setGrip(o,0,230,o.s*7,V(0,0,1),V(0,1,0)))}
   else if(neutral){handles.forEach((o,j)=>rod(o,V(j?27:-27,230,-16),V(j?27:-27,230,16),1.6));targets.forEach(o=>setGrip(o,o.s*27,230,0,V(0,0,1),V(0,1,0)))}
   else{barSupport(230,0);grips(n==='Chin-up'?19:28,230,0,n==='Chin-up'?V(-1,0,0):X,V(0,1,0))}
   const lift=toe?2.91*q:n==='Hanging L-sit'?pi/2:/Hanging .*raise/i.test(n)?q*pi/2:0;
   footFree=(o,B)=>{let r=lift;if(n==='Hanging knee raise'||n==='Assisted pull-up'){r=n==='Assisted pull-up'?.15:lift;const K=B.clone().add(V(0,-43*Math.cos(r),43*Math.sin(r)));o.explicitK=K;return K.clone().add(V(0,-43*Math.cos(r*.28),-43*Math.sin(r*.28)))}o.footTilt=-r/rad;return B.clone().add(V(0,-86*Math.cos(r),86*Math.sin(r)))};
   targets.forEach(o=>o.elbow=V(o.s*(comm?.55:.20-.14*f),-1,comm?-.12:.39*(1-f)));cam=[0,130,0,275,1.0,.05]
  }else if(row||lever||n==='Reverse plank'||n==='Full planche'||n==='L-sit'||n==='Side plank'){
   if(n==='L-sit'){H=V(0,54,0);parallel(49,0,26);grips(26,49,0,V(0,0,1),V(0,-1,0),2);footFree=(o,B)=>B.clone().add(V(0,0,85.9));cam=[0,56,28,145,1.15,.1]}
   else if(n==='Full planche'){fromShoulder(V(0,53,28),90);targets.forEach(o=>setHand(o,o.s*23,10));footFree=(o,B)=>B.clone().add(V(0,0,-85.9));cam=[0,36,-32,145,1.25,.12]}
   else if(n==='Side plank'){// True side-lying frame, no rotation of equipment or floor.
    fromShoulder(V(0,56.6,40),72.04);style='side';cam=[0,40,0,153,1.15,.12];
    footFree=(o,B)=>B.clone().add(V(o.s*1,0,-85.9));
   }
   else if(lever){const back=n==='Back lever',gy=165;fromShoulder(V(0,110,back?26:-26),back?90:-90);barSupport(gy,0);grips(26,gy,0);footFree=(o,B)=>B.clone().addScaledVector(dir(angle),-85.9);cam=[0,123,0,177,1.27,.1]}
   else{const elevated=n==='Feet-elevated row',rev=n==='Reverse plank',ring=n==='Ring row';feetSpan(11,80,elevated?32:0,-45);
    const F=targets[0].foot,sy=rev?53:mix(elevated?61:41,elevated?78:77,q),sz=F.z-Math.sqrt(Math.max(1,138*138-(sy-F.y)**2));fromShoulder(V(0,sy,sz),-90+Math.asin(C((sy-F.y)/138,-.98,.98))/rad);
    if(rev)targets.forEach(o=>setHand(o,o.s*22,sz,0,V(0,0,1)));
    else if(ring){ringSupport(96,-49,26);grips(26,96,-49,V(0,0,1))}
    else{barSupport(96,-49);grips(26,96,-49)}
    if(elevated)boxAt(83,32,58,40);cam=[0,rev?43:55,0,165,1.22,.12]
   }
  }else if(press){
   H=V(0,54,-8);angle=-90;headAngle=-90;box(bench,0,38.2,-40,37,6.6,106);supports.forEach((o,j)=>box(o,0,17,j?-77:0,25,35,6));feetSpan(26,49);
   const S=shoulder(),gy=110-35*q,gz=S.z+12*q+2;barbell(gy,gz,true);grips(37,gy,gz,X,V(0,1,0));targets.forEach(o=>o.elbow=V(o.s*.95,0,.5));cam=[0,67,-13,181,1.10,.25]
  }else if(bridge){
   const thrust=n==='Hip thrust',S=V(0,thrust?48:13.6,thrust?-54:-52);angle=thrust?mix(-62,-90,q):mix(-90,-113,q);H=S.clone().addScaledVector(dir(angle),-52);headAngle=-90;feetSpan(13,thrust?56:53);targets.forEach(o=>o.knee=V(0,1,.12));
   if(thrust){boxAt(-62,33.2,82,24);armFree=o=>H.clone().add(V(o.s*19,3,7))}else targets.forEach(o=>setHand(o,o.s*23,7,0,V(0,0,1)));
   cam=[0,thrust?43:31,0,144,1.26,.12]
  }else if(core){
   const sit=n==='Sit-up',cr=n==='Reverse crunch',v=n==='V-up',tuck=n==='Seated knee tuck',hollow=n==='Hollow body hold';H=V(0,14+(cr?2+12*q:tuck?6:0),0);angle=sit?mix(-90,-20,q):v?mix(-90,-35,q):tuck?mix(-56,-30,q):cr?mix(-90,-105,q):hollow?-76:-90;
   if(sit)feetSpan(12,54);else footFree=(o,B)=>{const a=hollow?.23:tuck?mix(.24,1.14,q):v?1.16*q:cr?mix(.55,1.5,q):1.43*q;
    if(cr||tuck){const K=B.clone().add(V(0,43*Math.sin(a),43*Math.cos(a)));o.explicitK=K;return K.clone().add(V(0,-43*Math.sin(a*.52),43*Math.cos(a*.52)))}
    o.footTilt=-90+a/rad;return B.clone().add(V(0,86*Math.sin(a),86*Math.cos(a)))};
   if(n==='Lying leg raise'||cr)targets.forEach(o=>{setHand(o,o.s*23,0,0);o.elbow=V(o.s*.15,1,0)});armFree=o=>{const S=shoulder();if(sit)return S.clone().add(V(o.s*18,3,43));if(v)return S.clone().add(V(o.s*15,18,44));if(hollow)return S.clone().add(V(o.s*17,4,-47));return S.clone().add(V(o.s*19,-6,39))};cam=[0,44,0,153,1.25,.12];style='core';
  }else if(n==='Kettlebell deadlift'){
   H=V(0,93-37*q,-30*q);angle=66*q;feetSpan(22);style='squat';const y=86-68.5*q,z=24+7*q;grips(6.5,y,z,X,V(0,-1,0));kb.group.visible=true;kb.group.position.set(0,y,z);cam=[0,88,0,203,1.06,.07];
  }else if(n in previewMoves){
   if(n==='Reverse fly (dumbbell)'){H.y=87;angle=61;cam=[0,87,9,202,.83,.13]}
   if(n==='Standing calf raise'){const tilt=27*q;H.y=93+sole(tilt)-sole(0);feetSpan(11,0,0,tilt)}
   else if(n==='Standing hip abduction'){setFoot(targets[0],-11,0);footFree=(o,B)=>{if(o.s<0)return o.foot;const a=.61*q;const F=B.clone().add(V(86*Math.sin(a),-86*Math.cos(a),0));F.y=Math.max(F.y,sole(0)+.7);return F}}
   else feetSpan(11,0);
   if(n.includes('(dumbbell)'))style='dumbbell';if(n==='Cable biceps curl')style='cableCurl';
  }else{feetSpan(n?14:12.6);style='neutral';if(!n)for(const o of targets){o.footYaw=o.s*10;o.explicitE=V(o.s*26.1,116.7,-1.8);o.hand=V(o.s*31,90.6,3.2)}}
  // Resolve fixed contact targets jointly. Body translation is the adjustable degree of freedom;
  // the platform, hand anchor and planted foot remain in world space.
  const up=dir(angle),front=V(0,-up.z,up.y);
  const Aof=o=>H.clone().addScaledVector(up,52).add(V(o.s*20)),Bof=o=>H.clone().add(V(o.s*9));
  function updateGrips(){for(const o of targets)if(o.gripSpec){const g=o.gripSpec,approach=g.approach||g.anchor.clone().sub(Aof(o));o.grip=gripPoint(g.anchor,g.axis,approach,o.s,g.r);o.hand=o.grip.W}}
  const adjust=(o,endpoint,origin,l,m,max)=>{const d=endpoint.clone().sub(origin),len=d.length();if(len<.001)return 0;const limit=C(len,minSpan(l,m,max)+.08,spanMax(l,m)-.08),error=len-limit;if(Math.abs(error)>.025)H.addScaledVector(d,error/len*.72);return Math.abs(error)};
  for(let pass=0;pass<14;pass++){updateGrips();let error=0;for(const o of targets){if(o.footFixed&&!o.explicitK)error+=adjust(o,o.foot,Bof(o),43,43,LIM.knee);if(o.handFixed&&!o.explicitE)error+=adjust(o,o.hand,Aof(o),29,27,LIM.elbow);else if(n==='Forearm plank'&&o.explicitE){const delta=o.explicitE.clone().sub(Aof(o)),dist=delta.length();if(dist>.001){H.addScaledVector(delta,(dist-29)/dist*.72);error+=Math.abs(dist-29)}}}if(error<.08)break}
  updateGrips();
  trunk.position.copy(H);trunk.rotation.set(angle*rad,0,0);pelvis.position.copy(H);pelvis.rotation.set((style==='squat'?angle*.48:angle)*rad,0,0);
  head.position.copy(H).addScaledVector(up,61);head.rotation.set((headAngle??angle-(style==='squat'?angle*.45:0))*rad,0,0);
  audit.name=n;audit.legs=[];audit.arms=[];audit.grips=[];audit.contacts=[];audit.seat=seatContact?{...seatContact,H:H.clone()}:null;
  // Fixed support anchors then two-link IK, no axial length scaling.
  function seg(g,a,b,axis,len){orient(g,a,b,axis);g.scale.set(1,1,1)}
  const frameFoot=(o,F)=>{const f=o.side.foot,t=o.side.toes;f.position.copy(F);f.rotation.set(o.footTilt*rad,o.footYaw*rad,0,'YXZ');
    t.position.copy(V(0,-6.15,12.7).applyQuaternion(f.quaternion).add(F));
    const flex=o.footFixed?Math.max(0,Math.min(75,o.footTilt)):0;
    t.quaternion.copy(f.quaternion).multiply(new T.Quaternion().setFromAxisAngle(X,-flex*rad));
   };
  function handOpen(o,W,E,kind){
   const g=o.side.hand;let y=kind==='flat'?(o.handDirection||V(0,0,1)):W.clone().sub(E);if(y.lengthSq()<.001)y=V(0,-1,0);
   orient(g,W,W.clone().add(y),kind==='flat'||style==='squat'?V(0,-1,0):front);digits(o.side,kind);
  }
  function gripHand(o,g){o.side.hand.position.copy(g.W);o.side.hand.quaternion.copy(g.f.q);digits(o.side,'grip',g.r)}
  for(const o of targets){
   const A=Aof(o),B=Bof(o);let F=o.foot||(footFree?footFree(o,B):B.clone().add(V(0,-85.8,0)));
   let W=o.hand||(armFree?armFree(o):A.clone().add(V(o.s*7,-54,2)));
   let lk=o.explicitK?{joint:o.explicitK,end:F,error:Math.abs(B.distanceTo(o.explicitK)-43)+Math.abs(o.explicitK.distanceTo(F)-43)}:solve(B,F,43,43,o.knee,LIM.knee,o.footFixed);
   // Correct straight-leg direction for horizontally-supported movements: never bend backwards.
   const K=lk.joint;F=lk.end;
   if(style==='dumbbell'||style==='cableCurl'){
    let ad,fd;if(n==='Lateral raise (dumbbell)'){const r=.10+1.36*q;ad=V(o.s*Math.sin(r),-Math.cos(r),.13).normalize();fd=ad.clone().add(V(0,0,.15)).normalize()}
    else if(n==='Front raise (dumbbell)'){const r=.21+1.25*q;ad=V(o.s*.11,-Math.cos(r),Math.sin(r)).normalize();fd=V(o.s*.04,-Math.cos(r+.19),Math.sin(r+.19)).normalize();cam=[0,93,13,205,.87,.08]}
    else if(n==='Reverse fly (dumbbell)'){const r=1.36*q;ad=V(o.s*Math.sin(r),-Math.cos(r),.10).normalize();fd=ad.clone().add(V(0,0,.12)).normalize()}
    else{ad=V(o.s*.06,-1,.03).normalize();const r=.15+2.17*q;fd=V(0,-Math.cos(r),Math.sin(r))}
    o.explicitE=A.clone().addScaledVector(ad,29);W=o.explicitE.clone().addScaledVector(fd,27);
    const axis=n==='Front raise (dumbbell)'||n==='Biceps curl (dumbbell)'||style==='cableCurl'?X:V(0,0,1),f=frame(axis,fd,o.s),anchor=W.clone().addScaledVector(f.y,5).addScaledVector(f.z,2.72);
    o.grip=gripPoint(anchor,axis,fd,o.s,1.6);o.kind='grip';W=o.grip.W;
    if(style==='cableCurl'){cable.group.visible=true;cable.group.position.set(0,anchor.y,anchor.z);rod(straps[0],V(0,anchor.y-3,anchor.z),V(0,8,65),.5);box(supports[0],0,70,69,6,140,6)}else{const d=dumbbells[o.s>0?1:0];rod(d[0],anchor.clone().addScaledVector(axis,-6),anchor.clone().addScaledVector(axis,6),1.6);
    for(let j=1;j<=2;j++){const pos=anchor.clone().addScaledVector(axis,j===1?-6:6);rod(d[j],pos.clone().addScaledVector(axis,-2.5),pos.clone().addScaledVector(axis,2.5),4.3)}}
   }
   if(style==='side'){ // body lying on side, supporting elbow and stacked feet
    // local x offsets are rotated around the long axis so left/right shoulders stack.
    const S=shoulder();A.copy(S).add(V(0,o.s*20,0));B.copy(H).add(V(0,o.s*9,0));F=B.clone().addScaledVector(up,-85.9);lk=solve(B,F,43,43,V(1,0,0),LIM.knee,false);K.copy(lk.joint);F=lk.end;
    if(o.s<0){o.explicitE=V(0,7.6,S.z);W=V(Math.sqrt(27*27-5.58**2),2.02,S.z);o.kind='flat';o.handDirection=V(1,0,0)}else W=A.clone().add(V(0,55.8,1));
   }
   let ak=o.explicitE?{joint:o.explicitE,end:W,error:Math.abs(A.distanceTo(o.explicitE)-29)+Math.abs(o.explicitE.distanceTo(W)-27)}:solve(A,W,29,27,o.elbow,LIM.elbow,o.handFixed);
   const E=ak.joint;W=ak.end;
   // Rotation-minimizing reference frames sampled on the forward half-cycle.
   // Playback, reverse and random seeking all use the same local reference.
   const fwd=style==='side'?V(1,0,0):front;
   function chain(a,j,b,prox,dist,leg){
    const u=j.clone().sub(a).normalize(),v=b.clone().sub(j).normalize();
    const bend=Math.acos(C(u.dot(v),-1,1));
    const key=(leg?0:2)+(o.s>0?4:0);
    const ref=track[key],idx=Math.round(Math.min(t,1-t)*120);
    const transport=(z,from,to)=>z.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(from,to));
    const project=(z,d)=>z.clone().addScaledVector(d,-z.dot(d));
    const pole=project(v,u).multiplyScalar(leg?-1:1);
    let z;
    if(recording){
     const prev=ref[ref.length-1];
     if(prev)z=transport(prev.z,prev.u,u);
     else{
      z=project(fwd,u);
      if(leg&&style!=='side')z=u.clone().cross(X);
      if(z.lengthSq()<.01)z=u.clone().cross(X);
      if(z.lengthSq()<.01)z=project(Y,u);
      z.normalize();
      if(!leg&&bend>.32)z=pole.clone().normalize();
     }
     ref.push({u,z:z.clone()});
    }else{
     const sample=ref[idx];z=transport(sample.z,sample.u,u);
    }
    // A bounded continuous correction, even at full extension or a reversed pole.
    const roll=(leg?18:32)*rad*z.clone().cross(pole).dot(u);
    z.applyAxisAngle(u,roll);
    let distal=transport(z,u,v);
    if(!leg){
     const distalTrack=track[key+1];
     if(recording){
      const prev=distalTrack[distalTrack.length-1];
      if(prev)distal=transport(prev.z,prev.u,v);
      distalTrack.push({u:v,z:distal.clone()});
     }else{
      const base=distalTrack[idx];distal=transport(base.z,base.u,v);
     }
    }
    const twist=leg?o.s*8*rad*smooth(bend/(pi/2)):o.s*rad*(n==='Chin-up'?-32:/curl/i.test(n)?-24:o.kind==='flat'?35:o.grip?18:0);
    distal.applyAxisAngle(v,twist);
    // In a free-arm squat the palm and forearm share one continuous frame.
    // The nearly horizontal arm means the downward reference remains stable.
    if(!leg&&style==='squat'&&!o.grip&&o.kind!=='flat'){
     const palm=project(V(0,-1,0),v);
     if(palm.lengthSq()>.035)distal=palm.normalize();
    }
    if(!leg&&(o.grip||o.kind==='flat')){
     let lateral=o.grip?o.grip.f.x.clone():Y.clone().cross(o.handDirection||V(0,0,1));
     // A shared lateral axis avoids a twisted, pinched wrist. Roll around
     // the radius/ulna only, never bend the forearm to satisfy the palm.
     let wanted=lateral.cross(v);
     if(wanted.lengthSq()>.035){
      wanted.normalize();const rollAngle=Math.atan2(v.dot(distal.clone().cross(wanted)),distal.dot(wanted));
      distal.applyAxisAngle(v,rollAngle);
      z.applyAxisAngle(u,C(rollAngle,-.94,.94)*.66);
     }
    }
    seg(prox,a,j,z);seg(dist,j,b,distal);
   }
   chain(B,K,F,o.side.thigh,o.side.shin,true);chain(A,E,W,o.side.arm,o.side.fore,false);
   const flex=(a,j,b)=>Math.acos(C(j.clone().sub(a).normalize().dot(b.clone().sub(j).normalize()),-1,1))/pi;
   for(const g of [o.side.arm,o.side.fore,o.side.thigh,o.side.shin])for(const mesh of g.children)if(mesh.morphTargetInfluences){const group=anatomy[mesh.userData.id]?.group;const a=flex(A,E,W),k=flex(B,K,F);mesh.morphTargetInfluences[0]=group===2?Math.sin(a*pi*.8):group===3?Math.max(0,.35-a*.4):group===11?Math.sin(k*pi)*.48:group===12?Math.sin(k*pi)*.75:group===13?Math.abs(o.footTilt)/180:0;}
   frameFoot(o,F);if(o.grip)gripHand(o,o.grip);else handOpen(o,W,E,o.kind);
   if(style==='side'){orient(trunk,H,H.clone().add(up),V(1,0,0));orient(pelvis,H,H.clone().add(up),V(1,0,0));const hp=head.position.clone();orient(head,hp,hp.clone().add(up),V(1,0,0));o.side.foot.rotation.set(0,0,pi/2);o.side.toes.position.copy(V(0,-6.15,12.7).applyQuaternion(o.side.foot.quaternion).add(o.side.foot.position));o.side.toes.quaternion.copy(o.side.foot.quaternion)}
   audit.legs.push({a:B.clone(),j:K.clone(),b:F.clone(),error:lk.error,fixed:o.footFixed});
   audit.arms.push({a:A.clone(),j:E.clone(),b:W.clone(),error:ak.error,fixed:o.handFixed});
   if(o.grip)audit.grips.push({anchor:o.grip.anchor.clone(),wrist:W.clone(),model:o.side.hand.position.clone().addScaledVector(o.grip.f.y,5).addScaledVector(o.grip.f.z,1.12+o.grip.r),axis:o.grip.axis.clone()});
   if(o.footFixed&&!o.swing)audit.contacts.push({kind:'foot',point:F.clone(),surface:o.surface,bottom:F.y-sole(o.footTilt)});
   if(o.handFixed&&o.kind==='flat')audit.contacts.push({kind:'palm',point:W.clone(),surface:o.handSurface,bottom:W.y-2.02});
  }
  if(n==='Weighted pull-up'){const p=H.clone().add(V(0,-25,17));rod(weight,p.clone().add(V(-3,0,0)),p.clone().add(V(3,0,0)),12);straps.forEach((o,j)=>rod(o,H.clone().add(V(j?11:-11,2,6)),p,.65))}
  if(n==='Assisted pull-up'){const k=audit.legs[0].j;rod(straps[0],V(-2,230,0),k,1);rod(straps[1],k,V(5,207,0),1)}
  return cam
 }
 setupShell();
 const mapDigitMaterial=new T.MeshStandardMaterial({color:0xb8c6ce,roughness:.6,transparent:true,depthWrite:false,opacity:.70});
 mapDigitMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);
  diffuseColor.a=.70;
  #include <opaque_fragment>`)};
 mapDigitMaterial.customProgramCacheKey=()=> 'hform-digit-outline4311';
 const cold=new T.Color(0x9ca7ac),neutral=new T.Color(0xc8cece),dimmed=new T.Color(0x92a1a7),tint=new T.Color();
 function highlight(ids,sel,specific,colors=null,activityMix=0,isMap=false,hover=-1,lift=0,levels=null){
  const {energy,probeLight}=shell.userData;
  energy.fill(0);probeLight.value.set(isMap?hover:-1,isMap?lift:0);
  const {palette,contact,paletteBytes,paletteTex,bodyMap}=shell.userData;bodyMap.value=isMap?1:0;shell.userData.mapDepth.visible=isMap;shell.material.depthWrite=!isMap;if(shell.material.transparent!==isMap){shell.material.transparent=isMap;shell.material.needsUpdate=true;}shell.renderOrder=isMap?1:0;
  const axis=V(0,1,0).applyQuaternion(bar.quaternion);
  contact.barA.value.set(...bar.position.toArray(),bar.visible&&!shell.userData.rigidPull?bar.scale.x+.055:0);
  contact.barB.value.set(...axis.toArray(),bar.scale.y/2);
  contact.seat.value.set(...bench.position.toArray(),bench.visible?1:0);
  contact.extents.value.copy(bench.scale).multiplyScalar(.5);
  palette[63].set(cold.r,cold.g,cold.b,0);
  for(const a of anatomy){
   const id=a.id,g=a.group,match=id===sel||specific?.includes(id)||(ids.includes(g)&&!(specific&&g===ids[0]));
   const focus=isMap&&(sel!==null||ids.length>0);
   tint.copy(focus&&!match?dimmed:neutral);
   if(match)tint.set(id===sel||specific?.includes(id)||g===ids[0]?0xd94b45:0xe9ad68);
   if(activityMix&&colors)tint.lerp(new T.Color(colors[g]??0xe5e6e1),activityMix);if(levels?.rest&&focus&&!match)tint.lerp(dimmed,.84);
   if(isMap){
    const ratio=levels?.[g]||0;
    energy[id]=Math.max(match&&!levels?.rest ? .66:0,activityMix*(1-Math.exp(-1.6*ratio)));
    if(id===hover)tint.lerp(new T.Color(0x86d849),lift*.86);
   }
   const axillary=[22,23,24,47].includes(id);palette[id].set(tint.r,tint.g,tint.b,isMap?(match?(axillary?.31:.63):0)+(id===hover?(axillary?.45:.85)*lift:0):0)
  }
  for(let k=0;k<64;k++){let o=palette[k];paletteBytes[k*4]=Math.round(255*o.x);paletteBytes[k*4+1]=Math.round(255*o.y);paletteBytes[k*4+2]=Math.round(255*o.z);paletteBytes[k*4+3]=Math.round(255*energy[k]);}
  paletteTex.needsUpdate=true;
  for(const side of sides)for(const m of side.digitShells){m.material=isMap?mapDigitMaterial:mat(0x7d8c93);m.renderOrder=isMap?5:0;}
 }
 return {root,pose,parts,audit,sides,bar,bench,trunk,pelvis,head,shell,skinBones,makeKettlebell,makeCableHandle,dispose(){materials.forEach(m=>m.dispose());fiber.dispose();shell.userData.pullGeometry?.dispose();mapDigitMaterial.dispose();shell.userData.paletteTex.dispose()},highlight}

}
const refs={'Bodyweight squat':'air-squat','Squat (barbell)':'back-squat','Bench press (barbell)':'bench-press','Push-up':'push-up','Pull-up':'strict-pull-up','Parallel bar dip':'dip','Forearm plank':'ace'};
const isRearFocus=(group,id)=>[7,8,9].includes(group)||id===4;
function scene(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false}),world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1500),body=rig();
 world.add(body.root,new T.HemisphereLight(0xfffdf7,0x778478,1.14));
 for(const [x,y,z,p] of [[-4,6,6,1.86],[2,4,-5,1.72],[5,1,3,.68]]){let l=new T.DirectionalLight(0xffffff,p);l.position.set(x,y,z);world.add(l)}
 const grid=new T.PolarGridHelper(85,0,4,80,0x46584b,0x46584b);grid.material.transparent=true;grid.material.opacity=.52;world.add(grid);
 function render(n,t,yaw=0,pitch=0,zoom=1,selected=null,lit=true,pan=0,selectedGroup=null,extra=null){
 if(render.move!==n||render.at!==t){render.cam=body.pose(n,t);render.move=n;render.at=t}
 const [x,y,z,h,a,e]=render.cam,w=canvas.width/canvas.height;
 body.highlight(selectedGroup!==null?[selectedGroup]:lit&&selected===null?zones[n]||[]:[],selected,selectedGroup===null&&lit&&selected===null?({'Lateral raise (dumbbell)':[3],'Front raise (dumbbell)':[2],'Reverse fly (dumbbell)':[4],'Standing hip abduction':[27]}[n]||null):null,extra?.colors,extra?.heat||0,!n,extra?.hover,extra?.lift,extra?.levels);
 const theta=a+yaw,phi=Math.min(1.43,Math.max(-1.43,e+pitch)),center=V(x,y+pan,z);
 const baseline=Math.max(h,(n?(/push-up|plank|bench|raise|bridge|sit|row|Australian|lever|Hollow|planche|Sit-up|V-up|crunch|tuck|thrust/i.test(n)?205:140):92)/w);
 let length=baseline/zoom;
 const reserve=extra?.reserveLegend?Math.min(.43,extra.reserveLegend/Math.max(1,canvas.clientHeight)):0;
 if(reserve){center.y-=baseline*.5*reserve/(1-reserve)/zoom;length/=1-reserve}
 if(extra?.focus){const f=extra.focus,blend=f[6];center.lerp(V(f[0],f[1]+pan,f[2]),blend);const desired=Math.max(29,f[3]*1.35,Math.max(f[4],f[5])*1.38/w);length=(baseline*(1-blend)+desired*blend)/zoom+(reserve?baseline*reserve/(1-reserve)*(1-blend)/zoom:0);}
 // Keep all limbs visible at 1x, including rotated and low poses.
 if(n){
  const pos=body.shell.geometry.attributes.artPosition.array;
  const u=V(Math.cos(theta),0,-Math.sin(theta)),v=V(-Math.sin(theta)*Math.sin(phi),Math.cos(phi),-Math.cos(theta)*Math.sin(phi));
  let l=Infinity,r=-Infinity,b=Infinity,h=-Infinity;
  for(let i=0;i<pos.length;i+=3){
   const X=pos[i]-x,Y=pos[i+1]-y,Z=pos[i+2]-z;
   const a=X*u.x+Z*u.z,d=X*v.x+Y*v.y+Z*v.z;
   l=Math.min(l,a);r=Math.max(r,a);b=Math.min(b,d);h=Math.max(h,d)
  }
  const span=Math.max(baseline,(r-l+18)/(.90*w),(h-b+18)/.9);
  const sx=span*w*.45-9,sy=span*.45-9;
  center.addScaledVector(u,Math.min(l+sx,Math.max(0,r-sx))).addScaledVector(v,Math.min(b+sy,Math.max(0,h-sy)));
  length=span/zoom;
 }
 camera.position.copy(center).addScaledVector(V(Math.sin(theta)*Math.cos(phi),Math.sin(phi),Math.cos(theta)*Math.cos(phi)),500);camera.lookAt(center);
 camera.top=length/2;camera.bottom=-length/2;camera.right=length*w/2;camera.left=-length*w/2;camera.updateProjectionMatrix();renderer.render(world,camera)
 }
 function focusBounds(group,id,side=0){
  const bilateral=isRearFocus(group,id);if(bilateral)side=0;
  const geo=body.shell.geometry,areas=body.shell.userData.areas,p=geo.attributes.position,b=new T.Box3(),v=V();
  for(let i=0;i<areas.length;i++){const k=areas[i];if(k===255||(id===null?groupFor(k)!==group:k!==id))continue;v.fromBufferAttribute(p,i);if(!side||Math.sign(v.x)===side)b.expandByPoint(v)}
  if(b.isEmpty())return [0,91,0,180,60,30,0];
  const c=b.getCenter(V()),d=b.getSize(V());return [bilateral?0:c.x,c.y,c.z,d.y,bilateral?2*Math.max(Math.abs(b.min.x),Math.abs(b.max.x)):d.x,d.z,1]
 }
 const proxy=new T.Mesh(body.shell.userData.outer.geometry,body.shell.material);
 const pins=new Map();
 const api={render,renderer,grid,focusBounds,lastPickSide:0,
 anchor(g){
  if(!pins.has(g)){
   const pts=[],geo=body.shell.geometry,areas=body.shell.userData.areas;
   for(let i=0;i<areas.length;i+=3)if(areas[i]!==255&&groupFor(areas[i])===g)pts.push([V().fromBufferAttribute(geo.attributes.position,i),V().fromBufferAttribute(geo.attributes.normal,i)]);
   pins.set(g,pts)
  }
  const front=camera.getWorldDirection(V()).negate(),right=V(1,0,0).applyQuaternion(camera.quaternion);
  let best=-Infinity,point=null;
  for(const [p,n] of pins.get(g)){
   const facing=n.dot(front);if(facing<.28)continue;
   const score=facing*12-p.dot(right)*.36+p.dot(front)*.42;
   if(score>best){best=score;point=p}
  }
  if(!point)return null;
  const a=point.clone().project(camera);return [(a.x+1)*50,(1-a.y)*50]
 },pick(x,y){
  const ray=new T.Raycaster();ray.setFromCamera({x,y},camera);
  const m=body.shell;const staticPose=body.audit.name==='';
  if(!staticPose){m.updateMatrixWorld(true);m.skeleton.update();m.boundingSphere=null;}
  const h=ray.intersectObject(staticPose?proxy:m,false)[0];if(!h)return -1;
  if(atlasState.ready){const id=atlasPick(h.uv);api.lastPickSide=Math.sign(h.point.x);return id;}
  const pts=[h.face.a,h.face.b,h.face.c].map(k=>({id:m.userData.areas[k],d:(staticPose?proxy:m).getVertexPosition(k,V()).applyMatrix4(m.matrixWorld).distanceToSquared(h.point)})).sort((a,b)=>a.d-b.d);
  const target=pts.find(a=>a.id!==255&&a.d<pts[0].d+1.6);if(!target)return -1;
  api.lastPickSide=Math.sign(h.point.x);return target.id;
 },dispose(){const geometries=new Set(),materials=new Set();world.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)});geometries.forEach(o=>o.dispose());body.dispose();renderer.dispose();renderer.forceContextLoss()}};
 return api

}
window.hfScene=scene;window.hfZones=zones;window.hfRig=rig;
export function mount(){
 const host=this,n=this.getAttribute('move')||'',map=!n,ids=zones[n]||[],still=map||holds.test(n),ref=refs[n];
 this.innerHTML='<div class="hfView"><canvas aria-label="Interactive 3D body"></canvas><div class="hfTools"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Reset view">↺</button></div><div class="hfLabel">'+(map?'Drag to rotate · Tap a muscle':still?'Hold position':'3D preview')+'</div></div><div class="hfDock" hidden></div><div class="hfBar">'+(still?'':'<button class="hfPlay">Pause</button><input type="range" min="0" max="1000" value="0" aria-label="Movement position"><button class="hfSpeed">1×</button>')+'<button class="hfLight">'+(map?'Back':'Muscles')+'</button></div><div class="hfTags"></div><div class="hfDetail"></div>';
 const find=s=>this.querySelector(s),c=find('canvas'),tag=find('.hfTags'),detail=find('.hfDetail'),dock=find('.hfDock'),scrub=find('input'),play=find('.hfPlay'),lightBtn=find('.hfLight');
 const tools=[...this.querySelectorAll('.hfTools button')];
 let view;try{view=scene(c)}catch{this.innerHTML='<small>3D unavailable. Enable WebGL to explore this model.</small>';return}
 let t=0,yaw=0,pitch=0,zoom=1,pan=0,ry=0,rp=0,rz=1,rpan=0,selected=null,selectedGroup=null,region=null,mode=null,groupTab='muscles',light=true,speed=1,active=!still&&!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,raf=0,dirty=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let focus=[0,91,0,180,60,30,0], currentFocus=focus.slice(), pickedSide=0;
 const fullFocus=()=>{focus=[0,91,0,180,60,30,0];zoom=1;pan=0};
 function setFocus(g,id=null,fromTap=false){
  if(!map)return;
  const limb=[1,2,3,4,10,11,12,13,14,15,16,18].includes(g);
  const bilateral=isRearFocus(g,id);const side=!bilateral&&id!==null&&(limb||g===17)?(pickedSide||1):0;
  focus=view.focusBounds(g,id,side);zoom=1;pan=0;
  if(!fromTap||bilateral){const rear=bilateral||[3,10,12,13].includes(g);let targetYaw=rear?pi-.23:-.23;
  if(id!==null&&!bilateral){const special={3:1.28,4:2.22,8:3.58,9:2.52,12:3.1,13:1.05,22:2.66,23:2.49,47:2.55,27:1.98,30:1,31:-.58,33:2.65,35:3.55,40:-1.1,41:-1.45,39:2.45,43:1.3,44:1.16,53:2.04,54:3.76,57:1.35};if(special[id]!=null)targetYaw=special[id]}
  yaw=ry+Math.atan2(Math.sin(targetYaw-ry),Math.cos(targetYaw-ry));pitch=bilateral?-.04:0;lightBtn.textContent=rear?'Front':'Back'}
  dirty=true
 }

 if(play)play.textContent=active?'Pause':'Play';
 if(map){tag.hidden=true;detail.hidden=true;find('.hfView').append(lightBtn);find('.hfBar').hidden=true}
 let qualityCap=2,slow=0;const resize=()=>{const d=Math.min(map?3:qualityCap,Math.max(map?1.95:1.45,devicePixelRatio||1),Math.sqrt((map?2500000:850000)/Math.max(1,c.clientWidth*c.clientHeight)));view.renderer.setSize(Math.max(1,c.clientWidth*d),Math.max(1,c.clientHeight*d),false);dirty=true};
 const observer=new ResizeObserver(resize);observer.observe(c);resize();
 let hover=-1,lift=0,want=-1,stamp=0,probe=null;
 const readout=find('.hfLabel'),hint=readout.textContent;
 function updateLabel(){
  const m=anatomy[hover];
  readout.classList.toggle('hfGlowLabel',!!m);
  const score=m&&activityOn&&activityState==='ready'&&activity?.availableGroups.has(m.group)?activity.muscles[m.group].score:null;
  if(m&&recovery&&score!==null){readout.textContent=m.label+' · '+since(historyGroups[m.group]?.last);return}
  readout.textContent=m?m.label+(score===null?'':' · '+score+(score===1?' weighted set':' weighted sets')):hint
 }
 function tick(now){
   const dt=Math.min(60,now-stamp||16);stamp=now;
   if(probe){const {x,y}=probe;probe=null;want=view.pick(x,y)}
   if(want!==hover&&lift<.045){hover=want;lift=0;updateLabel();dirty=true}
   const target=hover>=0&&want===hover?1:0;
   if(Math.abs(target-lift)>.002){lift+=(target-lift)*(reduce?1:1-Math.exp(-dt/66));dirty=true}

   if(!map&&active&&!document.hidden&&last&&now-last>31){
    slow=Math.max(0,slow+(now-last>57?1:-1));
    if(slow>=10&&qualityCap>1.2){qualityCap=Math.max(1.2,qualityCap-.4);slow=0;resize()}
   }
   if(active&&!document.hidden&&last&&now-last>31){t=(t+Math.min(90,now-last)*speed/(/muscle-up|Toes to bar/i.test(n)?6000:3800))%1;last=now;scrub.value=t*1000;dirty=true}
   if(!last||document.hidden||!active)last=now;
   // Ease toward the actual pointer target; never change the selected muscle on rotation.
   const f=reduce?1:1-Math.exp(-dt/(map?160:65));
   const move=Math.abs(ry-yaw)+Math.abs(rp-pitch)+Math.abs(rz-zoom)+Math.abs(rpan-pan);
   if(move>.001){ry+=(yaw-ry)*f;rp+=(pitch-rp)*f;rz+=(zoom-rz)*f;rpan+=(pan-rpan)*f;dirty=true}
   else if(move>0){ry=yaw;rp=pitch;rz=zoom;rpan=pan;dirty=true}
   const desiredHeat=personal&&activityOn&&activityState==='ready'&&(recovery||selected===null&&selectedGroup===null)?1:0;
   if(Math.abs(heat-desiredHeat)>.002){heat+=(desiredHeat-heat)*(reduce?1:1-Math.exp(-dt/115));dirty=true}else if(heat!==desiredHeat){heat=desiredHeat;dirty=true}
   if(map){for(let i=0;i<focus.length;i++)if(Math.abs(currentFocus[i]-focus[i])>.001){currentFocus[i]+=(focus[i]-currentFocus[i])*f;dirty=true}else if(currentFocus[i]!==focus[i]){currentFocus[i]=focus[i];dirty=true}}
   if(dirty){view.render(n,active&&speed===1?Math.round(t*120)/120:t,ry,rp,rz,selected,light,rpan,selectedGroup,{hover,lift,colors:activityColors,levels:activityLevels,heat,focus:map?currentFocus:null,reserveLegend:personal&&activityOn&&mode===null&&activityState==='ready'?Math.min(116,(recovery?restLegend:legendBox).offsetHeight+10):0});positionAlert();dirty=false}
   raf=requestAnimationFrame(tick)
 }
 function el(tag,cls,content){const a=document.createElement(tag);if(cls)a.className=cls;if(content)a.textContent=content;return a}
 function button(cls,label,fn,pressed){const b=el('button',cls,label);b.type='button';b.onclick=fn;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));return b}
 const closePanel=()=>{mode=null;region=null;selectedGroup=selected=null;groupTab='muscles';fullFocus();dirty=true;info()};
 const reframeIfOpening=()=>{if(mode===null){zoom=1;pan=0}};
 const chooseRegion=r=>{region=r;selectedGroup=selected=null;mode='browse';fullFocus();dirty=true;info()};
 function chooseGroup(g){if(g===undefined||g===null)return;reframeIfOpening();region=regionFor(g);selected=null;selectedGroup=g;mode='group';groupTab='muscles';pickedSide=0;setFocus(g);dirty=true;info()}
 function choose(id,fromTap=false){if(id===null||id===undefined||id<0){closePanel();return}const m=anatomy[id];if(!m)return;reframeIfOpening();selected=id;selectedGroup=null;region=regionFor(m.group);mode='muscle';groupTab='muscles';if(!fromTap)pickedSide=1;setFocus(m.group,id,fromTap);dirty=true;info()}
 function browse(){if(mode){closePanel();return}reframeIfOpening();region=null;selectedGroup=selected=null;mode='browse';fullFocus();dirty=true;info()}
 if(map){const b=button('hfBrowse','Muscles',browse);b.setAttribute('aria-expanded','false');find('.hfTools').append(b)}
  // Activity mode only lives on the Body tab (the Guide's generic anatomy
 // dialog remains independent). Only dismissal keys and expiry times persist.
 const personal=map&&!!host.closest('.hfBody');
 const dismissKey='hf-session-notice-dismissals';
 let dismissed=new Set();
 try{dismissed=new Set(JSON.parse(localStorage.getItem(dismissKey)||'[]').filter(x=>x.expires>Date.now()).map(x=>x.key))}catch{}
 let recovery=false,history=[],signals=[],lastById=new Map(),lastByTitle=new Map(),historyGroups=[],restLegend,sortMode='latest';let activityOn=personal,period='week',reference=12,activity=null,activityColors=null,activityLevels=null,heat=0;
 let templates=new Map(),templatesReady=false,workouts=new Map(),loaded=0,pages=1,orderedPages=true,oldest=Infinity,controller=null,activityState='idle',activityError='';
 let warn=null,leader=null,alertGroup=null,rankButton=null;let toolbar=null,selectRange=null,toggleMode=null,activityLine=null,legendBox=null;
  const keyName=s=>String(s||'').toLowerCase().replace(/[^a-z0-9åäö]/g,'');
 function since(t){
  if(!t)return 'No log in 90 days';
  const h=Math.max(0,(Date.now()-t)/3600000);
  return h<1?'Under 1h ago':h<48?Math.floor(h)+'h ago':Math.floor(h/24)+'d ago'
 }
 function indexHistory(now){
  lastById.clear();lastByTitle.clear();
  historyGroups=Array.from({length:20},()=>({last:0,load:0,sets:0,failures:0,lateFailures:0}));
  history=[...workouts.values()].filter(w=>{const t=Date.parse(w.date);return t<=now&&t>=now-90*dayMs}).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  for(const w of history){
   const t=Date.parse(w.date);
   for(const e of w.exercises||[]){
    const sets=Number(e.sets);if(!Number.isFinite(sets)||sets<=0)continue;
    const tmp=templates.get(e.id),name=keyName(e.name||tmp?.title||tmp?.name);
    if(e.id!=null&&!lastById.has(e.id))lastById.set(e.id,t);
    if(name&&!lastByTitle.has(name))lastByTitle.set(name,t);
    const primary=activityGroup[tmp?.primary];if(primary===undefined)continue;
    const groups=new Set([primary,...(tmp.secondary||[]).map(k=>activityGroup[k])]);
    for(const g of groups){
     const m=historyGroups[g];if(!m)continue;
     const weighted=sets*(g===primary?1:.5);
     if(!m.last)m.last=t;
     if(m.last===t){
      m.sets+=weighted;
      m.failures+=e.failureSets||0;
      m.lateFailures+=e.lateFailureSets||0;
     }
     m.load+=window.hformRecovery.recoveryContribution({...e,sets},g===primary?1:.5,(now-t)/3600000)
    }
   }
  }
  signals=window.hformRecovery.sessionSignals(history,templates,activityGroup,now);
 }
 function paintHistory(){
  if(!activity)return;
  if(recovery){
   activityLevels=historyGroups.map(()=>0);activityLevels.rest=true;
   activityColors=historyGroups.map(m=>m.last?new T.Color(0x128353).lerp(new T.Color(0xcbf9dc),m.load/(m.load+3)).getHex():0x85918c)
  }else{
   activityLevels=activity.muscles.map((m,i)=>activity.availableGroups.has(i)?m.score/(reference*activity.scale):0);
   activityColors=activity.muscles.map((m,i)=>activity.availableGroups.has(i)?volumeColor(m.score,reference,activity.scale):0xbcc9c9)
  }
  dirty=true
 }
 function showHistory(){
  header('Recovery','Last 90 days · Latest session first',null);
  dock.append(el('small','hfDistributionNote','Darker green means less recent load. Ordinary set contributions halve each day. Logged failure sets add to estimated load. Failure after two comparable working sets fades more slowly. This is a visual scale, not a readiness test. Consider how you feel and how your warm-up goes.'));
  const rows=historyGroups.map((m,g)=>({...m,g})).filter(m=>m.last).sort((a,b)=>b.last-a.last||b.sets-a.sets);
  if(!rows.length)dock.append(el('p','','No mapped training in the last 90 days.'));
  for(const m of rows){
   const b=button('hfGroupRow hfRestRow','',()=>chooseGroup(m.g));
   const dot=el('span','hfDot');dot.style.background='#'+activityColors[m.g].toString(16).padStart(6,'0');
   b.append(dot,el('b','',fineGroups[m.g]),el('small','',since(m.last)+' · '+m.sets+' sets'+(m.failures?' · '+m.failures+' to failure':'')));dock.append(b)
  }
 }
 function toolsFor(label,update){
  const row=el('div','hfFind'),input=el('input'),order=el('select');
  input.type='search';input.placeholder=label;input.setAttribute('aria-label',label);
  order.setAttribute('aria-label','Sort results');
  for(const [v,t] of [['latest','Most recent'],['az','A–Z'],['za','Z–A']])order.add(new Option(t,v));
  order.value=sortMode;row.append(input,order);dock.append(row);
  const apply=()=>update(keyName(input.value));
  input.oninput=apply;order.onchange=()=>{sortMode=order.value;apply()};apply()
 }
 const byTitle=(a,b)=>a.localeCompare(b,'en')*(sortMode==='za'?-1:1);
 function muscleIndex(){
  const grid=el('div','hfGroupGrid');
  toolsFor('Find a muscle',query=>{
   grid.replaceChildren();
   const gs=(region?regions.filter(r=>r.name===region):regions).flatMap(r=>r.groups);
   const rows=[];
   for(const g of gs){
    const members=idsByGroup(g),time=historyGroups[g]?.last||0;
    if(!query||keyName(fineGroups[g]).includes(query)||keyName(regionFor(g)).includes(query))rows.push({g,title:fineGroups[g],sub:members.length+(members.length===1?' area':' areas'),time});
    if(query)for(const id of members){const m=anatomy[id];if(keyName(m.label+' '+m.latin).includes(query)&&keyName(m.label)!==keyName(fineGroups[g]))rows.push({g,id,title:m.label,sub:fineGroups[g],time})}
   }
   rows.sort((a,b)=>(sortMode==='latest'?b.time-a.time:0)||byTitle(a.title,b.title));
   for(const row of rows){
    const b=button('hfGroupRow','',()=>row.id===undefined?chooseGroup(row.g):choose(row.id));
    const txt=el('span');txt.append(el('b','',row.title),el('small','',row.sub+(row.time?' · '+since(row.time):'')));
    b.append(txt,el('span','hfChevron','›'));grid.append(b)
   }
   if(!rows.length)grid.append(el('small','','No matching muscles.'))
  });dock.append(grid)
 }
 function recent(item){return lastById.get(item.id)||lastByTitle.get(keyName(item.title))||lastByTitle.get(keyName(item.profile||item.preview))||0}
 function restControls(){
  restLegend=el('div','hfActivityLegend hfRestLegend');restLegend.hidden=true;
  const row=el('div','hfRestScale');row.append(el('span','','Recent load'),el('span','hfRamp'),el('span','','More time off'));
  const infoRow=el('div','hfLegendFoot');infoRow.append(el('small','','Grey · No log in 90 days'),button('hfRank','Last trained',()=>{mode='rest';fullFocus();dirty=true;info()}));
  restLegend.append(row,infoRow);find('.hfView').append(restLegend)
 }

 function ranking(){
  return activity.muscles.map((m,g)=>({...m,g})).filter(m=>activity.availableGroups.has(m.g)&&fineGroups[m.g]).sort((a,b)=>b.score-a.score||a.g-b.g)
 }
 function initAlert(){
  warn=button('hfWarning','',()=>{
   if(warn.dataset.notice==='true'){
    mode='notices';fullFocus();dirty=true;info()
   }else if(alertGroup!==null)chooseGroup(alertGroup)
  });
  warn.hidden=true;
  leader=document.createElementNS('http://www.w3.org/2000/svg','svg');
  leader.setAttribute('class','hfLead');leader.setAttribute('aria-hidden','true');
  leader.innerHTML='<line x1="25%" y1="27%" stroke="#ff8178" stroke-width="1.25"/><circle r="3" fill="#ff8178" stroke="#351b19"/>';
  find('.hfView').append(leader,warn)
 }
 function updateAlert(){
  if(!warn)return;
  const target=reference*(activity?.scale||1);
  const rows=legendBox.hidden||!activity?[]:ranking();
  const over=rows.filter(m=>m.score>target);
  const first=over[0];
  alertGroup=first?.g??null;warn.hidden=!first;leader.style.display='none';
  const status=legendBox.querySelector('.hfStatusText');
  if(status){
   status.textContent=first?(over.length===1?'1 group above reference':over.length+' groups above reference')+' · Check recovery':rows.some(m=>m.score>0)?'Within reference · Follow your plan':'No mapped activity in this period';
   status.classList.toggle('above',!!first)
  }
  const visible=activityOn&&activityState==='ready'&&mode===null
    ? signals.filter(item=>!dismissed.has(item.key)) : [];
  const notice=visible.find(item=>item.status!=='checkIn') ?? (recovery ? visible[0] : null);
  warn.dataset.notice=Boolean(notice);
  if(notice){
   if(notice.status==='checkIn'){
    alertGroup=null;
    warn.hidden=false;
    warn.dataset.tone='neutral';
    warn.replaceChildren(el('b','','Review final set'),el('span','',notice.exercise),el('small','',notice.drop.before+' → '+notice.drop.after+' reps'));
    warn.title='Review the change in repetitions.';
    warn.setAttribute('aria-label','Review final set for '+notice.exercise);
    dirty=true;
    return
   }
   if(status&&!first)status.textContent='Review your workout note';
   alertGroup=notice.group??null;warn.hidden=false;
   const lower=notice.status==='lower'||notice.status==='lowerSets';
   warn.dataset.tone=lower?'amber':'red';
   warn.replaceChildren(el('b','',lower?'Lower load logged':'Injury note'),el('span','',notice.exercise),el('small','','Review workout'));
   warn.title='Review the exercise and source workout.';
   warn.setAttribute('aria-label',(lower?'Lower load logged for ':'Injury note for ')+notice.exercise+'. Open workout notes');
   dirty=true;
   return
  }
  warn.dataset.tone='red';
  if(!first)return;
  warn.replaceChildren(el('b','',fineGroups[first.g]+' ↗'),el('span','',first.score+' / '+Number(target.toFixed(1))+' sets'),el('small','','Above reference'));
  warn.title='Review your recovery and performance before adding volume.';
  warn.setAttribute('aria-label',fineGroups[first.g]+' above reference. Open details');
  dirty=true
 }
 function positionAlert(){
  if(!warn||warn.hidden)return;
  const xy=alertGroup===null?null:view.anchor(alertGroup);
  if(alertGroup===null){warn.style.top='28%';leader.style.display='none';return}
  if(!xy||xy[0]<0||xy[0]>100||xy[1]<0||xy[1]>100){leader.style.display='none';return}
  const [x,y]=xy;
  const canvasW=c.clientWidth,canvasH=c.clientHeight;
  const top=Math.max(94,Math.min(canvasH-168,y*canvasH/100-55));
  warn.style.top=top+'px';
  const w=warn.offsetWidth,h=warn.offsetHeight;
  leader.style.display=x*canvasW/100<w+10&&Math.abs(y*canvasH/100-top-h/2)<h/2?'none':'block';
  const line=leader.firstChild,dot=leader.lastChild;
  const tone=warn.dataset.tone==='amber'?'#e9ad68':'#ff8178';
  line.setAttribute('stroke',tone);dot.setAttribute('fill',tone);
  line.setAttribute('x1',8+w*.85);line.setAttribute('y1',top+h*.5);
  for(const [a,b,v] of [['x2','cx',x],['y2','cy',y]]){line.setAttribute(a,v+'%');dot.setAttribute(b,v+'%')}
 }
 function workoutLink(workout){
  const date=new Date(workout.date).toLocaleDateString(undefined,{month:'short',day:'numeric'});
  const link=el('a','',workout.title+' · '+date);
  link.href='https://hevy.com/workout/'+encodeURIComponent(workout.workoutId);
  link.target='_blank';
  link.rel='noopener noreferrer';
  return link
 }
 function drawNotices(){
  header('Workout notes','Recent training signals',null);
  const list=el('div','hfSignalList');
  const visible=signals.filter(item=>!dismissed.has(item.key));
  visible.sort((a,b)=>Number(a.status==='checkIn')-Number(b.status==='checkIn'));
  for(const signal of visible){
   const card=el('section','hfActivityCard hfSignalCard');
   const messages={
    reported:'Your notes mention an injury. Check how you feel before your next set.',
    lower:'The later workout shows less volume for this exercise.',
    lowerSets:'You logged fewer weighted sets for this muscle group.',
    early:'You returned to a similar or higher volume within three days. Check how the movement feels.',
    earlySets:'You logged a similar or higher set count for this group within three days.',
    checkIn:signal.drop&&'The final working set fell from '+signal.drop.before+' to '+signal.drop.after+' reps compared with the previous set. Review whether that was intentional.'
   };
   const title=signal.status==='checkIn'?'Review final set':'Injury note';
   card.dataset.tone=signal.status==='checkIn'?'neutral':signal.status.startsWith('lower')?'amber':'red';
   const heading=el('div','hfSignalHeading');
   heading.append(el('strong','',title+' · '+signal.exercise),button('hfExplain','Dismiss',()=>{
    dismissed.add(signal.key);
    try{
     const items=JSON.parse(localStorage.getItem(dismissKey)||'[]').filter(x=>x.expires>Date.now()&&x.key!==signal.key);
     items.push({key:signal.key,expires:Date.parse(signal.date)+14*dayMs});
     localStorage.setItem(dismissKey,JSON.stringify(items));
    }catch{}
    if(signals.some(item=>!dismissed.has(item.key)))info();
    else{closePanel();toggleMode.focus()}
   }));
   card.append(heading,workoutLink(signal));
   if(signal.group!==undefined&&signal.status!=='checkIn'){
    const label=(signal.explicitGroup?'Area in note: ':'Exercise’s primary group: ')+fineGroups[signal.group];
    card.append(el('small','',label));
   }
   const comparison=signal.comparison;
   if(comparison){
    const unit={kg:'kg × reps',reps:'reps',sets:'weighted sets'}[comparison.unit];
    const format=value=>value.toLocaleString(undefined,{maximumFractionDigits:1});
    const summary=el('div','hfSignalChange',format(comparison.before)+' → '+format(comparison.after)+' '+unit);
    card.append(summary,workoutLink(comparison));
   }
   card.append(el('small','',messages[signal.status]));
   list.append(card);
  }
  dock.append(list);
 }
 function drawRanking(){
  header('Training distribution',periods.find(p=>p[0]===period)[1]+' · Weighted sets',null);
  if(!activity){dock.append(el('small','',activityError||'Loading volume…'));return}
  const rows=ranking(),total=rows.reduce((s,m)=>s+m.score,0),target=reference*activity.scale;
  if(!total){dock.append(el('p','','No mapped sets for this period.'));return}
  const elevated=rows.filter(m=>m.score>target);
  if(elevated.length)dock.append(el('div','hfOver',elevated.map(m=>fineGroups[m.g]).join(', ')+' above reference. Review recovery and recent performance before adding volume.'));
  dock.append(el('small','hfDistributionNote','Percentages show each group’s share of weighted sets. Training volume cannot tell you muscle size. Your plan may favour some groups.'));
  const list=el('div','hfResults');
  for(const row of rows){
   const share=row.score/total*100;
   const b=button('hfVolumeRow','',()=>chooseGroup(row.g)),rail=el('span','hfRail'),fill=el('span');
   const color='#'+volumeColor(row.score,reference,activity.scale).toString(16).padStart(6,'0');
   fill.style.width=share+'%';fill.style.background=color;rail.append(fill);
   b.append(el('b','',fineGroups[row.g]),el('span','',row.score+' sets · '+(share>0&&share<1?'<1':Math.round(share))+'%'),rail);
   if(row.score>target)b.classList.add('above');
   list.append(b)
  }
  dock.append(list)
 }

 function renderActivityStatus(){
  if(!personal)return;
  if(hover>=0)updateLabel();
  toggleMode.classList.toggle('resting',recovery);
  selectRange.disabled=!activityOn||recovery;selectRange.hidden=recovery;
  toolbar.querySelector('.hfRefresh').disabled=!activityOn;
  toolbar.classList.toggle('hfRecovering',recovery);
  const visible=activityOn&&mode===null&&activityState==='ready';
  legendBox.hidden=!visible||recovery;restLegend.hidden=!visible||!recovery;updateAlert();
  const line=activityLine;line.replaceChildren();line.title="";
  if(!activityOn){line.textContent='Explore individual muscles';return}
  if(activityState==='loading'){line.textContent='Syncing Hevy activity…';return}
  if(activityState==='error'){
   if(activityError==='Connect Hevy'){const link=el('a','','Connect Hevy ↗');link.href='/api/auth/hevy/login';line.append('Local anatomy',link);return}
   line.append(document.createTextNode(activityError+' · '));
   const b=button('hfRetry','Retry',()=>loadActivity(true));line.append(b);
   if(activityError==='Connect Hevy'){const link=el('a','','Connect');link.href='/api/auth/hevy/login';line.append(document.createTextNode(' · '),link)}
   return
  }
  const showNotices=()=>{
   if(!signals.some(item=>!dismissed.has(item.key)&&(item.status!=='checkIn'||recovery)))return;
   line.append(' ',button('hfRetry','Workout notes',()=>{mode='notices';fullFocus();dirty=true;info()}));
  };
  if(recovery&&activity){line.textContent='Time, volume and logged failure';showNotices();return}
  if(!activity){line.textContent='Waiting for Hevy';return}
  const coverage=activity.all?Math.round(activity.mapped/activity.all*100):100;
  line.textContent=activity.count+(activity.count===1?' workout · ':' workouts · ')+activity.mapped+(activity.mapped===1?' mapped set':' mapped sets')+(coverage<100?' · '+coverage+'% coverage':'');
  showNotices();
  if(activity.unmapped.length)line.title='Unmapped: '+activity.unmapped.slice(0,12).join(', ');
 }
 async function loadActivity(refresh=false){
  if(!personal||!activityOn)return;
  controller?.abort();const ac=new AbortController();controller=ac;
  const key=period,now=Date.now(),cut=Math.min(periodStart(key,now),now-90*dayMs);
  activityState='loading';activity=null;activityLevels=null;activityColors=null;activityError='';dirty=true;renderActivityStatus();
  if(refresh){signals=[];if(mode==='notices')closePanel();lastById.clear();lastByTitle.clear();historyGroups=[];workouts=new Map();loaded=0;pages=1;oldest=Infinity;orderedPages=true;templates=new Map();templatesReady=false}
  try{
   if(!templatesReady){
    const first=await activityPage('templates',1,ac.signal);if(ac.signal.aborted||controller!==ac)return;
    for(const x of first.items)templates.set(x.id,x);
    if(first.pages>500)throw Error('Too many templates');
    for(let i=2;i<=first.pages;i++){const p=await activityPage('templates',i,ac.signal);if(ac.signal.aborted||controller!==ac)return;for(const x of p.items)templates.set(x.id,x)}
    templatesReady=true
   }
   const need=()=>loaded===0||loaded<pages&&((!orderedPages||oldest>=cut));
   while(need()){
    if(loaded>=500)throw Error('History limit reached');
    const page=await activityPage('workouts',loaded+1,ac.signal);if(ac.signal.aborted||controller!==ac)return;pages=page.pages;loaded++;
    for(const w of page.items){const d=Date.parse(w.date);if(Number.isFinite(d)){if(d>oldest)orderedPages=false;oldest=Math.min(oldest,d);workouts.set(w.id,w)}else orderedPages=false}
    if(!page.items.length&&loaded<pages)throw Error('Incomplete history');
   }
   if(ac.signal.aborted||controller!==ac)return;
   activity=activitySummary([...workouts.values()],templates,key,now);indexHistory(now);
   paintHistory();
   activityState='ready';
  }catch(e){if(ac.signal.aborted||controller!==ac)return;activityState='error';activityError=e.message||'Sync unavailable';activity=null;activityLevels=null;activityColors=null}
  dirty=true;renderActivityStatus();if(mode&&!dock.contains(document.activeElement))info();
 }
 function activityCard(g){
  if(!personal||!activityOn||!activity)return;
  if(recovery){
   const r=historyGroups[g],card=el('section','hfActivityCard');
   card.append(el('strong','',since(r?.last)),el('small','',r?.last?r.sets+' weighted sets in the last session · '+new Date(r.last).toLocaleDateString():'No recent mapped sets'));
   if(r?.failures){
    const detail=r.lateFailures?' Extra load fades more slowly after two comparable working sets.':' These sets add to estimated load.';
    card.append(el('small','hfFailureDetail',r.failures+' '+(r.failures===1?'set':'sets')+' to failure.'+detail));
   }
   card.append(el('small','','The colour estimates recent load. Check how you feel during warm-up.'));
   dock.append(card);return
  }
  const m=activity.muscles[g];if(!m)return;
  const card=el('section','hfActivityCard');
  const top=el('div','hfActivityStatsHead');top.append(el('strong','',fineGroups[g]+' · activity'),el('span','',periods.find(p=>p[0]===period)?.[1]||period));
  card.append(top);
  if(!activity.availableGroups.has(g)){card.append(el('small','','Not separately mapped by Hevy. No individual volume estimate available.'));dock.append(card);return;}
  const items=el('div','hfActivityNumbers');
  for(const [v,label] of [[m.direct,'Direct sets'],[m.indirect,'Secondary sets'],[m.days,'Training days']]){const k=el('div');k.append(el('b','',String(v)),el('small','',label));items.append(k)}card.append(items);
  const target=reference*activity.scale,bar=el('div','hfActivityBar'),fill=el('i');fill.style.width=Math.min(100,m.score/target*100)+'%';fill.style.background='#'+volumeColor(m.score,reference,activity.scale).toString(16).padStart(6,'0');bar.append(fill);card.append(bar);
  if(m.score>target)card.append(el('small','hfOver','Above your reference. Check recovery before adding more sets.'));const label=m.score===0?'No mapped sets':m.score<=target?'Within reference':'Above reference';
  card.append(el('small','',m.score+' weighted sets · '+label+' · '+Math.round(target*10)/10+' set reference'));
  if(m.last)card.append(el('small','','Last logged '+new Date(m.last).toLocaleDateString(undefined,{month:'short',day:'numeric'})));
  card.append(el('small','hfActivityCaveat','Group-level estimate. Individual muscle heads share the same activity. Not a recovery or injury prediction.'));dock.append(card)
 }
 function initActivity(){
  if(!personal)return;
  toolbar=el('section','hfActivity');const row=el('div','hfActivityControls');
  toggleMode=el('select','hfMode');toggleMode.setAttribute('aria-label','Body view');
  for(const v of ['Activity','Anatomy','Recovery'])toggleMode.add(new Option(v,v));
  toggleMode.onchange=()=>{
   if(mode==='volume'||mode==='rest'||mode==='notices')closePanel();
   activityOn=toggleMode.value!=='Anatomy';recovery=toggleMode.value==='Recovery';
   if(recovery)indexHistory(Date.now());
   paintHistory();renderActivityStatus();dirty=true;
   if(activityOn&&!activity&&activityState!=='loading')loadActivity();
   if(mode)info()
  };
  restControls();
  selectRange=el('select','hfPeriod');selectRange.setAttribute('aria-label','Activity period');for(const [v,l] of periods){const op=el('option','',l);op.value=v;selectRange.append(op)}selectRange.value=period;selectRange.onchange=()=>{period=selectRange.value;loadActivity()};
  const refresh=button('hfRefresh','↻',()=>loadActivity(true));refresh.setAttribute('aria-label','Refresh training data');
  refresh.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6.4M20 4v7h-7"/></svg>';
  row.append(toggleMode,selectRange,refresh);toolbar.append(row);activityLine=el('div','hfActivityLine');activityLine.setAttribute('role','status');toolbar.append(activityLine);host.prepend(toolbar);
  legendBox=el('div','hfActivityLegend');const label=el('div','hfLegendRange');for(const [color,labelText] of [['#f0f0eb','No sets'],['#e9ad68','Within ref.'],['#d94b45','Above ref.'],['#bcc9c9','No data']]){const a=el('span');const i=el('i');i.style.background=color;a.append(i,document.createTextNode(labelText));label.append(a)}legendBox.append(el('div','hfStatusText'),label);
  const sub=el('div','hfLegendFoot');const note=el('p','hfVolumeInfo','Weighted sets apply to the whole muscle group. For example, 3 direct sets plus 4 supporting sets count as 5. Pale to orange means recorded volume up to your reference. Red means more than that. Check how you feel and how your performance is trending. A high count alone cannot show overtraining. A direct set counts as 1, a supporting set as ½. For today or one workout we compare with a full week. Longer periods scale by days. Grey means no separate mapping.');note.hidden=true;
 const why=button('hfExplain','How to read',()=>{note.hidden=!note.hidden;dirty=true;why.setAttribute('aria-expanded',String(!note.hidden))});why.setAttribute('aria-expanded','false');rankButton=button('hfRank','Breakdown',()=>{mode='volume';fullFocus();dirty=true;info()});sub.append(why,rankButton);initAlert();const settings=button('hfReference','12 sets/wk',()=>{const sel=el('select');sel.setAttribute('aria-label','Weekly volume reference');for(const k of [6,8,10,12,15,18,20]){const o=el('option','',k+' sets/wk');o.value=k;sel.append(o)}sel.value=reference;sel.onchange=()=>{reference=+sel.value;if(activity)paintHistory();settings.textContent=reference+' sets/wk';sel.replaceWith(settings);renderActivityStatus();if(mode)info()};settings.replaceWith(sel);sel.focus()});sub.append(settings);legendBox.append(sub,note);find('.hfView').append(legendBox);renderActivityStatus();loadActivity();
 }

 function pretty(m){
  if(/^Biceps (long|short) head$/i.test(m.label))return 'Biceps brachii · '+m.label.split(' ')[1].replace(/^./,x=>x.toUpperCase())+' head';
  if(/^Triceps (long|lateral|medial) head$/i.test(m.label))return 'Triceps brachii · '+m.label.split(' ')[1].replace(/^./,x=>x.toUpperCase())+' head';
  if(/^Biceps femoris /i.test(m.label))return 'Biceps femoris · '+(m.label.includes('long')?'Long head':'Short head');
  return m.label;
 }
 function header(title,sub,back){
   const h=el('div','hfSheetHead');if(back){const b=button('hfBack','‹',back);b.setAttribute('aria-label','Back to previous muscle level');h.append(b)}
   const txt=el('div','hfSheetTitle');txt.append(el('strong','',title));if(sub)txt.append(el('small','',sub));h.append(txt);
   const x=button('hfSheetClose','×',closePanel);x.setAttribute('aria-label','Close muscle panel');h.append(x);dock.append(h)
 }
 function appendExerciseList(m,whole=false){
  const list=el('div','hfResults');const byKey=new Map();
  const candidates=whole?idsByGroup(m.group).flatMap(id=>exerciseMatches(anatomy[id])):exerciseMatches(m);
  for(const entry of candidates){const k=entry.item.title.toLowerCase(),prev=byKey.get(k);if(!prev||entry.rank<prev.rank)byKey.set(k,entry)}
  const matches=[...byKey.values()].filter(({item})=>n===''||item.profile!==n&&item.preview!==n).sort((a,b)=>a.rank-b.rank||Number(!(a.item.profile||a.item.preview))-Number(!(b.item.profile||b.item.preview))||a.item.title.localeCompare(b.item.title));
  toolsFor('Search exercises',query=>{
   list.replaceChildren();
   const hits=matches.filter(e=>keyName(e.item.title).includes(query)).sort((a,b)=>(sortMode==='latest'?recent(b.item)-recent(a.item):0)||byTitle(a.item.title,b.item.title));
   for(const {item,why} of hits){const b=button('hfExercise','',()=>window.hfOpen(item));const thumb=window.hfThumb?.[item.profile||item.preview];
   if(thumb){const img=el('img');img.src=thumb;img.alt='';img.loading='lazy';b.append(img)}else b.append(el('span','hfFallback','↗'));
   const txt=el('div'),last=recent(item);
   if(last&&last===recent(hits[0].item)&&sortMode==='latest')b.classList.add('hfRecent');
   txt.append(el('b','',item.title),el('small','',last?'Last trained · '+since(last):why+(item.preview?' · 3D preview':thumb?'':' · Library only')));b.append(txt,el('span','hfChevron','›'));list.append(b)
  }
  if(!hits.length)list.append(el('p','','No matching exercises in the current library.'));});
  dock.append(list,el('small','hfSheetNote','Most recent uses up to 90 days of Hevy history. Matches are group estimates.'));
 }
 function info(){
  tag.replaceChildren();detail.replaceChildren();dock.replaceChildren();dock.scrollTop=0;dock.hidden=mode===null;
  host.classList.toggle('hfDockOpen',mode!==null);
  if(mode&&!reduce)dock.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'});
  find('.hfBrowse')?.setAttribute('aria-expanded',String(mode!==null));
  if(!map)for(const g of ids){const b=button('',fineGroups[g],()=>chooseGroup(g),selectedGroup===g||groupFor(selected)===g);tag.append(b)}
  host.classList.toggle('hfListing',personal&&(mode==='muscle'||(mode==='group'&&groupTab==='exercises')));
  if(mode==='notices'){drawNotices()}else if(mode==='rest'){showHistory()}else if(mode==='volume'){
   drawRanking()
  }else if(mode==='browse'){
   header('Muscles',region||'Choose a region',region?()=>chooseRegion(null):null);
   const row=el('div','hfRegionChips');for(const r of regions)row.append(button('',r.name,()=>chooseRegion(r.name),region===r.name));dock.append(row);
   muscleIndex();
  }else if(mode==='group'){
   const g=selectedGroup;header(fineGroups[g],regionFor(g),()=>chooseRegion(regionFor(g)));if(groupTab!=='exercises')activityCard(g);
   const tabs=el('div','hfSibling');tabs.append(button('','Muscle areas',()=>{groupTab='muscles';info()},groupTab==='muscles'),button('','Exercises',()=>{groupTab='exercises';info()},groupTab==='exercises'));dock.append(tabs);
   if(groupTab==='exercises'){appendExerciseList({group:g},true)}
   else {const list=el('div','hfGroupGrid');for(const id of idsByGroup(g)){const m=anatomy[id],b=button('hfGroupRow','',()=>choose(id));const txt=el('span');txt.append(el('b','',pretty(m)),el('small','',m.deep?'Deep / partly covered':m.latin));b.append(txt,el('span','hfChevron','›'));list.append(b)}dock.append(list)}
  }else if(mode==='muscle'){
   const m=anatomy[selected];
   header(fineGroups[m.group],regionFor(m.group)+' · '+pretty(m),()=>chooseGroup(m.group));
   const subtitle=el('div','hfAnatomyLine',m.latin+(m.deep?' · Deep / partly covered; not individually exposed on the model.':''));dock.append(subtitle);
   if(personal&&activityOn&&activity){
    const detail=el('details','hfStatsFold'),summary=el('summary','',recovery?'Last trained · '+since(historyGroups[m.group]?.last):fineGroups[m.group]+' · '+activity.muscles[m.group].score+' weighted sets');
    detail.append(summary);activityCard(m.group);detail.append(dock.lastElementChild);dock.append(detail)
   }
   const siblings=el('div','hfSibling');for(const id of idsByGroup(m.group))siblings.append(button('',pretty(anatomy[id]),()=>choose(id),id===selected));dock.append(siblings);
   appendExerciseList(m)
  }
  if(personal)renderActivityStatus();
  if(!map){
   if(light){const legend=el('div','hfLegend');for(const [color,label] of [['#D94B45','Primary muscles'],['#E9AD68','Secondary muscles']]){const entry=el('span'),dot=el('i');dot.style.background=color;entry.append(dot,document.createTextNode(label));legend.append(entry)}detail.append(legend)}
   else detail.append(el('span','','Drag to rotate · Pinch to zoom'));
   detail.append(el('small','','Illustrative 3D preview · Not yet technique-validated'));
   if(ref){const a=el('a','','Technique reference ↗');a.href=ref==='ace'?'https://www.acefitness.org/resources/everyone/exercise-library/32/front-plank/':'https://www.crossfit.com/essentials/the-'+ref;a.target='_blank';a.rel='noopener noreferrer';detail.append(a)}
  }
 }
 initActivity();info();
 const clamp=z=>Math.max(.7,Math.min(3.2,z));
 tools[0].onclick=()=>{zoom=clamp(zoom*1.22);dirty=true};tools[1].onclick=()=>{zoom=clamp(zoom/1.22);dirty=true};tools[2].onclick=()=>{fullFocus();yaw=pitch=pan=0;dirty=true;if(map)lightBtn.textContent='Back'};
 c.tabIndex=0;c.setAttribute('aria-label','Interactive 3D model. Arrow keys rotate, plus and minus zoom, Home resets.');
 c.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.15;if(e.key==='ArrowRight')yaw+=.15;if(e.key==='ArrowUp')pitch=Math.min(1.3,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(-1.3,pitch-.12);if(e.key==='+'||e.key==='=')zoom=clamp(zoom*1.15);if(e.key==='-')zoom=clamp(zoom/1.15);if(e.key==='Home'){yaw=pitch=pan=0;fullFocus()}dirty=true};
 c.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001));dirty=true};
 const pointers=new Map();let moved=0,dist=0;
 const span=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 function pointAt(e){if(!map)return;const r=c.getBoundingClientRect();probe={x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height}}
 const clearHover=()=>{probe=null;want=-1};
 c.onpointerleave=clearHover;
 c.onpointerdown=e=>{pointAt(e);c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){dist=span();moved=20}else moved=0};
 c.onpointermove=e=>{let p=pointers.get(e.pointerId);if(!p){if(e.pointerType==="mouse"||e.pointerType==="pen")pointAt(e);return}let dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;
  if(moved>6)clearHover();if(pointers.size===2){let d=span();if(dist>0)zoom=clamp(zoom*d/dist);dist=d;pan=Math.max(-85,Math.min(85,pan+dy*.2))}
  else{yaw-=dx*.012;pitch=Math.max(-1.3,Math.min(1.3,pitch+dy*.009))}dirty=true};
 c.onpointercancel=e=>{clearHover();pointers.delete(e.pointerId);dist=0;moved=20};c.onlostpointercapture=e=>pointers.delete(e.pointerId);
 c.onpointerup=e=>{clearHover();pointers.delete(e.pointerId);if(moved<7){let r=c.getBoundingClientRect(),id=view.pick((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);if(id>=0){pickedSide=view.lastPickSide;choose(id,true)}else if(!map)closePanel()}};
 if(play){play.onclick=()=>{active=!active;if(!active){qualityCap=2;slow=0;resize()}last=0;play.textContent=active?'Pause':'Play'};scrub.oninput=()=>{active=false;play.textContent='Play';t=scrub.value/1000;dirty=true};find('.hfSpeed').onclick=e=>{speed=speed===1?.5:1;e.currentTarget.textContent=speed+'×'}}
 lightBtn.onclick=()=>{if(map){const back=lightBtn.textContent==='Back';yaw=back?pi-.23:-.23;pitch=-.04;lightBtn.textContent=back?'Front':'Back';dirty=true}else{light=!light;lightBtn.setAttribute('aria-pressed',String(light));dirty=true;info()}};
 tick(performance.now());this.stop=()=>{cancelAnimationFrame(raf);observer.disconnect();controller?.abort();view.dispose()};
 }
