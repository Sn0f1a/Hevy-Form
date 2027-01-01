import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import THREE from '../public/three43.js';
import {packArms} from '../tools/anatomy-next/pack-arms.mjs';
import studio from '../public/anatomy-lab/studio.js';
import arm from '../public/anatomy-lab/upper-arm.js';
import motion from '../public/anatomy-lab/motion.js';

const file=name=>readFileSync(new URL('../public/anatomy-lab/'+name,import.meta.url));
const body=file('body.bin');
const n=body.readUInt32LE(4);
const base={
  rest:Float32Array.from(new Int16Array(body.buffer,body.byteOffset+12,3*n),p=>p/16),
  index:new Uint16Array(body.buffer,body.byteOffset+12+6*n,body.readUInt32LE(8)*3)
};
const fitted=studio.join(Uint8Array.from(body).buffer,Uint8Array.from(file('studio.bin')).buffer);

const packed=Uint8Array.from(file('arms.bin')).buffer;
const legacy=arm.load(packed,base.rest),current=arm.load(packed,fitted.rest,true);

test('Arm patch is reproducible and both topologies share the same physical contours',()=>{
  assert.deepEqual(packArms(),file('arms.bin'));
  assert.throws(()=>arm.load(packed.slice(0,-1),base.rest));
  let changed=0,peak=0;
  for(let i=0;i<base.rest.length;i+=3){
    const target=fitted.sourceMap[i/3]*3;
    const displaced=Math.hypot(...[0,1,2].map(j=>legacy.rest[i+j]-base.rest[i+j]));
    if(!displaced)continue;
    assert.ok(target>=0&&Math.abs(base.rest[i])>(base.rest[i+1]<=1150?240:145)&&base.rest[i+1]>953&&base.rest[i+1]<1500);
    for(let j=0;j<3;j++)assert.equal(legacy.rest[i+j],current.rest[target+j]);
    peak=Math.max(peak,displaced);
    changed++;
  }
  assert.ok(changed>3500&&peak>6&&peak<8.3);
  assert.deepEqual(current.rest.subarray(fitted.neck*3),fitted.rest.subarray(fitted.neck*3));
});

test('Arm controls use the project catalogue, including the two deep projections',()=>{
  const {muscles,groups}=JSON.parse(readFileSync(new URL('../tools/anatomy-next/muscles.json',import.meta.url)));
  for(const [key,name] of [['biceps','Biceps'],['delts','Shoulders'],['triceps','Triceps'],['forearms','Forearms']]){
    // This view maps the deltoid and the three forearm overview regions.
    // The rotator cuff and individual wrist muscles have separate IDs.
    const entries=muscles.filter(m=>{
      if(groups[m.group]!==name)return false;
      if(key==='delts')return m.latin.endsWith(' deltoid');
      if(key==='forearms')return ['Forearm flexors','Forearm extensors','Brachioradialis'].includes(m.label);
      return true;
    });
    assert.deepEqual(arm.groups[key].ids,entries.map(m=>m.id));
    assert.equal(arm.groups[key].deep,entries.find(m=>m.deep)?.id??null);
  }
  assert.throws(()=>legacy.weights('unknown'),RangeError);
});

