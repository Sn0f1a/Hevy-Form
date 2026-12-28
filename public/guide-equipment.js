// H/FORM guide accessories. Model units are centimetres. These are illustration
// dimensions, not equipment settings or estimates of the resistance applied.
window.hfGuideEquipment = function (T, root) {
  const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const X = V(1), Y = V(0,1), Z = V(0,0,1);
  const pi = Math.PI;
  const surface = (color,metalness=0,roughness=.53) =>
    new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
  const steel = surface(0xc5cfd4,.53,.35);
  const graphite = surface(0x303b43);
  const trim = surface(0xa6c8b3,.25);
  function add(parent,name,geometry,material) {
    const mesh = new T.Mesh(geometry,material);
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  }
  function group(name) {
    const g = new T.Group();
    g.name = name;
    root.add(g);
    return g;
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
    const profile=[[2.65,-1.7],[3.3,-1.95],[4,-1.95],[4.4,-1.25],[11.3,-1.25],
      [11.8,-1.9],[13.2,-1.9],[13.7,-1.4],[13.7,1.4],[13.2,1.9],[11.8,1.9],
      [11.3,1.25],[4.4,1.25],[4,1.95],[3.3,1.95],[2.65,1.7],[2.65,-1.7]];
    const disc=add(plate,'Weight plate',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),graphite);
    disc.rotation.z=pi/2;
    for(const side of [-1,1]){
      for(const [r,w,x,mat] of [[3,.35,1.86,steel],[12.2,.22,1.94,trim]]){
        const rim=add(plate,'Plate rim',new T.TorusGeometry(r,w,8,48),mat);
        rim.rotation.y=pi/2;
        rim.position.x=x*side;
      }
    }
    const links=new T.InstancedMesh(new T.TorusGeometry(.91,.34,7,14),steel,40);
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
    return {load,update(trunk){
      belt.position.copy(trunk.position);
      belt.quaternion.copy(trunk.quaternion);
      const ends=clips.map((clip,i)=>clip.position.clone().add(V(0,-1.6,.74))
        .applyQuaternion(belt.quaternion).add(belt.position));
      const center=ends[0].clone().lerp(ends[1],.5);
      // Gravity acts in world space even as the athlete leans into the dip.
      plate.position.copy(center).add(V(0,-34,0));
      const a=plate.position.clone().add(V(-4,1.37,0));
      const b=plate.position.clone().add(V(4,1.37,0));
      links.count=0;
      along(ends[0],a,15);
      along(a,b,4);
      along(b,ends[1],15);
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
    return {loop, update(bar,foot){
      const top=bar.position.clone().add(V(-9,0,0));
      const bottom=foot.position.clone().add(V(0,-8.31,10.6).applyQuaternion(foot.quaternion));
      guide.position.copy(top).add(V(0,-4,0));
      let section=0;
      function at(center,width,normal){
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const p=center.clone().addScaledVector(width,1.61*u).addScaledVector(normal,.24*v);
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
        const lower=bottom.clone().add(V(s*6.55,3,0));
        for(let i=0;i<12;i++){
          const t=(s===-1?i:11-i)/11;
          const twist=(1-(1-t)**4)*pi/2;
          const width=V(Math.cos(twist),0,-Math.sin(twist));
          const normal=V(Math.sin(twist)*s,0,Math.cos(twist)*s);
          at(upper.clone().lerp(lower,t),width,normal);
        }
        if(s===-1)for(let i=0;i<12;i++){
          const side=i<6?-1:1, a=pi/2*(i<6?i/5:(i-1)/5),normal=V(-Math.cos(a),-Math.sin(a),0);
          at(bottom.clone().add(V(side*3.55,3,0)).addScaledVector(normal,3),V(0,0,-1),normal);
        }
      }
      positions.needsUpdate=true;
      geo.computeVertexNormals();
    }};
  }
  let load,band;
  return function update(name,trunk,bar,foot){
    const weighted=/^Weighted |^Chest dip \(weighted\)/.test(name);
    const assisted=name==='Assisted pull-up';
    if(weighted)load??=makeBelt();
    if(assisted)band??=makeBand();
    if(load)load.load.visible=weighted;
    if(band)band.loop.visible=assisted;
    if(weighted)load.update(trunk);
    if(assisted)band.update(bar,foot);
  };
};
