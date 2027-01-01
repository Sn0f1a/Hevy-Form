'use strict';
// Static anatomy studies. Positions use the sculpt.py rest frame in mm.
// Every slot is a catalogue ID, never a Hevy training-volume multiplier.
const AnatomyAtlas=(()=>{
  function region(section,title,ids,labels,y,h,width,angle=0,deep=[]){
    return {section,title,ids,labels,view:[0,y,0,h,width],angle,deepIds:deep,shader:8};
  }
  const front=(...args)=>region(2,...args),legs=(...args)=>region(4,...args);
  const back=Math.PI;
  const groups={
    core:front('Abdominals',[14,15,44],['Rectus abdominis','External oblique','Serratus anterior'],1178,680,550),
    wall:front('Deep abdominal wall',[16,17],['Internal oblique','Transversus abdominis'],1150,600,520,.42,[16,17]),
    traps:front('Trapezius',[18,19,20],['Upper traps','Mid traps','Lower traps'],1370,625,590,back),
    back:front('Back',[24,25],['Lats','Spinal erectors'],1230,750,610,back),
    scapula:front('Shoulder blades',[22,47,23],['Infraspinatus','Teres minor','Teres major'],1360,460,565,back),
    rhomboids:front('Rhomboids',[21,48],['Rhomboid major','Rhomboid minor'],1370,485,500,back,[21,48]),
    cuff:front('Deep rotator cuff',[45,46],['Supraspinatus','Subscapularis'],1390,510,550,back,[45,46]),
    glutes:legs('Glutes',[26,27,28],['Gluteus maximus','Gluteus medius','Gluteus minimus'],925,645,520,back-.32,[28]),
    quads:legs('Quadriceps',[29,30,31],['Rectus femoris','Vastus lateralis','Vastus medialis'],730,710,520),
    hips:legs('Outer hip & thigh',[55,57],['Sartorius','Tensor fasciae latae'],770,780,550,.4),
    inner:legs('Inner thigh',[40,41,56],['Adductors','Gracilis','Iliopsoas'],785,765,525,.43,[56]),
    hamstrings:legs('Hamstrings',[33,35,34],['Biceps femoris · long','Semitendinosus','Biceps femoris · short'],692,705,520,back,[34]),
    thigh:legs('Deep thigh',[32,36],['Vastus intermedius','Semimembranosus'],710,725,515,0,[32,36]),
    calves:legs('Calves',[37,38,39],['Medial head','Lateral head','Soleus'],297,610,495,back),
    shins:legs('Lower leg',[42,43],['Tibialis anterior','Fibularis group'],285,590,500,.38)
  };
  const names=Object.keys(groups);
  const ids=names.flatMap(n=>groups[n].ids);
  const deep=new Set(names.flatMap(n=>groups[n].deepIds));
  const {min,max,abs,sin,cos,PI}=Math;
  const clamp=x=>max(0,min(1,x));
  const ellipse=(a,b)=>1-a*a-b*b;
  const band=(x,c,w,y,h,r)=>ellipse((x-c)/w,(y-h)/r);

  // Lateral surfaces and insertions are bounded by the neighbouring
  // compartment. The central line keeps left and right regions separate.
  function trunk(f,x,y,z){
    if(y<936||x>217)return;
    const ventral=(z-12)/32,dorsal=(-z-22)/33;
    const line=1293-.0035*x*x;
    const belly=clamp((y-973)/147);
    const outer=68-.00060*(y-1205)**2;
    const half=outer-6+5*belly;
    const row=(y+.003*x*x-.21*x);
    const notch=max(...[1132,1191,1244].map(level=>Math.exp(-(((row-level)/8)**2))));
    f[14]=min(ventral,(x-4)/16,(half-x-5*notch)/19,(line-y)/22,
      (y-1013-.007*x*x)/31,1-.3*notch);
    const serration=sin((y-.78*x)*2*PI/26);
    const ribs=1189+.70*(x-90)+5*serration;
    f[44]=min((x-86-10*serration)/24,(y-ribs)/24,(1347-y)/32,
      (z-11)/30,(192-x)/21);
    f[15]=min((x-outer-2)/30,(z+22)/45,(ribs-y)/43,
      (y-971-.46*x)/44,(1280-y)/60,(177-x)/23);
    f[16]=min((z+10)/36,band(x,96+.1*(y-1100),69,y,1110,134));
    f[17]=min((z+18)/45,band(x,85,80,y,1123,151));
    // The upper, transverse and ascending fibres share a continuous fan.
    const top=1537-1.10*x+.0037*x*x;
    const spine=1404+.14*x;
    const edge=min((top-y)/31,(y-1164-1.47*x)/48,(183-x)/32,dorsal);
    f[18]=min(edge,(y-spine)/33);
    f[19]=min(edge,(134-x)/18,(spine-y)/32,(y-1339-.29*x)/32);
    f[20]=min(edge,(.465*(y-1160)-x)/24,(1339+.29*x-y)/42);
    f[21]=min(dorsal,band(x,56+.46*(1364-y),55,y,1359,79));
    f[48]=min(dorsal,band(x,53+.66*(1423-y),49,y,1424,25));
    f[45]=min(dorsal,band(x,120,83,y-.16*x,1418,25));
    f[46]=min(dorsal,band(x,114+.24*(y-1361),63,y,1361,84));
    const blade=min(dorsal,(x-72)/26,(207-x)/36);
    const ridge=y-.44*(x-150)-1338;
    f[22]=min(blade,(ridge-11)/18,band(x,144,74,y-.2*(x-140),1377,47));
    f[47]=min(blade,band(x,157,53,ridge,0,19));
    f[23]=min(blade,(-ridge-13)/20,band(x,150,62,y-.44*(x-150),1301,26));
    f[24]=min((x-49-.14*(y-1100))/30,(17-z)/44,(y-968-1.13*x)/43,
      (1235+.52*x-y)/36,(186-x)/26,(1348-y)/41);
    f[25]=min(dorsal,(1194+.84*x-y)/30,band(x,34+.046*(y-1080),29,y,1102,147));
  }

  function pelvis(f,x,y,z){
    if(y<490||y>1060||x>211)return;
    const rear=(-z-4)/36;
    const hipLine=1060-.94*x;
    f[26]=min(rear,(166-x)/33,(hipLine-y)/55,(y-830-.15*x)/35,(x-7)/27,
      band(x,79,102,y,914,114));
    f[27]=min((12-z)/33,(y-hipLine)/41,band(x,138,63,y,951,97));
    f[28]=min((28-z)/32,band(x,149,51,y,946,67));
    f[56]=min((z-22)/37,band(x,85+.32*(y-930),36,y,937,117));
    // Tensor fasciae latae and the oblique track of sartorius.
    f[57]=min((z+4)/34,band(x,164-.1*(y-914),32,y,912,99));
    const t=clamp((982-y)/478);
    const strap=154-108*sin(t*PI*.66)+23*t*t;
    f[55]=min((z-12)/32,(16-abs(x-strap))/13,(948-y)/34,(y-563)/52);
    f[57]=min(f[57],(x-strap-14)/20);
    const inner=49+.09*(740-y);
    f[40]=min((z+9)/27,(strap-x-8)/19,band(x,inner-1,48,y,773,147));
    f[41]=min((28-z)/25,(z+41)/24,band(x,inner-21,19,y,711,210));
    const axis=126-.079*(y-538);
    f[29]=min((z-47)/36,(x-strap-10)/24,band(x,axis+12,40,y,702,174));
    f[30]=min((z+14)/45,band(x,axis+65,42,y,707,190));
    f[31]=min((z-16)/41,(x-strap-8)/20+max(0,605-y)/30,band(x,axis-31,33,y,633,131));
    f[32]=min((z-26)/44,band(x,axis,46,y,708,197));
    f[33]=min(rear,band(x,axis+33,44,y,677,179));
    f[35]=min(rear,band(x,axis-28,34,y,682,169));
    f[34]=min(rear,band(x,axis+45,35,y,624,127));
    f[36]=min(rear,band(x,axis-40,41,y,674,166));
  }

  function leg(f,x,y,z){
    if(y>487||y<87||x>222)return;
    const t=clamp((485-y)/370);
    const a=.125*t*t*(3-2*t);
    const lateral=(x-142)*cos(a)-z*sin(a);
    const front=(x-142)*sin(a)+z*cos(a);
    const rear=(-front-16)/46;
    f[37]=min(rear,band(lateral,-23+.065*(y-330),36,y,344,127));
    f[38]=min(rear,band(lateral,21-.026*(y-337),32,y,355,105));
    f[39]=min((-front-3)/47,band(lateral,0,55,y,256,141));
    f[42]=min((front+2)/26,band(lateral,6+.044*(y-254),25,y,275,166));
    f[43]=min((front+34)/34,band(lateral,41+.095*(y-307),21,y,284,162));
  }

  // Materialise sparse signed fields once per mesh, on first use. Losing
  // fields are clipped against the winner to keep interpolated edges apart.
  function build(arm){
    const {reference:p}=arm;
    const delts=arm.weights('delts'),pec=arm.weights('chest');
    const fields=Object.fromEntries(ids.map(id=>[id,[]]));
    const f=new Float32Array(58);
    for(let i=0;i<p.length;i+=3){
      const x=abs(p[i]),y=p[i+1],z=p[i+2];
      if(x<1||x>222||y<85||y>1555)continue;
      f.fill(-1);
      trunk(f,x,y,z);pelvis(f,x,y,z);leg(f,x,y,z);
      const border=min((x-7)/12,-.09-max(pec[i],pec[i+1],delts[i],delts[i+1],delts[i+2]));
      let best=-1,second=-1,owner=-1;
      for(const id of ids){
        if(f[id]<=-1||deep.has(id))continue;
        if(f[id]>best){second=best;best=f[id];owner=id}
        else second=max(second,f[id]);
      }
      for(const id of ids){
        if(f[id]<=-1)continue;
        const value=deep.has(id)?min((x-7)/12,f[id]):
          min(border,f[id],(f[id]-(id===owner?second:best))*.86-.05);
        if(value> -1)fields[id].push(i,value);
      }
    }
    return fields;
  }
  const cache=new WeakMap();
  // Smooth signed fields along actual triangle edges, before the sharp
  // shader threshold. No averaging across a gap between the legs or arms.
  function smooth(out,index,passes){
    const sum=new Float32Array(out.length),degrees=new Uint8Array(out.length/3);
    for(const v of index)degrees[v]++;
    for(let pass=0;pass<passes;pass++){
      sum.fill(0);
      for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
        const a=index[i+k]*3,b=index[i+(k+1)%3]*3;
        sum[a]+=out[b];sum[a+1]+=out[b+1];sum[a+2]+=out[b+2];
      }
      for(let i=0;i<degrees.length;i++){
        const w=.55/(degrees[i]||1);
        for(let j=i*3;j<i*3+3;j++)out[j]=.45*out[j]+w*sum[j];
      }
    }
  }
  function weights(arm,name,index,out=new Float32Array(arm.rest.length)){
    if(!cache.has(arm))cache.set(arm,build(arm));
    const fields=cache.get(arm);
    out.fill(-1);
    groups[name].ids.forEach((id,j)=>{
      const list=fields[id];
      for(let k=0;k<list.length;k+=2)out[list[k]+j]=list[k+1];
    });
    smooth(out,index,name==='scapula'||name==='hips'?1:2);
    for(let i=0;i<out.length;i+=3){
      const limit=(abs(arm.reference[i])-9.8)/10;
      if(limit<1)for(let k=i;k<i+3;k++)out[k]=min(limit,out[k]);
    }
    return out;
  }
  // This layer replaces the five forearm subregions with their parent
  // compartments. Deep projections can only be opened in a local study.
  const maps=new WeakMap();
  function overview(arm,index,armGroups){
    if(maps.has(arm))return maps.get(arm);
    const field=new Float32Array(arm.rest.length).fill(-1);
    const owner=new Int8Array(field.length).fill(-1);
    const work=new Float32Array(field.length);
    for(const [name,g] of Object.entries({...armGroups,...groups})){
      if(g.parent||g.deepIds?.length===g.ids.length)continue;
      if(g.section)weights(arm,name,index,work);
      else arm.weights(name,work);
      for(const [slot,id] of g.ids.entries()){
        if(id===g.deep||deep.has(id))continue;
        // A different channel on the borders of the traps, lats and glutes
        // keeps adjacent bellies distinct in the whole-body view.
        const channel=({24:1,25:0,26:2,27:0,55:2,57:0,40:1,41:0})[id]??slot;
        for(let i=0;i<work.length;i+=3){
          if(work[i+slot]<=field[i+channel])continue;
          field[i+channel]=work[i+slot];
          owner[i+channel]=id;
        }
      }
    }
    const result={field,owner};
    maps.set(arm,result);
    return result;
  }

  function pickOverview({field,owner},face,bary){
    if(!face)return null;
    const vertices=[face.a,face.b,face.c],w=[bary.x,bary.y,bary.z];
    let best=.05,id=null;
    for(let j=0;j<3;j++){
      let total=0,strongest=0,key=null;
      for(let k=0;k<3;k++){
        const at=3*vertices[k]+j;
        const contribution=field[at]*w[k];
        total+=contribution;
        if(contribution>strongest){strongest=contribution;key=owner[at]}
      }
      if(total>best){best=total;id=key}
    }
    return id;
  }
  return {groups,weights,overview,pickOverview};
})();
if(typeof module!=='undefined')module.exports=AnatomyAtlas;
