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
    extensors:{shader:6,ids:[53,54],labels:['Extensor carpi radialis','Extensor carpi ulnaris'],deep:null,angle:1.34,pitch:.36,parent:12}
  };
  // HFA5 stores the paired vertex indices, displacement (1/256 mm)
  // and signed fields in the order below. Both surfaces share a patch.
  const columns=[2,3,4,5,6,7,8,9,10,11,12,13,50,51,52,53,54];
  const stride=10+columns.length;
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
    if(!face)return null;
    const {ids,deep:deepId}=groups[name];
    const sample=j=>field[face.a*3+j]*bary.x+field[face.b*3+j]*bary.y+field[face.c*3+j]*bary.z;
    if(deepId!==null&&deep&&sample(2)>.05)return deepId;
    let best=.05,id=null;
    for(let i=0;i<(deepId===null?ids.length:2);i++){
      const score=sample(i);
      if(score>best){best=score;id=ids[i]}
    }
    return id;
  }
  return {groups,columns,stride,load,pick};
})();
if(typeof module!=='undefined')module.exports=AnatomyArm;