function regions(shape,threshold=.05){
  const {rest,index}=shape;
  const adj=Array.from({length:rest.length/3},()=>[]);
  for(let i=0;i<index.length;i+=3){
    for(let k=0;k<3;k++){
      const a=index[i+k],b=index[i+(k+1)%3];
      adj[a].push(b);
      adj[b].push(a);
    }
  }
  const visible=new Set(),result={};
  for(const [key,{ids,deep}] of Object.entries(arm.groups)){
    const field=(shape===fitted?current:legacy).weights(key);
    for(const [j,id] of ids.entries()){
      const active=new Set(),coords=[];
      for(let i=0;i<rest.length;i+=3){
        if(field[i+j]<=threshold)continue;
        const x=rest[i],y=rest[i+1];
        if(key==='forearms')assert.ok(y>953&&y<1230&&Math.abs(x)>240&&Math.abs(x)<408);
        else assert.ok(y>1140&&y<1500&&Math.abs(x)>125&&Math.abs(x)<350);
        if(id!==deep&&threshold>=0){
          assert.ok(!visible.has(i),'Multiple superficial regions at vertex '+i/3);
          visible.add(i);
        }
        active.add(i/3);
        coords.push([x,y,rest[i+2]]);
      }
      const sides=[];
      while(active.size){
        const component=[active.values().next().value];
        active.delete(component[0]);
        for(const v of component)for(const peer of adj[v])if(active.delete(peer))component.push(peer);
        const side=Math.sign(rest[3*component[0]]);
        assert.ok(component.length>100&&component.every(v=>Math.sign(rest[3*v])===side));
        sides.push(side);
      }
      assert.deepEqual(sides.sort(),[-1,1],'Expected one connected patch per arm for ID '+id);
      result[id]=coords.sort();
    }
  }
  return result;
}

test('Both triangulations preserve twelve bilateral regions without stray patches or overlapping surface vertices',()=>{
  assert.deepEqual(regions(fitted),regions(base));
  // Include even the faintest visible transition at the edge of the tint.
  assert.deepEqual(regions(fitted,-.02),regions(base,-.02));
});

test('The deep layer takes priority only when enabled over a superficial head',()=>{
  const face={a:0,b:1,c:2},field=[1,-1,.7, -1,1,.7, -1,-1,-1];
  const a={x:.8,y:.1,z:.1},b={x:.1,y:.8,z:.1};
  assert.equal(arm.pick('triceps',field,face,a,false),8);
  assert.equal(arm.pick('triceps',field,face,b,false),9);
  assert.equal(arm.pick('triceps',field,face,b,true),10);
  assert.equal(arm.pick('biceps',field,face,a,true),7);
  assert.equal(arm.pick('biceps',field,face,{x:.1,y:.1,z:.8},true),null);
  assert.equal(arm.pick('delts',field,face,{x:.5,y:.5,z:0},false),4);
});

test('In full flexion the forearm occludes both the biceps and the triceps behind it',()=>{
  const {rest}=current,{index}=fitted;
  const geometry=new THREE.BufferGeometry(),position=new THREE.BufferAttribute(rest.slice(),3);
  geometry.setIndex(new THREE.BufferAttribute(index,1));
  geometry.setAttribute('position',position);
  motion.build(rest,current.reference).apply(position.array,motion.sample('bend',.5));
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  const ray=new THREE.Raycaster(new THREE.Vector3(289,1250,500),new THREE.Vector3(0,0,-1));
  const hits=ray.intersectObject(mesh);
  for(const [group,expected] of [['biceps',5],['triceps',9]]){
    const field=current.weights(group);
    const ids=hits.map(({face,point})=>{
      const tri=new THREE.Triangle().setFromAttributeAndIndices(position,face.a,face.b,face.c);
      return arm.pick(group,field,face,tri.getBarycoord(point,new THREE.Vector3()),false);
    });
    assert.equal(ids[0],null);
    assert.ok(ids.slice(1).includes(expected));
  }
});

test('Each superficial region covers physical relief and no toggle moves the skin',()=>{
  const {rest}=current,bind=rest.slice(),buffer=new Float32Array(rest.length);
  const displaced=i=>Math.hypot(rest[i]-fitted.rest[i],rest[i+1]-fitted.rest[i+1],rest[i+2]-fitted.rest[i+2]);
  for(const [name,{ids,deep}] of Object.entries(arm.groups)){
    current.weights(name,buffer);
    assert.deepEqual(buffer,current.weights(name));
    for(const [j,id] of ids.entries()){
      if(id===deep)continue;
      for(const side of [-1,1]){
        let peak=0,core=0,n=0;
        for(let i=0;i<rest.length;i+=3){
          if(rest[i]*side>0&&buffer[i+j]>.6){
            peak=Math.max(peak,displaced(i));
            core+=displaced(i);
            n++;
          }
        }
        assert.ok(peak>4&&core/n>3,'Insufficient physical relief under ID '+id);
      }
    }
  }
  assert.deepEqual(rest,bind);
});

