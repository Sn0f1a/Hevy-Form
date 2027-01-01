'use strict';
// Bilateral study of the arm in the resting HFA2 frame (millimetres).
// A negative value is outside a region, zero is the contour. These are
// projections on the model, not scores for activity or recovery.
const AnatomyArm=(()=>{
  const groups={
    biceps:{shader:1,ids:[5,6,7],labels:['Long head','Short head','Brachialis'],deep:7,angle:.28},
    triceps:{shader:2,ids:[8,9,10],labels:['Long head','Lateral head','Medial head'],deep:10,angle:Math.PI-.44},
    delts:{shader:3,ids:[2,3,4],labels:['Front','Side','Rear'],deep:null,angle:Math.PI/2},
    forearms:{shader:4,ids:[11,12,13],labels:['Flexors','Extensors','Brachioradialis'],deep:null,angle:1.32},
    flexors:{shader:5,ids:[50,51,52],labels:['Pronator teres','Flexor carpi radialis','Flexor carpi ulnaris'],deep:null,angle:-.85,pitch:.84,parent:11},
    extensors:{shader:6,ids:[53,54],labels:['Extensor carpi radialis','Extensor carpi ulnaris'],deep:null,angle:1.34,pitch:.36,parent:12},
    chest:{shader:7,ids:[0,1,49],labels:['Upper chest','Mid / lower','Pec minor'],deep:49,angle:0,procedural:true}
  };
  // HFA5 stores the paired vertex indices, displacement (1/256 mm)
  // and signed fields in the order below. Both surfaces share a patch.
  const columns=[2,3,4,5,6,7,8,9,10,11,12,13,50,51,52,53,54];
  const stride=10+columns.length;
  // The pectoral fan already exists in sculpt.py. Follow its contours in
  // the bind frame. Work in-place over the deltoid field so the two muscles
  // cannot share a pickable surface at the anterior shoulder.
  function chest(rest,target){
    for(let i=0;i<rest.length;i+=3){
      const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2];
      const shoulder=Math.max(target[i],target[i+1],target[i+2]);
      target[i]=target[i+1]=target[i+2]=-1;
      if(x>210||y<1275||y>1460||z<44)continue;
      const split=1408-.035*x-.0014*x*x;
      const top=1442-.00185*(x-68)**2-.46*Math.max(0,x-121);
      const bottom=1295+.0027*(x-66)**2+.43*Math.max(0,x-129)+.32*Math.max(0,39-x);
      const midline=6+.00165*(y-1363)**2+.012*Math.max(0,y-1400)**2;
      const boundary=Math.min((x-midline)/21,(y-bottom)/28,(top-y)/19,
        (191-x)/20,(z-61)/20,-shoulder-.10);
      const seam=(y-split)/18;
      target[i]=Math.max(-1,Math.min(boundary,seam-.045));
      target[i+1]=Math.max(-1,Math.min(boundary,-seam-.045));
      // Pec minor lies beneath the fan, from ribs 3–5 to the coracoid.
      const t=(y-1304)/118;
      const path=85+63*t;
      const width=12+39*(1-Math.max(0,t));
      const minor=1-((x-path)/width)**2-((t-.48)/.54)**2;
      target[i+2]=Math.max(-1,Math.min(minor,boundary));
    }
    return target;
  }

  function load(bytes,source,studio=false){
    const data=new DataView(bytes);
    if(data.getUint32(0,false)!==0x48464135||8+stride*data.getUint32(4,true)!==bytes.byteLength)
      throw Error('Invalid arm patch');
    const rest=source.slice();
    const vertex=at=>3*data.getUint16(at+(studio?2:0),true);
    for(let at=8;at<bytes.byteLength;at+=stride){
      const k=vertex(at);
      if(k>=rest.length||source[k+1]<940||source[k+1]>1510||
         Math.abs(source[k])<(source[k+1]<1130?240:125))
        throw Error('Incorrect arm vertex');
      for(let j=0;j<3;j++)rest[k+j]+=data.getInt16(at+4+2*j,true)/256;
    }
    function weights(name,target=new Float32Array(rest.length)){
      if(!Object.hasOwn(groups,name))throw RangeError('Unknown arm group');
      if(name==='chest')return chest(source,weights('delts',target));
      const {ids}=groups[name];
      const offsets=ids.map(id=>10+columns.indexOf(id));
      target.fill(-1);
      for(let at=8;at<bytes.byteLength;at+=stride){
        const k=vertex(at);
        for(let j=0;j<offsets.length;j++)target[k+j]=data.getInt8(at+offsets[j])/127;
      }
      return target;
    }
    return {rest,reference:source,weights};
  }

  // The caller supplies only the nearest visible triangle. Interpolate the
  // same vertex field as the shader, respecting the optional deep overlay.
  function pick(name,field,face,bary,deep){
    const {ids,deep:layer}=groups[name];
    return pickRegion(ids,layer===null?[]:[layer],field,face,bary,new Set(deep?[layer]:[]));
  }
  function pickRegion(ids,layers,field,face,bary,selected){
    if(!face)return null;
    let best=.05,id=null;
    for(const [i,key] of ids.entries()){
      const score=field[face.a*3+i]*bary.x+field[face.b*3+i]*bary.y+field[face.c*3+i]*bary.z;
      if(layers.includes(key)){
        if(selected.has(key)&&score>.05)return key;
      }else if(score>best){best=score;id=key}
    }
    return id;
  }
  return {groups,columns,stride,load,pick,pickRegion};
})();
if(typeof module!=='undefined')module.exports=AnatomyArm;
