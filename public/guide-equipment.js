// Accessory coordinates are centimetres. The illustrations are not equipment
// settings. Only an exact, resolved Hevy load is allowed to label a weight.
window.hfGuideEquipment = function (T, root) {
  const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const X = V(1), Y = V(0,1), Z = V(0,0,1);
  const pi = Math.PI;
  const permanent=new Set();
  const surface=(color,metalness=0,roughness=.53,extra={})=>{
    const m=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...extra});
    permanent.add(m);
    return m;
  };
  const steel=surface(0xc5cfd4,.53,.35), iron=surface(0x687881,.46,.39);
  const graphite=surface(0x303b43), trim=surface(0xa6c8b3,.25), bright=surface(0xb5f47a);
  const rubber=surface(0x1e292f,0,.79), pad=surface(0x38434c,.06,.65);
  const boxGeo=new T.BoxGeometry(), rodGeo=new T.CylinderGeometry(1,1,1,24);
  const labelGeo=new T.PlaneGeometry(1,1);
  [boxGeo,rodGeo,labelGeo].forEach(g=>permanent.add(g));
  function add(parent,name,geometry,material,x=0,y=0,z=0){
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  function group(name,parent=root){
    const g=new T.Group();
    g.name=name;parent.add(g);
    return g;
  }
  function box(parent,name,m,x,y,z,w,h,d){
    const o=add(parent,name,boxGeo,m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  function rod(parent,name,m,x,y,z,r,h,axis=Y){
    const o=add(parent,name,rodGeo,m,x,y,z);
    o.quaternion.setFromUnitVectors(Y,axis);
    o.scale.set(r,h,r);
    return o;
  }
  function wire(o,a,b,r=.29){
    const dir=b.clone().sub(a);
    o.position.copy(a).lerp(b,.5);
    o.scale.set(r,dir.length(),r);
    o.quaternion.setFromUnitVectors(Y,dir.normalize());
  }
  // Release everything local to a load when a retained viewer changes guides.
  // Shared surfaces and unit primitives survive until the rig itself is freed.
  function release(g){
    const resources=new Set();
    g.traverse(o=>{
      if(!o.isMesh)return;
      if(o.isInstancedMesh)resources.add(o);
      if(!permanent.has(o.geometry))resources.add(o.geometry);
      if(permanent.has(o.material))return;
      if(o.material.map)resources.add(o.material.map);
      resources.add(o.material);
    });
    resources.forEach(o=>o.dispose());
    g.clear();
  }

  // Original HF app icon paths. Draw at native aspect, without the icon tile.
  function logo(c,x,y,width){
    c.save();c.translate(x,y);c.scale(width/359,width/359);c.translate(-179.5,-141);
    c.fillStyle="#F5FAF6";c.fill(new Path2D("M50 38C54 21 70 11 86 16C103 20 114 36 110 53L96 110Q94 119 102 119H140Q155 119 162 101C181 55 213 17 267 17H330C346 17 359 29 359 45C359 60 346 73 330 73H269C242 73 217 91 208 117L185 240C181 256 169 266 153 266C136 266 126 253 131 236L146 175Q148 170 141 170H103Q83 170 78 187L64 240C60 257 48 267 31 267C14 267 1 253 5 237Z"));
    c.fillStyle="#B5F47A";c.fill(new Path2D("M216 164L220 146Q226 115 253 115H306C320 115 331 126 331 140C331 153 320 164 306 164Z"));
    c.restore();
  }
  function print(draw,size=256){
    if(typeof document==='undefined'||typeof Path2D==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');
    if(!c)return null;
    draw(c,size);
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=2;
    return tex;
  }
  function knurl(){
    const map=print((c,size)=>{
      c.fillStyle='#98a6ac';c.fillRect(0,0,size,size);
      c.strokeStyle='#596771';c.lineWidth=2;
      for(let i=-size;i<2*size;i+=8){
        c.beginPath();c.moveTo(i,0);c.lineTo(i+size,size);c.moveTo(i,size);c.lineTo(i+size,0);c.stroke();
      }
    },128);
    if(map){map.wrapS=map.wrapT=T.RepeatWrapping;permanent.add(map)}
    return surface(map?0xffffff:0x9caab2,.45,.46,{map,bumpMap:map,bumpScale:.042});
  }
  let grip;
  function shortMass(value){
    const short=Number(value.toFixed(2));
    return (Math.abs(short-value)>1e-8?'≈':'')+short;
  }
  function tag(parent,x,y,z,size,weight,unit){
    const map=print((c,d)=>{
      c.fillStyle='#172127';c.fillRect(0,0,d,d);
      if(weight==null)logo(c,d/2,d/2,d*.77);
      else{
        c.textAlign='center';c.fillStyle='#eff4f5';c.font='bold 86px sans-serif';c.fillText(shortMass(weight),128,143,224);
        c.fillStyle='#b5f47a';c.font='bold 46px sans-serif';c.fillText(unit.toUpperCase(),128,204);
      }
    });
    const m=map?new T.MeshStandardMaterial({map,roughness:.7}):rubber;
    const o=add(parent,'HF badge',labelGeo,m,x,y,z);
    o.scale.setScalar(size);
    return o;
  }

  // Proportions and colour coding: IPF Technical Rules 2026 §2.3. The
  // thickness table is illustrative. The two faces have independent UVs
  // so text is right-reading from either end. Geometry includes a true bore,
  // chamfered hub, recessed face and raised outer lip.
  const kg=[25,20,15,10,5,2.5,1.25,.5,.25],lb=[55,45,35,25,10,5,2.5,1.25];
  const sizes=[22.5,22.5,20,16.3,11.5,9.5,8,6.6,5.5];
  const tones=[0xbb3e42,0x346ab6,0xe9b736,0x257d60,0xd7e2e7,0x536670,0x858d94,0x53785c,0x48576a];
  const fallback=[2.7,2.5,2.1,1.9,1.6,1.3,1,.8,.6];
  const rank=(value,unit)=>(unit==='lb'?lb:kg).indexOf(value);
  function stack(data,capacity){
    const {unit='kg',plates=[],kind,weight,bar}=data||{};
    if(!data?.exact||!['kg','lb'].includes(unit)||!Array.isArray(plates)||!Number.isFinite(weight))return null;
    const items=[],belt=kind==='belt';
    if(!belt&&(!Number.isFinite(bar)||bar<0))return null;
    let span=0,total=belt?0:bar;
    for(const value of plates){
      const i=rank(value,unit);
      if(i<0||items.length&&value>items.at(-1).value)return null;
      const width=window.hfLoads?.thickness?.(value,unit)??fallback[i];
      if(!(width>0))return null;
      total+=value*(belt?1:2);
      items.push({width,r:sizes[i],color:tones[i],value,unit,offset:span});
      span+=width;
    }
    return span<=capacity+1e-6&&Math.abs(total-weight)<1e-5?{items,span}:null;
  }
  function generic(r){
    return {items:[{offset:0,r,width:3.9,color:0x303b43}],span:3.9};
  }
  function label(color,r,value,unit,solid){
    const map=print((c,d)=>{
      c.translate(d/2,d/2);c.scale(d/2,d/2);
      c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(-1,-1,2,2);
      function circle(rad,ink,width){
        c.strokeStyle=ink;c.lineWidth=width;c.beginPath();c.arc(0,0,rad,0,2*pi);c.stroke();
      }
      const ink=[0xe9b736,0xd7e2e7].includes(color)?'#10191e':'#f1f6f7';
      const inner=solid?0:3.55/r;
      circle(.9,value==null?'#98c7ad':'#dfe9eb87',.018);
      if(!solid)circle(inner,'#bfcad2',.95/r);
      if(solid&&value==null){logo(c,0,0,1.02);return}
      const height=solid?.73:Math.min(.31,(.90-inner)*.58);
      c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<(solid?1:2);i++){
        const y=solid?-.1:-(.91+inner)/2;
        if(value==null)logo(c,0,y,.49);
        else{
          c.fillStyle=ink;c.font='bold '+height+'px sans-serif';
          c.fillText(shortMass(value)+(solid?'':' '+unit.toUpperCase()),0,y,solid?1.32:1.04);
          if(solid){
            c.font='bold .24px sans-serif';c.fillStyle='#b5f47a';c.fillText(unit.toUpperCase(),0,.47);
          }
        }
        c.rotate(pi);
      }
    });
    return new T.MeshStandardMaterial({color:map?0xffffff:color,metalness:solid?.11:.26,roughness:.47,map});
  }
  function plateParts({r,width,color,value,unit},solid){
    const h=width/2,inner=solid?0:3.3,hub=solid?r*.6:3.55;
    const face=[[inner,h*.78],[inner+.16,h*.96],[hub,h*.96],[hub+.22,h*.76],[r*.84,h*.76],
      [r*.88,h],[r*.96,h],[r,h*.74]];
    const path=[...face.slice().reverse().map(([a,b])=>[a,-b]),...face];
    // Close the outer wall, keeping each side's flat normal at the seam.
    path.push(path[0]);
    const geo=new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),solid?12:48);
    const {position:p,uv,normal}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const side=Math.sign(p.getY(i))||1;
      uv.setXY(i,.5+side*p.getZ(i)/(2*r),.5+p.getX(i)/(2*r));
      normal.setXYZ(i,-normal.getX(i),-normal.getY(i),-normal.getZ(i));
    }
    // LatheGeometry winds outward for a bottom-to-top outer wall.
    const idx=geo.index.array;
    for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
    let ring;
    if(!solid){
      // A separate turned metal sleeve lines the bore. Both machined faces
      // terminate inside the rim plane, even when two discs touch.
      const hubProfile=[[2.625,-h*.83],[2.75,-h*.96],[3.23,-h*.96],[3.3,-h*.78],
        [3.3,h*.78],[3.23,h*.96],[2.75,h*.96],[2.625,h*.83],[2.625,-h*.83]];
      ring=new T.LatheGeometry(hubProfile.map(p=>new T.Vector2(...p)),32);
    }
    return {geo,ring,m:label(color,r,value,unit,solid)};
  }
  // One geometry and texture per distinct plate denomination in this set.
  function disc(parent,item,x,cache,name='Weight plate',solid=false){
    const {value,unit,width,r}=item;
    if(!cache.has(value))cache.set(value,plateParts(item,solid));
    const {geo,m,ring}=cache.get(value);
    const o=add(parent,name,geo,m,x);
    o.rotation.z=pi/2;
    o.userData={weight:value,unit,width,r};
    if(ring)add(o,'Metal hub',ring,steel);
    return o;
  }
  // The belt follows the original waist section just above the iliac crest.
  // Both weighted variants share the same rest mesh and belt frame.
  function waistband(low, high, lift) {
    const geo = new T.BufferGeometry(), vertices=[], indices=[];
    const radii=[10.65,11.6,14.25,16.55,17.6,17.1,14.9,12.5,11.55];
    const count=64;
    for(let i=0;i<count;i++){
      const angle=i*2*pi/count;
      const k=Math.min(i,count-i)/4, j=Math.floor(k), t=k-j;
      const r=radii[j]+(radii[Math.min(8,j+1)]-radii[j])*t;
      for(const [h,depth] of [[low,0],[low,.8],[high,.8],[high,0]]){
        const radius=r + (6-h)*.16 + lift + depth;
        vertices.push(Math.sin(angle)*radius,h,Math.cos(angle)*radius);
      }
      for(let m=0;m<4;m++){
        const a=i*4+m,b=i*4+(m+1)%4,c=((i+1)%count)*4+m,d=((i+1)%count)*4+(m+1)%4;
        indices.push(a,b,c,b,d,c);
      }
    }
    geo.setIndex(indices);
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    return geo;
  }
  function makeBelt(){
    const load=group('Waist load');
    const belt=new T.Group();
    load.add(belt);
    add(belt,'Dip belt',waistband(3,10,.53),graphite);
    for(const y of [3.45,9.25])add(belt,'Binding',waistband(y,y+.32,.64),trim);
    const clips=[-1,1].map(s=>{
      const clip=add(belt,'Belt eye',new T.TorusGeometry(1.6,.39,8,24),steel);
      clip.position.set(6*s,5.6,11.4);
      clip.rotation.y=s*.44;
      clip.scale.y=1.42;
      return clip;
    });
    // The plate has a real central bore. The chain passes through the opening.
    const plate=new T.Group();
    load.add(plate);
    const links=new T.InstancedMesh(new T.TorusGeometry(.91,.34,7,14),steel,66);
    links.name='Load chain';
    links.frustumCulled=false;
    load.add(links);
    const matrix=new T.Matrix4(),rotation=new T.Quaternion(),twist=new T.Quaternion();
    const along=(a,b,count)=>{
      const dir=b.clone().sub(a);
      const step=dir.length()/count;
      dir.normalize();
      for(let i=0;i<count;i++){
        rotation.setFromUnitVectors(Y,dir);
        if(links.count%2)rotation.multiply(twist.setFromAxisAngle(Y,pi/2));
        matrix.compose(a.clone().lerp(b,(i+.5)/count),rotation,V(1,(step*.5+.58)/.91,1));
        links.setMatrixAt(links.count++,matrix);
      }
    };
    let stackKey;
    return {load,hide(){
      if(stackKey){release(plate);stackKey=undefined}
    },update(trunk,data){
      const key=data?JSON.stringify(data):'';
      if(key!==stackKey){
        stackKey=key;
        release(plate);
        const plan=stack(data,9.5)||generic(13.7);
        const parts=new Map();
        for(const item of plan.items)disc(plate,item,item.offset+(item.width-plan.span)/2,parts);
        plate.userData={span:plan.span,r:plan.items[0]?.r||0};
      }
      belt.position.copy(trunk.position);
      belt.quaternion.copy(trunk.quaternion);
      const ends=clips.map((clip,i)=>clip.position.clone().add(V(0,-1.6,.74))
        .applyQuaternion(belt.quaternion).add(belt.position));
      const center=ends[0].clone().lerp(ends[1],.5);
      // Gravity acts in world space even as the athlete leans into the dip.
      const big=plate.userData.r>13.7||plate.userData.span>4;
      plate.position.copy(center).add(V(0,big?-52:-34,0));
      const clearance=Math.max(4,plate.userData.span/2+1.48);
      const a=plate.position.clone().add(V(-clearance,1.37,0));
      const b=plate.position.clone().add(V(clearance,1.37,0));
      links.count=0;
      along(ends[0],a,big?23:15);
      along(a,b,Math.round(clearance));
      along(b,ends[1],big?23:15);
      links.instanceMatrix.needsUpdate=true;
    }};
  }

  // Closed flat loop with two tensioned runs. Cross sections turn from the
  // bar axis at the top to the long axis of the foot at the bottom.
  function makeBand(){
    const loop=group('Assistance loop');
    const rubber=surface(0xa8e866,0,.62);
    const geo=new T.BufferGeometry(), count=48, index=[];
    const positions=new T.BufferAttribute(new Float32Array(count*12),3);
    positions.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',positions);
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      for(let k=0;k<4;k++){
        const next=(k+1)%4;
        index.push(4*i+k,4*j+k,4*i+next,4*i+next,4*j+k,4*j+next);
      }
    }
    geo.setIndex(index);
    const band=add(loop,'Continuous band',geo,rubber);
    band.frustumCulled=false;
    const guide=add(loop,'Band cinch',new T.TorusGeometry(2.15,.62,8,24),rubber);
    guide.rotation.x=pi/2;
    guide.scale.y=.48;
    return {loop, update(bar,foot,other){
      const top=bar.position.clone().add(V(other?0:-9,0,0));
      const bottom=foot.position.clone().add(V(0,-8.31,10.6).applyQuaternion(foot.quaternion));
      if(other)bottom.lerp(other.position.clone().add(V(0,-8.31,10.6).applyQuaternion(other.quaternion)),.5);
      const half=other?Math.abs(foot.position.x-other.position.x)/2:0;
      guide.position.copy(top).add(V(0,-4,0));
      const halfWidth=1.61*Math.sqrt(145/Math.max(145,top.distanceTo(bottom)));
      let section=0;
      function at(center,width,normal){
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const p=center.clone().addScaledVector(width,halfWidth*u).addScaledVector(normal,.24*v);
          positions.setXYZ(section++,p.x,p.y,p.z);
        }
      }
      // Twelve sections over the bar, twelve below the forefoot.
      for(let i=0;i<12;i++){
        const a=pi*i/11,normal=V(0,Math.sin(a),Math.cos(a));
        at(top.clone().addScaledVector(normal,1.9),X,normal);
      }
      for(const s of [-1,1]){
        const upper=top.clone().add(V(0,-4,s*.51));
        const lower=bottom.clone().add(V(s*(6.55+half),3,0));
        for(let i=0;i<12;i++){
          const t=(s===-1?i:11-i)/11;
          const twist=(1-(1-t)**4)*pi/2;
          const width=V(Math.cos(twist),0,-Math.sin(twist));
          const normal=V(Math.sin(twist)*s,0,Math.cos(twist)*s);
          at(upper.clone().lerp(lower,t),width,normal);
        }
        if(s===-1)for(let i=0;i<12;i++){
          const side=i<6?-1:1, a=pi/2*(i<6?i/5:(i-1)/5),normal=V(-Math.cos(a),-Math.sin(a),0);
          at(bottom.clone().add(V(side*(3.55+half),3,0)).addScaledVector(normal,3),V(0,0,-1),normal);
        }
      }
      positions.needsUpdate=true;
      geo.computeVertexNormals();
    }};
  }
  function olympic(g,smith,press,bar,data){
    const moving=group('Olympic bar',g);
    const parts=new Map(),plan=stack(data,39)||generic(18);
    moving.userData={span:plan.span,unit:data?.unit,total:plan.items.length&&!plan.items[0].value?undefined:data?.weight};
    for(const s of [-1,1]){
      // Grip, indicator rings, sleeve shoulders, stop collar and end button.
      rod(moving,'81 cm mark',iron,s*40.5,0,0,1.455,.46,X);
      rod(moving,'Sleeve shoulder',steel,s*64.5,0,0,3.8,3,X);
      rod(moving,'50 mm sleeve',steel,s*88,0,0,2.5,44,X);
      for(const item of plan.items)disc(moving,item,s*(66+item.offset+item.width/2),parts);
      if(plan.items.length){
        rod(moving,'Lock collar',iron,s*(67.5+plan.span),0,0,3.6,3,X);
        box(moving,'Clamp',bright,s*(67.5+plan.span),3.7,0,2,1.1,2.6);
      }
      rod(moving,'Sleeve end',graphite,s*110,0,0,2.13,.14,X);
      if(smith){
        const x=s*59,z=bar.position.z,h=press?137:192;
        rod(g,'Smith guide rail',steel,x,h/2,z,1.68,h);
        box(g,'Smith base',iron,x,2.6,z,8,5.2,81);
        box(g,'Smith upright',graphite,x,h/2,z-12,7,h,7);
        rod(moving,'Linear bearing',iron,x,0,0,3.68,15);
        for(const y of [-7,7])rod(moving,'Bearing seal',rubber,x,y,0,3.85,1.4);
        for(const y of [8,h-4])box(g,'Rail brace',iron,x,y,z-6,7.8,6,20);
      }
    }
    return ()=>{
      bar.scale.set(1.45,126,1.45);
      moving.position.copy(bar.position);
    };
  }
  function freeWeights(g,dumbbells,data){
    const mass=(data?.weight??0)*(data?.unit==='lb'?.45359237:1);
    const width=data?Math.min(7,3+Math.sqrt(mass)*.65):5;
    const r=data?Math.min(6.2,3.8+Math.sqrt(mass)*.53):5.3;
    const parts=new Map();
    const heads=dumbbells.map(()=>{
      const set=group('Dumbbell',g);
      for(const s of [-1,1]){
        rod(set,'Dumbbell ferrule',steel,s*7.04,0,0,2.3,.52,X);
        disc(set,{r,width,color:0x34414b,value:data?.weight,unit:data?.unit},
          s*(7.3+width/2),parts,'Dumbbell head',true);
      }
      return set;
    });
    return ()=>dumbbells.forEach(([handle,a,b],i)=>{
      a.visible=b.visible=false;
      handle.material=grip;
      handle.scale.y=13.56;
      heads[i].position.copy(handle.position);
      // Resolve the roll with a world-up reference. An overhand and an
      // underhand grasp of the same handle should not invert its markings.
      const axis=Y.clone().applyQuaternion(handle.quaternion);
      const front=axis.clone().cross(Y).normalize();
      const up=front.clone().cross(axis);
      heads[i].quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(axis,up,front));
    });
  }
  function kettlebell(g,kb,data){
    const face=group('Kettlebell face',g);
    // Keep the handle in its authored grip frame and put a raised weight
    // stamp on the flat of the bell. Changing mass never moves the handle.
    kb.group.children[0].material=graphite;
    kb.group.children[1].material=grip;
    for(const s of [-1,1]){
      const arc=new T.CatmullRomCurve3([V(10.82*s),V(12.7*s,-.62),V(13.13*s,-3.3),V(7*s,-14.5)]);
      add(face,'Cast handle',new T.TubeGeometry(arc,14,1.6,12,false),iron);
      rod(face,'Cast boss',rubber,0,-21.82,s*9.65,5.7,1.9,Z);
      tag(face,0,-21.82,s*10.64,7.9,data?.weight,data?.unit).rotation.y=s<0?pi:0;
    }
    kb.group.children[1].scale.y=21.7;
    kb.group.children[2].visible=kb.group.children[3].visible=false;
    return ()=>face.position.copy(kb.group.position);
  }

  // A low pulley with a 1:1 illustrative route. The moving tangent segment
  // plus its changing wrap drives stack displacement, not the rep timer.
  function cableStation(g,cable,data){
    const rig=group('Low pulley station',g);
    const cord=surfaceForWire();
    const track=new T.TorusGeometry(4,.29,6,36);
    function pulley(x,y,z,axis){
      rod(rig,'Sheave',iron,x,y,z,3.72,1.6,axis);
      add(rig,'Pulley groove',track,cord,x,y,z).quaternion.setFromUnitVectors(Z,axis);
      for(const side of [-1,1]){
        const v=axis.clone().multiplyScalar(side*1.1);
        rod(rig,'Flange',graphite,x+v.x,y,z+v.z,4.38,.6,axis);
      }
      rod(rig,'Pulley axle',steel,x,y,z,1.25,4,axis);
    }
    pulley(0,8,65,X);pulley(0,8,81,X);
    pulley(4,142,85,Z);pulley(33,142,85,Z);
    rod(rig,'Low cable run',cord,0,4,73,.29,16,Z);
    rod(rig,'Return cable run',cord,0,75,85,.29,134);
    rod(rig,'Overhead cable run',cord,18.5,146,85,.29,29,X);
    const pull=rod(rig,'Handle cable',cord,0,0,0,.29,1);
    const lift=rod(rig,'Stack cable',cord,0,0,0,.29,1);
    for(const x of [-3,3])box(rig,'Pulley fork',iron,x,5,73,3,10,26);
    // The trainee is on the -Z side. Leave the entire swept volume
    // of the stack open between the two uprights.
    for(const x of [0,22.5,51.5]){
      box(rig,'Base skid',rubber,x,1.5,85,9,3,42);
      if(x)box(rig,'Column',graphite,x,76,88.7,5,146,5);
      else box(rig,'Return post',graphite,0,76,91,5,146,5);
    }
    box(rig,'Crosshead',iron,25.75,150.5,89.5,56.5,4,6.6);
    box(rig,'Base brace',iron,25.75,2,94,56.5,4,5);
    box(rig,'Rail bridge',iron,37,142,88.7,24,3,3.2);
    for(const x of [4,33]){
      box(rig,'Sheave hanger',graphite,x,145.5,89,3.6,6,3.6);
      rod(rig,'Axle hub',steel,x,142,87.9,1.25,1.8,Z);
    }
    const count=15, pitch=3.35, base=4.2;
    const amount=data?.weight,unit=data?.unit;
    // The source doesn't expose an individual machine's increments or pulley
    // ratio. Label the actual lift, never an invented mass per slab.
    const selected=data?Math.max(1,Math.min(count,Math.ceil(amount/(unit==='lb'?10:5)))):5;
    const stack=group('Moving stack',rig);
    stack.userData={weight:amount,unit,selected};
    const slab=(i)=>base+(i+.5)*pitch;
    const bottom=slab(count-selected);
    const top=base+count*pitch+1;
    // Guide bores sit aft of the sheaves. Model actual through-holes,
    // with room for the rods in every moving and stationary slab.
    const plate=new T.Shape();
    plate.moveTo(-9.45,-5.9);
    for(const [x,z] of [[9.45,-5.9],[10,-5.35],[10,5.35],[9.45,5.9],
      [-9.45,5.9],[-10,5.35],[-10,-5.35],[-9.45,-5.9]])plate.lineTo(x,z);
    for(const s of [-1,1]){
      const x=37+s*7.5;
      const bore=new T.Path();
      bore.absarc(s*7.5,-3.7,1.08,0,2*pi,true);
      plate.holes.push(bore);
      rod(rig,'Stack rail',steel,x,71.5,88.7,.78,135);
      rod(rig,'Rail socket',steel,x,139.75,88.7,1.36,1.5);
      rod(rig,'Rail collar',rubber,x,139.15,88.7,1.46,.36);
      rod(rig,'Bridge bolt',steel,x,143.85,88.7,.74,.7);
    }
    const slabGeo=new T.ExtrudeGeometry(plate,{depth:1,bevelEnabled:false,curveSegments:8});
    slabGeo.translate(0,0,-.5).rotateX(-pi/2);
    box(rig,'Rubber stop',rubber,37,2,85,22,4,14);
    function slabs(parent,first,length){
      if(!length)return;
      const mesh=new T.InstancedMesh(slabGeo,graphite,length);
      mesh.name='Stack slabs';
      const matrix=new T.Matrix4().makeScale(1,pitch-.24,1);
      for(let i=0;i<length;i++){
        matrix.setPosition(37,slab(first+i),85);
        mesh.setMatrixAt(i,matrix);
      }
      parent.add(mesh);
    }
    slabs(rig,0,count-selected);
    slabs(stack,count-selected,selected);
    rod(stack,'Selector pin',steel,37,bottom,77.9,.46,2.4,Z);
    rod(stack,'Selector grip',bright,37,bottom,75.65,1.04,2.1,Z);
    rod(stack,'Selector end',rubber,37,bottom,74.55,.65,.16,Z);
    add(stack,'Counterweight head',slabGeo,iron,37,top,85).scale.y=2;
    const size=Math.min(8.5,selected*pitch);
    tag(stack,37,top+1-size/2,91.14,size,amount,unit);
    tag(stack,47.02,top+1-size/2,85,size,amount,unit).rotation.y=pi/2;
    const handle=group('Curl connection',g);
    cable.group.children[0].material=grip;
    cable.group.children[1].material=steel;
    for(const s of [-1,1]){
      rod(handle,'Cable handle cap',iron,s*29,0,0,2,1.1,X);
      rod(handle,'Grip stop',trim,s*29.6,0,0,1.74,.22,X);
    }
    const latch=add(handle,'Swivel',new T.TorusGeometry(1.38,.35,8,18),steel,0,-4.73,0);
    latch.rotation.y=pi/2;
    const pulleyAxis=V(0,8,65),exit=V(37,142,85);
    return ()=>{
      handle.position.copy(cable.group.position);
      const start=handle.position.clone().add(V(0,-6,0));
      const d=start.clone().sub(pulleyAxis);
      const d2=Math.max(16.01,d.lengthSq()),len=Math.sqrt(d2-16);
      const tangent=pulleyAxis.clone().addScaledVector(d,16/d2).addScaledVector(V(0,d.z,-d.y),4*len/d2);
      wire(pull,start,tangent);
      // The reference is the unloaded path length at the lower stop (cm).
      const arc=4*Math.atan2(65-tangent.z,8-tangent.y);
      stack.position.y=Math.min(81,Math.max(0,len+arc-87));
      wire(lift,exit,V(37,top+1+stack.position.y,85));
    };
  }
  let cableJacket;
  function surfaceForWire(){return cableJacket??=surface(0xb9c6c7,.26,.38)}
  // The wall is the only pad that can fully occlude the athlete on orbit.
  // Keep this material separate so fading it never changes a seat or a plate.
  const wallSurface=surface(0x303b43,0,.68,{transparent:true,depthWrite:false,side:T.FrontSide});
  function seating(g,bench,supports,name){
    const {x,y,z}=bench.position,{x:w,y:h,z:d}=bench.scale;
    const top=y+h/2;
    if(/^Wall /.test(name)){
      bench.material=wallSurface;
      for(const s of [-1,1])box(g,'Wall frame',iron,x+s*w/2,y,z,1.7,h,d+1);
      return;
    }
    const frame=/^Bench press/.test(name);
    bench.material=pad;
    for(const s of [-1,1]){
      // Keep seam binding off the contact plane, even in a deep bench dip.
      box(g,'Edge piping',iron,x+s*(w/2+.03),top-1.6,z,.13,.24,d);
      box(g,'End piping',iron,x,top-1.6,z+s*(d/2+.03),w,.24,.13);
      if(frame){
        const at=z+s*(d/2-13);
        box(g,'Bench riser',iron,x,17,at,6,26,6);
        box(g,'Bench cross foot',graphite,x,2.4,at,41,4,6);
        for(const i of [-1,1])box(g,'Bench boot',rubber,x+i*19,2.5,at,5,5,7);
      }else{
        box(g,'Base binding',rubber,x,2,z+s*d/2,w,4,.34);
        const patch=tag(g,x+s*(w/2+.04),top*.48,z,Math.min(d*.45,top*.48));
        patch.rotation.y=s*pi/2;
      }
    }
    if(frame){
      box(g,'Bench spine',graphite,x,31.8,z,8,3.4,d-14);
      box(g,'Seat backing',rubber,x,33.15,z,w-.3,.78,d-.3);
      return ()=>supports.forEach(o=>o.visible=false);
    }
    box(g,'Cushion seam',rubber,x,top-5.8,z,w+.15,.48,d+.15);
  }

  function fixture(g,bar,{handles,supports,rings,straps},name){
    if(rings[0].visible){
      const tape=rings.map(r=>{
        r.material=surfaceForRings();
        const strap=box(g,'Ring webbing',rubber,0,0,0,.42,1,2.8);
        const clip=box(g,'Adjustment buckle',steel,0,0,0,.95,4,3.24);
        return {strap,clip};
      });
      return ()=>straps.forEach((source,i)=>{
        source.visible=false;
        const {strap,clip}=tape[i];
        strap.position.copy(source.position);
        strap.quaternion.copy(source.quaternion);
        strap.scale.y=source.scale.y;
        clip.quaternion.copy(source.quaternion);
        clip.position.set(0,12-source.scale.y/2,0).applyQuaternion(source.quaternion).add(source.position);
      });
    }
    if(handles[0].visible){
      const y=handles[0].position.y,z=handles[0].position.z;
      const neutral=name==='Neutral grip pull-up';
      for(const h of handles){
        const x=h.position.x;
        h.material=grip;
        if(!neutral){
          const foot=z+25;
          box(g,'Parallel front leg',iron,x,y/2,foot,4,y,5);
          box(g,'Parallel foot',graphite,x,1.6,z,6,3.2,68);
          for(const d of [-25,25]){
            box(g,'Stability foot',rubber,x,1.5,z+d,19,3,7);
            rod(g,'Support collar',graphite,x,y-3.5,z+d,3.32,3.4);
            rod(g,'Grip stop',trim,x,y,z+d,2.13,.53,Z);
          }
        }
      }
      // Two independent brackets leave the central ascent lane completely
      // open. Bridging the grips here would obstruct the head and chest.
      if(neutral)for(const d of [-15,15])for(const h of handles){
        const x=h.position.x,s=Math.sign(x);
        rod(g,'Handle hanger',steel,x,y+5,z+d,1.65,10);
        rod(g,'Overhead beam',iron,x+s*17.5,y+10,z+d,1.8,35,X);
        box(g,'Overhead mount',graphite,x+s*35,y+18,z+d,4,17,4);
      }
    }else if(bar.visible){
      bar.material=grip;
      if(name==='Commando pull-up'){
        for(const s of [-1,1])box(g,'Ceiling mount',iron,0,242,62*s,4,24,4);
      }else if(name==='Assisted pistol squat'){
        rod(g,'Support base',iron,bar.position.x,1.4,bar.position.z,7.7,2.8);
      }else for(const support of supports){
        if(!support.visible)continue;
        const {x,z}=support.position,y=bar.position.y;
        support.material=iron;
        box(g,'Rack base',graphite,x,2.3,z,7,4.6,49);
        box(g,'Bar bracket',graphite,x,y-2,z,5.1,8,5.1);
        rod(g,'End ferrule',steel,Math.sign(x)*86.5,y,z,1.92,2.85,X);
      }
    }
  }
  let wood;
  function surfaceForRings(){return wood??=surface(0xd0ae82,0,.64)}
  function calfStep(g){
    box(g,'Heel drop step',graphite,0,7.5,20,56,15,24);
    box(g,'Traction surface',rubber,0,15.5,20,56,1,24);
    box(g,'Step edge marker',trim,0,14.6,7.96,56,.57,.07);
    for(const s of [-1,1])box(g,'Step skid',rubber,s*21,1.4,20,8,2.8,24.6);
  }
  function walkingLane(g){
    // Increasing v is -Z in the horizontal plane. Move the texture backward
    // by the planted foot's exact displacement. Two 68 cm steps = one loop.
    const texture=print((c,d)=>{
      c.fillStyle='#21312e';c.fillRect(0,0,d,d);
      // Small woven striations. No per-frame canvas redraw or texture upload.
      c.fillStyle='#263632';
      for(let i=0;i<d;i+=4)c.fillRect(0,i,d,1);
      for(const side of [-1,1]){
        c.fillStyle='#758b80';c.fillRect(d/2+side*(d/2-15),0,3,d);
        c.fillStyle='#a5d67b';
        for(let i=0;i<d;i+=d/4)c.fillRect(d/2+side*(d/2-33),i,7,d/9);
      }
      c.translate(d/2,d/2);c.scale(1,88/68);
      logo(c,0,0,d*.27);
    },512);
    if(texture){texture.wrapT=T.RepeatWrapping;texture.repeat.y=250/68}
    const m=texture?new T.MeshStandardMaterial({map:texture,roughness:.92}):graphite;
    const lane=add(g,'Walking lane',labelGeo,m,0,-.015,0);
    lane.scale.set(88,250,1);lane.rotation.x=-pi/2;
    box(g,'Track backing',rubber,0,-.45,0,88,.8,250);
    return ({travel=0})=>{
      const offset=-(travel%68)/68;
      if(texture)texture.offset.y=offset;
      lane.userData.travel=travel;
      lane.userData.offset=offset;
    };
  }

  const scene=group('Guide equipment');
  let load,band,lastKey,updates=[];
  function build(name,bar,props,data){
    release(scene);
    updates=[];
    if(!name||!props.bench)return;
    const {bench,supports,dumbbells,cable,kb,variant}=props;
    grip??=knurl();
    if(bench.visible)updates.push(seating(scene,bench,supports,name));
    if(/\((barbell|smith machine)\)$/.test(name)){
      const smith=name.includes('smith');
      updates.push(olympic(scene,smith,name.startsWith('Bench press'),bar,data?.kind===(smith?'smith':'barbell')?data:null));
    }else if(dumbbells[0][0].visible)updates.push(freeWeights(scene,dumbbells,data?.kind==='dumbbell'?data:null));
    else if(cable.group.visible)updates.push(cableStation(scene,cable,data?.kind==='cable'?data:null));
    else if(kb.group.visible)updates.push(kettlebell(scene,kb,data?.kind==='kettlebell'?data:null));
    else updates.push(fixture(scene,bar,props,name));
    if(name==='Walking lunge')updates.push(walkingLane(scene));
    if(name==='Standing calf raise'&&(variant==='step'||variant==='lower'))calfStep(scene);
    updates=updates.filter(Boolean);
  }
  function update(name,trunk,bar,foot,props={}){
    const weighted=/^Weighted |^Chest dip \(weighted\)/.test(name);
    const assisted=name==='Assisted pull-up';
    const raw=props.load??root.userData.load;
    const data=raw?.exact&&['kg','lb'].includes(raw.unit)&&Number.isFinite(raw.weight)&&raw.weight>0?raw:null;
    const key=name+'|'+(props.variant||'')+'|'+(data?JSON.stringify(data):'');
    if(lastKey!==key){build(name,bar,props,data);lastKey=key}
    if(weighted)load??=makeBelt();
    if(assisted)band??=makeBand();
    if(load)load.load.visible=weighted;
    if(band)band.loop.visible=assisted;
    if(weighted)load.update(trunk,data?.kind==='belt'?data:null);
    else load?.hide();
    if(assisted)band.update(bar,foot,props.variant==='single'?null:props.sides?.[1].foot);
    props.plates?.forEach(o=>o.visible=false);
    if(props.cable?.group.visible){
      props.straps[0].visible=false;
      props.supports[0].visible=false;
    }
    for(const run of updates)run(props);
  }
  update.dispose=()=>{
    release(scene);
    if(load)release(load.load);
    if(band)release(band.loop);
    permanent.forEach(o=>o.dispose());
    permanent.clear();
    updates=[];
  };
  return update;
};