test('Distal brachioradialis follows the thumb while its upper attachment stays on the humerus',()=>{
  for(const {rest,reference,weights} of [legacy,current]){
    const field=weights('forearms'),solver=motion.build(rest,reference),posed=rest.slice();
    for(const side of [-1,1]){
      const [flex,extend,distal,proximal,thumb]=[[],[],[],[],[]];
      for(let i=0;i<rest.length;i+=3){
        if(side*reference[i]<235)continue;
        if(reference[i+1]<910&&reference[i+2]>113)thumb.push(i);
        if(reference[i+1]>1170&&field[i+2]>.4)proximal.push(i);
        if(reference[i+1]<=1000||reference[i+1]>=1045)continue;
        for(const [j,ids] of [flex,extend,distal].entries())if(field[i+j]>.4)ids.push(i);
      }
      for(const section of [flex,extend,distal,proximal,thumb])assert.ok(section.length>8);
      const mean=(ids,k)=>ids.reduce((sum,i)=>sum+posed[i+k],0)/ids.length;
      const poses=[-75,-45,0,45,75].map(angle=>{
        solver.apply(posed,motion.pose('roll',angle));
        return {radial:side*mean(distal,0),thumb:side*mean(thumb,0),
          attachment:proximal.flatMap(i=>[posed[i],posed[i+1],posed[i+2]]),
          vertical:mean(flex,1)-mean(extend,1)};
      });
      // With the elbow flexed the palm and its flexors turn from up to down.
      assert.ok(poses[0].vertical>45&&poses.at(-1).vertical< -35);
      assert.ok(poses[0].radial-poses.at(-1).radial>65);
      assert.ok(poses[0].thumb-poses.at(-1).thumb>100);
      for(const pose of poses)assert.deepEqual(pose.attachment,poses[0].attachment);
    }
  }
});

test('Rotating the arm retains the raised surface of all three forearm regions',()=>{
  const {rest,reference,weights}=current;
  const field=weights('forearms'),solver=motion.build(rest,reference),plain=motion.build(reference);
  const a=rest.slice(),b=reference.slice();
  for(const angle of [-75,-45,0,45,75]){
    const pose=motion.pose('roll',angle);
    solver.apply(a,pose);
    plain.apply(b,pose);
    for(const side of [-1,1])for(let j=0;j<3;j++){
      let total=0,count=0;
      for(let i=0;i<rest.length;i+=3){
        if(side*rest[i]<0||field[i+j]<=.6)continue;
        total+=Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2]);
        count++;
      }
      assert.ok(total/count>3,'flattened region '+(11+j)+' at '+angle+' degrees');
    }
  }
});

test('The new arm contours leave both hands and their motion unchanged',()=>{
  const {rest,reference}=current;
  const sculpted=motion.build(rest,reference),baseRig=motion.build(reference);
  const a=rest.slice(),b=reference.slice();
  const hand=[];
  for(let i=0;i<rest.length;i+=3){
    if(Math.abs(reference[i])>300&&reference[i+1]<=953)hand.push(i);
  }
  assert.ok(hand.length>1000);
  for(const name of ['bend','roll']){
    for(const phase of [0,.125,.25,.375,.5,.75,1]){
      const pose=motion.sample(name,phase);
      sculpted.apply(a,pose);
      baseRig.apply(b,pose);
      for(const i of hand)for(let k=i;k<i+3;k++)assert.equal(a[k],b[k]);
    }
  }
});
