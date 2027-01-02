const fs=require('fs'),lab=require('node:path').resolve(__dirname,'../..')+'/public/anatomy-lab/';
const read=f=>Uint8Array.from(fs.readFileSync(lab+f+'.bin')).buffer;
const arm=require(lab+'upper-arm'),motion=require(lab+'motion');
const {rest:reference,index,sourceMap}=require(lab+'studio').join(read('body'),read('studio'));
const {rest}=arm.load(read('arms'),reference,true);
const post=rest.slice(),solver=motion.build(rest,reference,index);
function save(name,b){fs.writeFileSync(name+'.bin',Buffer.from(b.buffer,b.byteOffset,b.byteLength))}
save('rest',rest);save('index',index);save('map',sourceMap);
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // Relax the moving shoulder patch along mesh edges only. The inner arm
  // and lateral ribs are close in space but must not share neighbours.
  function shoulderPatch(rest,index){
    const edges=[],weight=new Float32Array(rest.length/3);
    for(let i=0;i<rest.length;i+=3){
      const x=Math.abs(rest[i]),y=rest[i+1];
      weight[i/3]=ease((x-80)/55)*ease((y-1165)/93)*ease((1515-y)/48);
    }
    const total=new Float32Array(rest.length/3);
    for(let k=0;k<index.length;k+=3)for(let l=0;l<3;l++){
      const i=index[k+l],j=index[k+(l+1)%3];
      if(!weight[i]&&!weight[j])continue;
      const len=Math.hypot(rest[i*3]-rest[j*3],rest[i*3+1]-rest[j*3+1],rest[i*3+2]-rest[j*3+2]);
      edges.push(i*3,j*3,len);
      total[i]+=1/len;
    }
    const active=[];
    for(let i=0;i<weight.length;i++)if(weight[i]){
      weight[i]/=total[i];active.push(i*3);
    }
    const buf=new Float32Array(rest.length);
    return p=>{
      for(let it=0;it<24;it++){
        buf.fill(0);
        for(let k=0;k<edges.length;k+=3){
          const i=edges[k],j=edges[k+1],len=edges[k+2];
          const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2];
          const ratio=Math.sqrt(x*x+y*y+z*z)/len;
          const f=(it<12?.56:Math.max(0,1-1.85/ratio)*1.3+Math.min(0,1-.48/ratio)*.7)/len;
          buf[i]+=x*f;buf[i+1]+=y*f;buf[i+2]+=z*f;
        }
        for(const i of active){
          const a=weight[i/3];
          p[i]+=a*buf[i];p[i+1]+=a*buf[i+1];p[i+2]+=a*buf[i+2];
        }
      }
    };
  }

const relax=shoulderPatch(rest,index);
for(const v of process.argv.slice(2)){
 solver.apply(post,motion.pose('press',Number(v)));
 save('raw'+v,post);
 relax(post);
 save(v,post);
}
