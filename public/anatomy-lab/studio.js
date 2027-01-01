'use strict';
// Reuse the approved torso and extremities. The head has its own topology
// so the eye rims and the back of each ear get dedicated edge loops.
const AnatomyStudio={
  join(data,patch){
    const src=new DataView(data),hdr=new DataView(patch);
    const n=src.getUint32(4,true),f=src.getUint32(8,true);
    const neck=hdr.getUint32(4,true),head=hdr.getUint32(8,true),extra=hdr.getUint32(12,true);
    if(src.getUint32(0)!==0x48464132||data.byteLength!==12+7*n+6*f||
       hdr.getUint32(0)!==0x48465331||neck+head>65535||patch.byteLength!==16+8*head+6*extra)
      throw Error('Invalid Studio model');
    const base=new Int16Array(data,12,3*n),tris=new Uint16Array(data,12+6*n,3*f);
    const shade=new Uint8Array(data,12+6*(n+f),n);
    const map=new Int32Array(n).fill(-1);
    const index=new Uint16Array(3*(2*(neck+head)-4));
    let end=0;
    for(let i=0;i<tris.length;i+=3){
      const a=tris[i],b=tris[i+1],c=tris[i+2];
      if(Math.max(base[3*a+1],base[3*b+1],base[3*c+1])>1518*16)continue;
      map[a]=map[b]=map[c]=0;
      index[end++]=a;index[end++]=b;index[end++]=c;
    }
    const rest=new Float32Array(3*(neck+head)),occlusion=new Uint8Array(neck+head),detail=new Uint8Array(neck+head);
    let used=0;
    for(let i=0;i<n;++i){
      if(map[i]<0)continue;
      map[i]=used;
      for(let k=0;k<3;++k)rest[3*used+k]=base[3*i+k]/16;
      occlusion[used++]=shade[i];
    }
    if(used!==neck||end+extra*3!==index.length)throw Error('Incorrect Studio seam');
    for(let i=0;i<end;++i)index[i]=map[index[i]];
    const coords=new Int16Array(patch,16,3*head);
    for(let i=0;i<coords.length;++i)rest[3*neck+i]=coords[i]/16;
    const faces=new Uint16Array(patch,16+6*head,3*extra);
    if(faces.some(i=>i>=neck+head))throw Error('Invalid Studio triangle');
    index.set(faces,end);
    occlusion.set(new Uint8Array(patch,16+6*(head+extra),head),neck);
    detail.set(new Uint8Array(patch,patch.byteLength-head,head),neck);
    return {rest,index,occlusion,detail,neck,sourceMap:map};
  }
};
if(typeof module!=='undefined')module.exports=AnatomyStudio;
