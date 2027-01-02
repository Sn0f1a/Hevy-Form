'use strict';
const studies={...AnatomyArm.groups,...AnatomyAtlas.groups};
const staticStudy=name=>name==='chest'||Object.hasOwn(AnatomyAtlas.groups,name);
const deepIds=name=>studies[name].deepIds??(studies[name].deep==null?[]:[studies[name].deep]);
const frame=document.querySelector('#frame'), notice=document.querySelector('#notice');

const exercisePlayer=document.getElementById('exercise-player');
async function loadSurface(){
  const [data,variants,patch,arms]=await Promise.all(['body.bin','faces.bin','studio.bin','arms.bin'].map(async path=>{
    if(exercisePlayer&&path==='faces.bin')return null;
    const response=await fetch(path);
    if(!response.ok)throw Error('Missing model');
    return response.arrayBuffer();
  }));
  let basePress,studioPress;
  async function preparePress(){
    const response=await fetch('press.bin');
    if(!response.ok)throw Error('Missing press patch');
    const press=await response.arrayBuffer();
    basePress=AnatomyMotion.pressPatch(press,false);
    studioPress=AnatomyMotion.pressPatch(press,true);
  }
  const header=new DataView(data);
  const vertices=header.getUint32(4,true), faces=header.getUint32(8,true);
  if(header.getUint32(0)!==0x48464132 || data.byteLength!==12+7*vertices+6*faces)throw Error('Invalid model');
  function faceVariants(){
    const baseArm=AnatomyArm.load(arms,Float32Array.from(new Int16Array(data,12,3*vertices),v=>v/16));
    const xyz=baseArm.rest;
    const mesh=new THREE.BufferGeometry();
    // Shader landmarks stay in bind space. Never write a pose into the
    // source coordinates used for the next frame, head swap or reset.
    const posed=xyz.slice();
    mesh.setAttribute('rest',new THREE.BufferAttribute(xyz,3));
    mesh.setAttribute('position',new THREE.BufferAttribute(posed,3).setUsage(THREE.DynamicDrawUsage));
    mesh.setAttribute('detailMask',new THREE.BufferAttribute(new Uint8Array(vertices),1,true));
    let rig;
    const restingNormals=new Float32Array(xyz.length);
    mesh.setIndex(new THREE.BufferAttribute(new Uint16Array(data,12+6*vertices,3*faces),1));
    mesh.setAttribute('occlusion',new THREE.BufferAttribute(new Uint8Array(data,12+6*(vertices+faces),vertices),1,true));
    const keys=new DataView(variants),count=keys.getUint32(8,true);
    if(keys.getUint32(0)!==0x48464633 || keys.getUint32(4,true)!==vertices || variants.byteLength!==12+24*count)throw Error('Invalid shape keys');
    const source=new Int16Array(data,12,3*vertices);
    const baseShade=mesh.attributes.occlusion.array.slice();
    // Filter sub-millimetre quantisation noise on the densely sampled facial
    // surface only. Do not blur across UV space or change the vertex positions.
    const neighbors=new Map(),legacy=new Set();
    for(let i=12;i<variants.byteLength;i+=24){
      const id=keys.getUint16(i,true);
      const [x,y,z]=xyz.subarray(3*id,3*id+3);
      if(id>=vertices||y<=1525||(y<=1568&&(Math.abs(x)>=65||z<=2)))throw Error('Invalid jaw region');
      neighbors.set(id,[]);
      if(keys.getUint8(i+23))legacy.add(id);
    }
    const triangles=mesh.index.array;
    for(let i=0;i<triangles.length;i+=3){
      for(let k=0;k<3;k++){
        neighbors.get(triangles[i+k])?.push(triangles[i+(k+1)%3]);
      }
    }
    function softenNormals(passes,style){
      const normals=mesh.attributes.normal.array, previous=new Float32Array(normals.length);
      for(let pass=0;pass<passes;pass++){
        previous.set(normals);
        for(const [id,ring] of neighbors){
          if(style!==0&&!legacy.has(id))continue;
          const off=3*id;
          let x=0,y=0,z=0;
          for(const v of ring){
            x+=previous[3*v];y+=previous[3*v+1];z+=previous[3*v+2];
          }
          const weight=.78*ring.length;
          x+=weight*previous[off];y+=weight*previous[off+1];z+=weight*previous[off+2];
          const length=Math.hypot(x,y,z)||1;
          normals[off]=x/length;normals[off+1]=y/length;normals[off+2]=z/length;
        }
      }
    }
    function applyFace(style){
      // Set absolute positions from the packed keys. Never accumulate deltas.
      for(let i=12;i<variants.byteLength;i+=24){
        const id=keys.getUint16(i,true), k=3*id, pos=i+2+style*6;
        xyz[k]=style===3?source[k]/16:keys.getInt16(pos,true)/16;
        xyz[k+1]=style===3?source[k+1]/16:keys.getInt16(pos+2,true)/16;
        xyz[k+2]=style===3?source[k+2]/16:keys.getInt16(pos+4,true)/16;
        mesh.attributes.occlusion.array[id]=(style===3||(style!==0&&!legacy.has(id)))?baseShade[id]:keys.getUint8(i+20+style);
      }
      rig=null;
      posed.set(xyz);
      mesh.attributes.rest.needsUpdate=mesh.attributes.occlusion.needsUpdate=true;
      mesh.attributes.position.needsUpdate=true;
      mesh.computeVertexNormals();
      if(style!==3)softenNormals([2,1,4][style],style);
      restingNormals.set(mesh.attributes.normal.array);
      mesh.computeBoundingSphere();
    }
    function deform(pose){
      if(pose){
        rig??=AnatomyMotion.build(xyz,baseArm.reference,mesh.index.array,(p,a)=>basePress(p,a));
        rig.apply(posed,pose);
      }else posed.set(xyz);
      mesh.attributes.position.needsUpdate=true;
      const normal=mesh.attributes.normal;
      if(!pose){normal.array.set(restingNormals);normal.needsUpdate=true;return}
      mesh.computeVertexNormals();
      // Rotate the already filtered normals on the rigid cranium. Keep the
      // freshly calculated geometry normals where the neck actually deforms.
      const nod=pose.nod*Math.PI/180,turn=pose.turn*Math.PI/180;
      const c=Math.cos(turn),s=Math.sin(turn),cf=Math.cos(nod),sf=Math.sin(nod);
      for(const id of neighbors.keys()){
        const k=id*3;
        if(xyz[k+1]<1568)continue;
        const x=restingNormals[k],y=restingNormals[k+1],z=restingNormals[k+2];
        const depth=z*c-x*s;
        normal.array[k]=x*c+z*s;
        normal.array[k+1]=cf*y-sf*depth;
        normal.array[k+2]=sf*y+cf*depth;
      }
    }
    return {baseArm,mesh,applyFace,deform};
  }
  const variantsRig=variants?faceVariants():null;
  const studio=AnatomyStudio.join(data,patch);
  const studioArm=AnatomyArm.load(arms,studio.rest,true);
  const study=new THREE.BufferGeometry(),live=studioArm.rest.slice();
  study.setIndex(new THREE.BufferAttribute(studio.index,1));
  study.setAttribute('rest',new THREE.BufferAttribute(studioArm.rest,3));
  study.setAttribute('position',new THREE.BufferAttribute(live,3).setUsage(THREE.DynamicDrawUsage));
  study.setAttribute('occlusion',new THREE.BufferAttribute(studio.occlusion,1,true));
  study.setAttribute('detailMask',new THREE.BufferAttribute(studio.detail,1,true));
  // Reuse a single field per topology. The unposed arm is identical
  // across all face variants on that topology.
  function bindArm(geo,group){
    if(geo.userData.armGroup===group)return;
    const arm=geo===study?studioArm:variantsRig.baseArm;
    let field=geo.attributes.armField;
    if(!field){
      field=new THREE.BufferAttribute(new Float32Array(arm.rest.length),3);
      geo.setAttribute('armField',field);
    }
    if(group==='map'){
      const map=AnatomyAtlas.overview(arm,geo.index.array,AnatomyArm.groups);
      field.array.set(map.field);
      geo.userData.overview=map;
    }else if(Object.hasOwn(AnatomyAtlas.groups,group)){
      AnatomyAtlas.weights(arm,group,geo.index.array,field.array);
    }else arm.weights(group,field.array);
    field.needsUpdate=true;
    geo.userData.armGroup=group;
  }
  bindArm(study,'biceps');
  let active=false,solver;
  function poseStudio(pose){
    if(pose){
      solver??=AnatomyMotion.build(studioArm.rest,studioArm.reference,study.index.array,(p,a)=>studioPress(p,a));
      solver.apply(live,pose);
    }else live.set(studioArm.rest);
    study.attributes.position.needsUpdate=true;
    study.computeVertexNormals();
  }
  return {
    mesh:study,bindArm,preparePress,
    applyFace(style){
      active=style===4;
      if(active)poseStudio(null);
      else variantsRig.applyFace(style);
      return active?study:variantsRig.mesh;
    },
    deform(pose){if(active)poseStudio(pose);else variantsRig.deform(pose)}
  };
}

function graphite(){
  return new THREE.ShaderMaterial({
    extensions:{derivatives:true},
    uniforms:{deepSlot:{value:new THREE.Vector3()},faceStyle:{value:0},armGroup:{value:0},highlight:{value:new THREE.Vector3()},hoverTarget:{value:new THREE.Vector3()}},
    vertexShader:`
      attribute vec3 armField; attribute float detailMask; attribute float occlusion; attribute vec3 rest;
      varying vec3 vN, bind; varying float ambient, detail; varying vec3 muscle;
      void main(){
        vN=normalMatrix*normal;
        bind=rest;
        ambient=occlusion;detail=detailMask;muscle=armField;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform int faceStyle; uniform int armGroup; uniform vec3 highlight,hoverTarget,deepSlot;
      varying vec3 vN, bind; varying float ambient, detail; varying vec3 muscle;
      void main(){
        vec3 n=normalize(vN);
        vec3 l=normalize(vec3(-.6,.89,.73));
        vec3 view=vec3(0,0,1);
        float diffuse=max(0.,dot(n,l));
        float fill=max(0.,dot(n,normalize(vec3(.86,.3,.28))));
        float rim=pow(1.-clamp(n.z,0.,1.),2.6);
        float shine=pow(max(0.,dot(n,normalize(l+view))),23.);
        vec3 graphite=vec3(.185,.21,.23)+vec3(.51,.514,.518)*diffuse+vec3(.21,.225,.24)*fill;
        graphite+=vec3(.09)*shine+vec3(.12,.15,.18)*rim;
        graphite+=vec3(.25,.32,.19)*pow(max(0.,dot(n,normalize(vec3(.8,.35,-.3)))),3.);
        // Optical transmission of the neutral base through the training fabric.
        float x=abs(bind.x),y=bind.y;
        float belt=1015.+.00064*x*x;
        float hem=806.+.001*x*x;
        float cloth=smoothstep(hem-1.,hem+1.,y)*(1.-smoothstep(belt-1.,belt+1.,y));
        cloth*=1.-smoothstep(220.,235.,x);
        float seam=1.-smoothstep(.6,1.9,abs(y-hem-6.));
        float band=smoothstep(belt-24.,belt-22.,y);
        vec3 knit=graphite*(.31-.09*band)+vec3(.04,.047,.05)+.065*seam;
        if(abs(y-belt+12.)<1.6 && x<22. && bind.z>0.)knit=vec3(.62,.85,.39);
        float shade=clamp(1.09-1.10*ambient,.35,1.);
        // Diffuse the baked contact shadow along the root of the pinna.
        // Fine folds and the canal retain their own geometric shading.
        if (x>60. && y>1614. && y<1718.){
          float earHeight=y-1664.;
          float edge=abs(bind.z-16.+.21*earHeight);
          float base=smoothstep(60.,74.,x)*(1.-smoothstep(15.,28.,edge));
          float root=smoothstep(13.,31.,abs(earHeight))*(1.-smoothstep(34.,52.,abs(earHeight)));
          shade=mix(shade,max(shade,.86),base*root*.72);
        }
        if(faceStyle==4 && y>1540.){
          // The lid edge is an actual closed ring. Its interpolated coverage
          // only blends the iris at the seam, regardless of camera angle.
          float face=smoothstep(1540.,1620.,y)*smoothstep(8.,95.,bind.z);
          graphite=mix(graphite,graphite*.86+vec3(.091,.10,.107),face);
          shade=mix(shade,clamp(1.05-.70*ambient,.55,1.),face);
          if(bind.z>85. && x<62. && y<1716.){
            float dx=x-31.9;
            float dy=y-1676.35;
            float r=length(vec2(dx,dy-.65));
            float theta=atan(dy-.8,dx+.0001);
            vec3 iris=mix(vec3(.09,.112,.13),vec3(.285,.34,.36),
              smoothstep(1.7,3.8,r)*(1.-smoothstep(4.5,5.75,r))*(.91+.09*sin(45.*theta+sin(7.*theta)+r)));
            iris=mix(vec3(.038,.046,.054),iris,smoothstep(1.86,2.4,r));
            vec3 globe=mix(iris,vec3(.55,.586,.615)*(1.-.0017*dx*dx)*(.82+.18*max(n.z,0.)),smoothstep(5.2,5.95,r));
            globe*=.51+.49*smoothstep(-4.8,-1.3,-dy+.095*dx-.013*dx*dx);
            vec2 glint=vec2(dx+1.65*sign(bind.x),dy-1.70);
            globe+=.83*exp(-dot(glint,glint)*1.6);
            float aa=clamp(.65*fwidth(detail),.08,.44);
            float eye=smoothstep(.5-aa,.5+aa,detail)*step(1650.,y);
            graphite*=1.-smoothstep(.0,.45,detail)*step(1650.,y)*(.25+.58*smoothstep(0.,2.8,dy));
            graphite=mix(graphite,globe,eye);
            shade=mix(shade,.98,eye);
            float t=clamp((x-10.)/46.,0.,1.);
            float arch=y-1689.2-4.1*sin(2.8*t)+5.*pow(t,4.);
            float width=4.0-2.55*t*t;
            float hair=.94+.04*sin(4.8*x-1.6*y+sin(x))+.02*sin(8.*x-2.*y);
            float brow=smoothstep(11.,17.,x)*(1.-smoothstep(48.,57.,x))*exp(-pow(abs(arch/width),2.));
            graphite=mix(graphite,vec3(.056,.076,.085),.84*hair*brow);
            if(y<1620.)graphite=mix(graphite,vec3(.21,.236,.26),smoothstep(.18,.95,detail));
            float seam=y-1605.2-.55*exp(-pow(abs((x-13.)/6.),2.));
            graphite*=1.-(1.-smoothstep(19.,27.,x))*(.15*exp(-seam*seam*.85)+.09*exp(-seam*seam*.019));
          }
        }
        if(faceStyle==0 && y>1568. && y<1735. && bind.z>46. && x<69.){
          // Diffuse bounce on the cheeks and around the orbits. Fade out
          // before the ear, throat and temples, even in a profile view.
          float face=smoothstep(46.,89.,bind.z)*(1.-smoothstep(54.,69.,x))
            *smoothstep(1568.,1599.,y)*(1.-smoothstep(1702.,1735.,y));
          shade=mix(shade,clamp(1.03-.58*ambient,.61,1.),face);
          graphite=mix(graphite,graphite*.90+vec3(.072,.078,.082),face);
          // Keep the eye on the lid surface in rest coordinates. The two
          // arcs match the lid margins in variants.py.
          float t=(x-32.5)/15.4;
          float arch=max(0.,1.-t*t);
          float h=y-1676.8-.106*(x-32.5);
          float upper=4.65*arch*(1.-.18*t),lower=-4.1*arch*(1.+.18*t);
          float edge=min(upper-h,h-lower);
          float feather=clamp(.65*fwidth(edge),.35,1.3);
          float ends=1.-smoothstep(.87,1.04,abs(t));
          float openEye=ends*smoothstep(-feather,feather,edge);
          vec2 irisPos=vec2(x-31.85,h-.70);
          float r=length(irisPos);
          float radial=atan(irisPos.y,irisPos.x+.0001);
          float strand=.5+.5*sin(37.*radial+sin(7.*radial)+r);
          vec3 iris=mix(vec3(.085,.108,.12),vec3(.32,.38,.395),
            smoothstep(2.,3.2,r)*(1.-smoothstep(4.5,5.75,r))*(.85+.15*strand));
          iris=mix(vec3(.045,.054,.062),iris,smoothstep(1.98,2.52,r));
          vec3 globe=mix(iris,vec3(.60,.633,.665)*(1.-.28*t*t),smoothstep(5.36,5.92,r));
          globe*=.67+.33*smoothstep(.15,3.8,upper-h);
          vec2 highlight=irisPos-vec2(-1.5*sign(bind.x),1.28);
          globe+=.69*exp(-dot(highlight,highlight)*1.5);
          graphite*=1.-ends*(.47*exp(-pow(abs((upper-h)/.98),2.))+.16*exp(-pow(abs((lower-h)/.74),2.)));
          graphite=mix(graphite,globe,openEye);
          shade=mix(shade,.98,openEye);
          float a=clamp((x-10.)/45.,0.,1.);
          float brow=y-(1686.65+4.25*sin(2.35*a)-6.*a*a*a*a);
          float width=3.86-2.55*a*a;
          float hair=.92+.05*sin(4.5*x-2.1*y+sin(.7*x))+.03*sin(5.*x-1.9*y);
          float taper=smoothstep(10.,17.,x)*(1.-smoothstep(47.,55.,x));
          graphite=mix(graphite,vec3(.085,.106,.125),.77*hair*taper*exp(-pow(abs(brow/width),2.)));
          // Paired alar recesses, closed lip seam and a rounded lower lip.
          float nostril=exp(-pow(abs((x-9.)/4.1),2.)-pow(abs((y-1637.3-.11*(x-9.))/1.85),2.));
          graphite*=1.-.44*nostril;
          float lip=y-1609.2-.67*exp(-pow(abs((x-6.)/5.),2.))+.45*exp(-pow(abs((x-16.)/7.),2.))-1.2*(x/26.)*(x/26.);
          float corner=1.-smoothstep(20.,27.,x);
          graphite*=1.-corner*(.36*exp(-lip*lip)+.16*exp(-.031*lip*lip));
        }
        if((faceStyle==1 || faceStyle==2) && y>1590. && y<1702. && bind.z>79. && x<56.){
          float orbital=exp(-pow(abs((y-1676.)/21.),2.));
          float mouth=exp(-pow(abs((y-1610.)/14.),2.));
          float v=y-3.6*orbital+3.1*mouth;
          float u=x*(1.-(.072*orbital+.069*mouth)*(1.-smoothstep(40.,58.,x)));
          float lid=v-1674.5-.077*(u-32.)+1.9*exp(-pow(abs((u-32.)/11.),2.));
          float fold=exp(-pow(abs(lid/1.26),2.))*smoothstep(14.,23.,u)*(1.-smoothstep(42.,50.,u));
          float lip=v-1.3*(u/26.)*(u/26.)-1610.-.65*exp(-pow(abs((u-6.)/5.),2.))+.5*exp(-pow(abs((u-19.)/6.),2.));
          shade=mix(shade,clamp(1.05-.82*ambient,.55,1.),smoothstep(80.,101.,bind.z)*smoothstep(1590.,1604.,y)*(1.-smoothstep(1688.,1702.,y)));
          graphite*=1.-(faceStyle==1?.23:.17)*fold-.20*(1.-smoothstep(12.,27.,u))*exp(-lip*lip);
        }
        if(faceStyle==3 && y>1560. && y<1730. && bind.z>79. && x<61.){
          // Reference coordinates are fixed in the undeformed face.
          float u=(x-32.)/15.;
          float arch=max(0.,1.-u*u);
          float h=y-1675.-.085*(x-32.);
          float upper=4.05*arch*(1.-.24*u),lower=-3.65*arch*(1.+.26*u);
          float canthus=1.-smoothstep(.88,1.025,abs(u));
          float edge=min(upper-h,h-lower);
          float opening=smoothstep(-.4,.4,edge)*canthus;
          vec2 pupilCoord=vec2(x-31.6,h-1.55);
          float radius=length(pupilCoord);
          // Muted grey-green iris with darker outer ring and occlusion
          // from the upper lid. Keep the two corneal highlights on one side.
          float radial=atan(pupilCoord.y,pupilCoord.x+.001);
          float spoke=sin(radial*42.+sin(13.*radial)*1.8+radius*.4);
          vec3 iris=mix(vec3(.16,.19,.205),vec3(.39,.45,.43),smoothstep(1.7,4.7,radius));
          iris+=.026*spoke;
          iris*=1.-.47*smoothstep(4.5,5.75,radius);
          iris=mix(vec3(.065,.074,.08),iris,smoothstep(2.35,2.85,radius));
          vec3 sclera=vec3(.61,.645,.656)*(.97-.34*u*u);
          vec3 globe=mix(iris,sclera,smoothstep(5.48,6.1,radius));
          globe*=.58+.42*smoothstep(0.,3.8,upper-h);
          vec2 glint=pupilCoord-vec2(-1.75*sign(bind.x),1.38);
          globe+=.44*exp(-dot(glint,glint)*1.35);
          float lash=exp(-pow(abs((upper-h)/.87),2.))*canthus;
          graphite*=1.-.42*lash;
          graphite*=1.-.14*exp(-pow(abs((lower-h)/.68),2.))*canthus;
          graphite=mix(graphite,globe,opening*.87);
          // Faded brow with an asymmetric arch and a narrow outer tail.
          float t=clamp((x-11.)/44.,0.,1.);
          float brow=y-(1689.+3.7*sin(t*3.48)-4.2*t*t);
          float width=4.2-2.8*t*t;
          float strand=.89+.11*sin(4.*x-2.3*brow+sin(7.*x));
          float archShade=exp(-pow(abs(brow/width),2.))*strand;
          graphite=mix(graphite,vec3(.11,.137,.15),.53*archShade*smoothstep(9.,17.,x)*(1.-smoothstep(49.,57.,x)));
          float lip=y-1610.-.88*exp(-pow(abs((x-7.)/5.),2.))+.82*exp(-pow(abs((x-18.)/6.),2.));
          graphite*=1.-.43*(1.-smoothstep(14.,27.,x))*(1.-smoothstep(.15,1.1,abs(lip)));
          graphite*=1.-.12*(1.-smoothstep(11.,26.,x))*(1.-smoothstep(1.5,6.5,abs(lip)));
          shade=mix(shade,clamp(1.04-.62*ambient,.64,1.),smoothstep(79.,103.,bind.z));
          shade=mix(shade,.95,opening*.6);
        }
        vec3 colour=mix(graphite,knit,cloth)*shade;
        if(armGroup!=0){
          // Signed coordinates share the triangle's interpolation with picking.
          vec3 mask=smoothstep(vec3(-.02),vec3(.12),muscle);
          vec3 visible=highlight*mask;
          float deep=dot(deepSlot,visible);
          visible*=1.-deepSlot;
          float cover=max(max(visible.x,visible.y),visible.z);
          float t=clamp((bind.y-1170.)/181.,0.,1.);
          float lateral=abs(bind.x)-304.+72.*t;
          float fibre=(abs(lateral)-9.-14.*t)/(1.+.64*sin(3.14159*t));
          if(armGroup==2)fibre=(lateral-8.*t)/(1.+.60*sin(3.14159*t));
          if(armGroup==3){
            float u=clamp((bind.y-1282.)/203.,0.,1.);
            fibre=(bind.z+19.)/(.55+1.6*u)+.115*lateral;
          }
          if(armGroup==7){
            float horizontal=abs(bind.x);
            float spread=1.54-.0055*horizontal;
            fibre=(bind.y-1362.+.0017*horizontal*horizontal*step(visible.y,visible.x))/spread;
          }
          if(armGroup>=4&&armGroup<=6){
            // Follow the same radial and palmar axes as the baked forearm.
            float d=clamp((1160.-bind.y)/210.,0.,1.);
            float u=abs(bind.x)-(308.+54.*d+10.*sin(3.14159*d));
            float v=bind.z+6.-43.*d;
            float a=.94*(1.-smoothstep(899.,1182.,bind.y));
            float radius=u*cos(a)+v*sin(a);
            float palm=v*cos(a)-u*sin(a);
            fibre=(armGroup==4&&visible.z>max(visible.x,visible.y)?palm-.19*radius:radius)/(.82+.43*sin(3.14159*d));
            if(armGroup==5&&visible.x>max(visible.y,visible.z))fibre-=.39*(1110.-bind.y);
          }
          if(armGroup==8){
            // Short sections wrap around the limb, keeping grain in rest space.
            fibre=.59*abs(bind.x)+.43*bind.z+.085*bind.y;
            if(bind.y>1000.)fibre+=.18*bind.y*sign(bind.z);
          }
          float detailFade=1.-smoothstep(.85,2.1,fwidth(fibre));
          float stripe=sin(.59*(bind.y+abs(bind.x)-.36*bind.z));
          float hatch=(1.-smoothstep(1.1,3.3,fwidth(stripe)))*smoothstep(.15,.55,stripe);
          if(cover>0.){
            vec3 pigment=visible.x>=visible.y?vec3(.99,.33,.29):vec3(1.,.64,.27);
            if(visible.z>max(visible.x,visible.y))pigment=vec3(.25,.87,.80);
            float strength=max(visible.x*muscle.x,max(visible.y*muscle.y,visible.z*muscle.z));
            float surface=.22+.98*mix(colour.g,graphite.g*shade,cloth)+.085*strength;
            float strands=sin(3.1*fibre+.4*sin(fibre))*sin(.73*fibre+.8*t);
            surface+=detailFade*(.042*strands+.022*sin(1.25*fibre));
            colour=mix(colour,pigment*surface+.085*shine,cover*.94);
          }
          // Hatching distinguishes an optional deep projection from the skin.
          if(deep>0.){
            float contour=1.-smoothstep(.08,.26,dot(muscle,deepSlot*highlight));
            vec3 ink=mix(vec3(.055,.34,.36),vec3(.44,.99,.92),max(contour,.84*hatch));
            colour=mix(colour,ink,deep*(.64+.29*contour));
          }
          colour+=vec3(.085,.095,.075)*dot(hoverTarget,mask);
        }
        gl_FragColor=vec4(colour,1.);
      }`
  });
}

function start({mesh:geometry,applyFace,deform,bindArm,preparePress}){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  const canvas=renderer.domElement;
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,1,-1,1,8000);
  const material=graphite();
  const model=new THREE.Mesh(geometry,material);
  model.frustumCulled=false;
  scene.add(model);
  // Geometry is shared by the two dumbbells. All dimensions in mm.
  let pair;
  function dumbbells(){
    const light=new THREE.DirectionalLight(0xfffaf4,1.35);
    light.position.set(3,6,4);
    scene.add(light,new THREE.HemisphereLight(0xffffff,0x8097aa,1.1));
    const bell=new THREE.Group();
    const rubber=new THREE.MeshStandardMaterial({color:0x39464e,roughness:.72});
    const steel=new THREE.MeshStandardMaterial({color:0xbac7cd,metalness:.26,roughness:.35});
    const ring=new THREE.MeshBasicMaterial({color:0xb5f47a});
    function part(profile,mat,side=1,segments=40){
      const lathe=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments);
      const mesh=new THREE.Mesh(lathe,mat);
      if(side<0)mesh.rotation.x=Math.PI;
      bell.add(mesh);
    }
    part([[15,-78],[15,78]],steel);
    for(const side of [-1,1]){
      part([[0,77],[59,77],[66,84],[66,133],[59,140],[0,140]],rubber,side,8);
      part([[66.4,93],[66.4,97]],ring,side,8);
      part([[27,140],[27,141],[0,141]],steel,side);
      part([[22,141],[22,143],[0,143]],rubber,side);
    }
    const copy=bell.clone();
    scene.add(bell,copy);
    return [bell,copy];
  }
  function equipment(pose){
    if(!pose?.loaded){
      if(pair)for(const bell of pair)bell.visible=false;
      return;
    }
    pair??=dumbbells();
    const {grip,axis}=AnatomyMotion.landmarks(pose);
    for(const [i,bell] of pair.entries()){
      const sign=i?-1:1;
      bell.visible=true;
      bell.position.set(sign*grip[0],grip[1],grip[2]);
      bell.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(sign*axis[0],axis[1],axis[2]));
    }
  }
  frame.append(canvas);
  if(exercisePlayer){
    applyFace(4);
    return playExercise({renderer,scene,camera,geometry,material,equipment,deform,bindArm});
  }
  const presets=[
    [0,900,0,2000,1180],[0,1666,24,338,274],[0,1255,0,700,765],
    [393,875,38,307,250],[0,506,0,1115,520],[143,71,40,360,346],
    [255,1155,150,920,730],[228,1170,190,618,660],[236,1317,0,510,338],
    [255,1160,145,530,504]
  ];
  const angles=[0,Math.PI/4,Math.PI/2,Math.PI];
  const sections=[...document.querySelectorAll('nav button')], views=[...document.querySelectorAll('.angles button')];
  let focus=0, angle=0, pitch=0, zoom=1, pinned=0;
  let raf=0, tween;
  const current={x:0,y:900,z:0,height:2000,width:1180,angle:0,pitch:0,track:0};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function render(now){
    raf=0;
    if(tween){
      const t=Math.min(1,Math.max(0,(now-tween.start)/280)), mix=t*t*(3-2*t);
      for(const key in current)current[key]=tween.from[key]+mix*(tween.to[key]-tween.from[key]);
      if(t<1)raf=requestAnimationFrame(render);
      else tween=null;
    }
    drawPose(now);
    let {x,y,z,height,width,angle:a,pitch:b}=current;
    if(focus===3&&!panel.hidden){
      [x,y,z]=AnatomyMotion.landmarks(sample(select.value,phase)).palm;
    }
    if(current.track>0&&!panel.hidden){
      const {elbow,wrist}=AnatomyMotion.landmarks(sample(select.value,phase));
      const centre=i=>elbow[i]+.82*(wrist[i]-elbow[i]);
      if(frame.clientWidth<=680&&!wideDetail())x+=current.track*(centre(0)-x);
      y+=current.track*(centre(1)-y);
      z+=current.track*(centre(2)-z);
    }
    const aspect=frame.clientWidth/Math.max(frame.clientHeight,1);
    const h=Math.max(height,width/aspect)*.5;
    Object.assign(camera,{top:h,bottom:-h,left:-h*aspect,right:h*aspect});
    camera.position.set(x+3600*Math.sin(a)*Math.cos(b),y+3600*Math.sin(b),z+3600*Math.cos(a)*Math.cos(b));
    camera.lookAt(x,y,z);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  // The oblique palm view puts the two elbows at different heights.
  // Keep both forearms clear of the transport in a short landscape frame.
  function wideDetail(){
    return group==='flexors'&&frame.clientWidth>1.8*frame.clientHeight;
  }
  function update(animate=false){
    hover(null);
    const movingHead=focus===1&&!panel.hidden;
    let [x,y,z,h,w]=movingHead?[0,1638,20,431,382]:presets[focus];
    // On wide screens frame both arms between the controls. Otherwise the
    // far arm can end up underneath an invisible portion of a nav hitbox.
    if(mapping)[x,y,z,h,w]=presets[0];
    if(!panel.hidden&&focus===6&&AnatomyMotion.isCurl(select.value)){
      const nav=sections[0].parentElement;
      const inset=getComputedStyle(nav).position==='absolute'?nav.offsetLeft+nav.offsetWidth+8:0;
      const width=frame.clientWidth;
      [x,y,z,h,w]=[0,1220,80,1270,1120*width/Math.max(width-2*inset,width*.55)];
    }else if(raising&&focus===6){
      // Keep a fixed scale through the entire lift. On phones frame the
      // shoulder girdle. Zoom out for the complete span of both arms.
      const width=frame.clientWidth,nav=sections[0].parentElement;
      const inset=getComputedStyle(nav).position==='absolute'?nav.offsetLeft+nav.offsetWidth+8:0;
      const span=inset?1880*width/Math.max(width-2*inset,width*.55):1080;
      [x,y,z,h,w]=select.value==='press'?[0,1650,0,1190,span*.68]:[0,1370,0,980,span];
      if(select.value==='press')w=Math.max(1420,w);
    }else if(staticStudy(group)&&studies[group].view&&!fullLegs){
      [x,y,z,h,w]=studies[group].view;
    }
    const width=frame.clientWidth;
    if(focus===9&&wideDetail()){
      x=0;
      h=690;
    }
    if((focus===8||focus===9)&&width>680){
      const margin=(width>850?142:88)+Math.min(48,.03*width)+12;
      x=0;
      w=(focus===9?895:720)*width/(width-2*margin);
    }
    const to={x,y,z,height:h/zoom,width:w/zoom,angle,pitch,track:focus===9?1:0};
    tween=null;
    if(animate&&!motion.matches){
      const from={...current};
      from.angle+=2*Math.PI*Math.round((angle-from.angle)/(2*Math.PI));
      tween={start:performance.now(),from,to};
    }else Object.assign(current,to);
    if(!raf)raf=requestAnimationFrame(render);
    frame.toggleAttribute('data-body',focus===0&&zoom===1);
    for(const [list,active] of [[sections,focus>=8?6:focus===6?-1:focus],[views,pinned]]){
      list.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===active)));
    }
  }
  function resize(){
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
    renderer.setSize(frame.clientWidth,frame.clientHeight,false);
    update();
  }
  new ResizeObserver(resize).observe(frame);
  function choose(i){
    if(i===7)return openMap(true);
    if(mapping)leaveMap();
    if(i===2||i===4)return openRegion(lastRegion[i],true,i===4);
    if(raising||staticStudy(group))closePanel();
    if(i===6)return openArm(group,true);
    if(!panel.hidden&&i>0){
      const neck=['turn','nod'].includes(select.value);
      if((i===1&&!neck)||(i===3&&neck))setMovement(i===1?'turn':'roll',playing);
      else if(i!==1&&i!==3)closePanel();
    }
    focus=i;zoom=1;
    pitch=i===5?.55:0;
    update(true);
  }
  sections.forEach((b,i)=>b.onclick=()=>choose(i));
  views.forEach((b,i)=>b.onclick=()=>{
    pinned=i;angle=angles[i];pitch=0;update(true);
  });
  const button=id=>document.getElementById(id);
  const panel=button('controls'),toggle=button('motion'),play=button('play');
  const select=button('movement'),scrub=button('scrub'),readout=button('readout');
  const {modes,sample}=AnatomyMotion;
  for(const [id,mode] of Object.entries(modes))select.add(new Option(mode.label,id));
  let phase=.25,playing=false,previousTime=null,poseDirty=false;
  function setPlayback(active){
    hover(null);
    playing=active;
    previousTime=null;
    play.setAttribute('aria-pressed',String(active));
    play.setAttribute('aria-label',active?'Pause motion':'Play motion');
    if(playing&&!raf)raf=requestAnimationFrame(render);
  }
  const loadButton=button('dumbbells');
  let loaded=true;
  loadButton.onclick=()=>{
    loaded=!loaded;
    loadButton.setAttribute('aria-pressed',String(loaded));
    poseDirty=true;
    if(!raf)raf=requestAnimationFrame(render);
  };
  function drawPose(now){
    if(playing){
      if(previousTime!==null){
        const dt=Math.max(0,now-previousTime)/1000;
        phase=(phase+Math.min(dt,.1)/modes[select.value].seconds)%1;
      }
      previousTime=now;
      poseDirty=true;
      if(!raf)raf=requestAnimationFrame(render);
    }
    if(!poseDirty)return;
    poseDirty=false;
    const pose=panel.hidden||(!raising&&staticStudy(group))?null:sample(select.value,phase);
    loadButton.hidden=pose?.name!=='press'&&!AnatomyMotion.isCurl(pose?.name);
    if(!loadButton.hidden)pose.loaded=loaded;
    equipment(pose);
    deform(pose);
    if(!pose)return;
    const amount=Math.round(Math.abs(pose.angle)),negative=pose.angle<0;
    const labels={turn:negative?'Right':'Left',nod:negative?'Extend':'Flex',
      roll:negative?'Supinate':'Pronate',bend:'From rest',curl:'Flexion',hammer:'Flexion',raise:'Elevation',press:'Elevation'};
    readout.textContent=(amount?labels[pose.name]:'Neutral')+' '+amount+'°';
    scrub.value=Math.round(phase*1000);
    scrub.setAttribute('aria-valuetext',readout.textContent);
  }
  const musclePanel=button('arm-study'),projection=button('projection');
  const controls=musclePanel.querySelector('.parts');
  const switches=[...musclePanel.querySelectorAll('[data-region]')];
  const layer=button('forearm-layer');
  const isForearm=name=>name==='forearms'||!!studies[name].parent;
  const raiseGroups=[...musclePanel.querySelectorAll('button[data-raise]')];
  let raising=false;
  let group='biceps',lastArm='biceps',hovered=null;
  const selected=new Set(),visited=new Set();
  const mapControls=button('map-controls'),menu=button('muscle-map');
  let mapping=false;
  const routes=new Map();
  for(const [name,study] of Object.entries(studies)){
    const opt=document.createElement('optgroup');
    opt.label=study.title||({delts:'Deltoid',flexors:'Forearm · flexors',extensors:'Forearm · extensors'})[name]||
      name[0].toUpperCase()+name.slice(1);
    study.ids.forEach((id,j)=>{
      routes.set(id,name);
      const full=({1:'Mid / lower chest',2:'Anterior deltoid',3:'Lateral deltoid',4:'Posterior deltoid',
        5:'Biceps · long head',6:'Biceps · short head',8:'Triceps · long head',9:'Triceps · lateral head',
        10:'Triceps · medial head',11:'Forearm flexors',12:'Forearm extensors',
        49:'Pectoralis minor',33:'Biceps femoris · long head',
        34:'Biceps femoris · short head',37:'Gastrocnemius · medial',38:'Gastrocnemius · lateral'})[id]||study.labels[j];
      opt.append(new Option(full+(deepIds(name).includes(id)?' · Deep':''),id));
    });
    menu.append(opt);
  }
  function openMap(animate){
    if(!panel.hidden)closePanel();
    mapping=true;
    mapControls.hidden=false;
    menu.value='';
    bindArm(model.geometry,'map');
    uniforms.highlight.value.set(1,1,1);
    uniforms.deepSlot.value.set(0,0,0);
    uniforms.armGroup.value=8;
    focus=7;
    angle=pitch=pinned=0;
    zoom=1;
    update(animate);
  }
  function leaveMap(){
    hover(null);
    mapping=false;
    mapControls.hidden=true;
    bindArm(model.geometry,group);
    showMuscles(false);
    focus=0;
  }
  function reveal(id){
    const name=routes.get(id);
    if(!name)return;
    leaveMap();
    // Establish the requested layer before choosing its camera (front/back thigh).
    visited.add(name);
    for(const key of studies[name].ids)selected.delete(key);
    selected.add(id);
    if(staticStudy(name))openRegion(name,true);
    else openArm(name,true);
  }
  menu.onchange=()=>reveal(Number(menu.value));
  const uniforms=material.uniforms;
  function channels(on){
    const {ids}=studies[group];
    return [0,1,2].map(j=>Number(j<ids.length&&on(ids[j])));
  }
  function hover(id){
    if(hovered===id)return;
    hovered=id;
    frame.toggleAttribute('data-target',id!==null);
    if(mapping){
      menu.value=id===null?'':String(id);
      return;
    }
    for(const el of controls.children)el.toggleAttribute('data-hover',Number(el.dataset.muscle)===id);
    uniforms.hoverTarget.value.set(...channels(k=>k===id));
    if(!raf)raf=requestAnimationFrame(render);
  }
  function showMuscles(active){
    musclePanel.hidden=!active;
    hover(null);
    const {ids,labels}=studies[group];
    const deep=deepIds(group).find(id=>selected.has(id));
    uniforms.deepSlot.value.set(...channels(id=>deepIds(group).includes(id)));
    uniforms.armGroup.value=active?studies[group].shader:0;
    uniforms.highlight.value.set(...channels(id=>active&&selected.has(id)));
    for(const el of controls.children)el.setAttribute('aria-pressed',String(selected.has(Number(el.dataset.muscle))));
    projection.hidden=!active||deep===undefined;
    projection.textContent=projection.hidden?'':labels[ids.indexOf(deep)]+' · Deep projection';
    if(!raf)raf=requestAnimationFrame(render);
  }
  function setGroup(name,enable,lifting=false){
    group=name;
    raising=lifting;
    panel.toggleAttribute('data-raise',raising);
    if(!raising&&!staticStudy(name))lastArm=name;
    panel.toggleAttribute('data-atlas',!raising&&staticStudy(name));
    for(const el of raiseGroups)el.setAttribute('aria-pressed',String(el.dataset.raise===name));
    const {ids,labels}=studies[group],deep=deepIds(group);
    if(enable&&!visited.has(group)){
      for(const id of ids)if(!deep.includes(id))selected.add(id);
      if(deep.length===ids.length)selected.add(ids[0]);
      visited.add(group);
    }
    const lower=isForearm(group);
    for(const el of switches){
      const replace=lower&&el.dataset.region==='forearms';
      el.hidden=replace;
      el.setAttribute('aria-pressed',String(el.dataset.region===group));
    }
    layer.hidden=!lower;
    if(lower)layer.value=group;
    musclePanel.toggleAttribute('data-detail',!!studies[group].parent||staticStudy(group));
    controls.replaceChildren(...ids.map((id,i)=>{
      const el=document.createElement('button');
      el.dataset.muscle=id;
      el.textContent=labels[i];
      if(name==='chest')el.setAttribute('aria-label',['Upper chest','Mid and lower chest','Pectoralis minor'][i]);
      if(deep.includes(id)){
        el.dataset.deep='';
        const badge=document.createElement('em');
        badge.textContent='Deep';
        el.append(badge);
        el.setAttribute('aria-label',(el.getAttribute('aria-label')||labels[i])+' · Deep projection');
      }
      el.onclick=()=>{
        visited.add(group);
        if(selected.has(id))selected.delete(id);
        else{
          if(deep.includes(id))for(const other of deep)selected.delete(other);
          selected.add(id);
        }
        if(group==='thigh'&&selected.has(id)){
          angle=id===36?Math.PI:0;
          pinned=id===36?3:0;
          update(true);
        }
        showMuscles(true);
      };
      return el;
    }));
    bindArm(model.geometry,group);
    showMuscles(true);
  }
  const lastRegion={2:'chest',4:'quads'};
  let fullLegs=false;
  const region=button('region');
  const sectionsByName={chest:2,...Object.fromEntries(Object.entries(AnatomyAtlas.groups).map(([k,v])=>[k,v.section]))};
  for(const [name,section] of Object.entries(sectionsByName)){
    const opt=new Option(studies[name].title||'Chest',name);
    opt.dataset.section=section;
    region.add(opt);
  }
  region.onchange=()=>openRegion(region.value,true);
  function stepRegion(step){
    const choices=Object.keys(sectionsByName).filter(name=>sectionsByName[name]===focus);
    openRegion(choices[(choices.indexOf(group)+step+choices.length)%choices.length],true);
  }
  button('previous-region').onclick=()=>stepRegion(-1);
  button('next-region').onclick=()=>stepRegion(1);
  function openRegion(name,animate,overview=false){
    setPlayback(false);
    panel.hidden=false;
    toggle.setAttribute('aria-expanded','false');
    setGroup(name,true);
    poseDirty=true;
    focus=sectionsByName[name];
    fullLegs=overview;
    lastRegion[focus]=name;
    region.value=name;
    for(const opt of region.options)opt.hidden=Number(opt.dataset.section)!==focus;
    zoom=1;
    angle=name==='thigh'&&selected.has(36)?Math.PI:studies[name].angle;
    pitch=0;
    pinned=angles.indexOf(angle);
    update(animate);
  }
  function frameArm(animate){
    focus=isForearm(group)?9:8;
    pitch=studies[group].pitch??(isForearm(group)?.43:.035);
    angle=studies[group].angle;
    pinned=group==='delts'?2:-1;
    zoom=1;
    update(animate);
  }
  for(const el of switches)el.onclick=()=>openArm(el.dataset.region,true);
  layer.onchange=()=>openArm(layer.value,true);
  function openArm(name,animate){
    if(raising)closePanel();
    if(!panel.hidden&&AnatomyMotion.isCurl(select.value)){
      setGroup(name,true);
      focus=6;
      angle=name==='triceps'?Math.PI-.42:.42;
      pinned=-1;
      update(animate);
      return;
    }
    const armMode=!panel.hidden&&(select.value==='bend'||select.value==='roll');
    if(isForearm(name)){
      if(!armMode||!isForearm(group))setMovement('roll',armMode&&playing,false);
      setGroup(name,true);
      // Show the palm or dorsum when opening a detail at rest. During
      // playback or elbow flexion, keep the current frame and direction.
      if(!playing&&select.value==='roll'&&name!=='forearms'){
        phase=name==='flexors'?0:.5;
        poseDirty=true;
      }
      frameArm(animate);
      return;
    }
    if(!armMode){
      setMovement('bend',false);
      phase=.18;
    }else if(select.value==='roll'){
      // Rotation holds a bent elbow. Match its angle when returning to the upper arm.
      const elbow=sample('roll',phase).elbow;
      select.value='bend';
      phase=Math.acos(1-2*elbow/modes.bend.max)/(2*Math.PI);
      poseDirty=true;
    }
    setGroup(name,true);
    frameArm(animate);
  }
  function raiseRegion(name,animate){
    setGroup(name,true,true);
    angle=name==='delts'?(select.value==='press'?0:Math.PI/4):Math.PI;
    pinned=angles.indexOf(angle);
    pitch=0;
    update(animate);
  }
  for(const el of raiseGroups)el.onclick=()=>raiseRegion(el.dataset.raise,true);
  let curlActive=false;
  function setMovement(name,autoplay,animate=false){
    // A native select has already changed value when onchange runs.
    const compare=curlActive&&!panel.hidden;
    curlActive=AnatomyMotion.isCurl(name);
    if(name==='raise'||name==='press'){
      const initial=name==='press'?'delts':raiseGroups.some(b=>b.dataset.raise===group)?group:'scapula';
      panel.hidden=false;
      toggle.setAttribute('aria-expanded','true');
      select.value=name;
      phase=0;
      poseDirty=true;
      focus=6;
      zoom=1;
      setPlayback(autoplay&&!motion.matches);
      return raiseRegion(initial,animate);
    }
    if(raising)setGroup(lastArm,false);
    if(curlActive){
      if(!compare){
        phase=0;
        focus=6;
        zoom=1;
        pitch=0;
        pinned=-1;
        angle=.42;
      }
      panel.hidden=false;
      toggle.setAttribute('aria-expanded','true');
      select.value=name;
      setGroup(compare?group:name==='hammer'?'forearms':'biceps',true);
      poseDirty=true;
      setPlayback(autoplay&&!motion.matches);
      update(animate);
      return;
    }
    if(name==='bend')setGroup(group,false);
    else if(name==='roll')setGroup(isForearm(group)?group:'forearms',true);
    else showMuscles(false);
    panel.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    select.value=name;
    phase=name==='bend'?0:.25;
    poseDirty=true;
    setPlayback(autoplay&&!motion.matches);
    if((name==='bend'||name==='roll')&&isForearm(group))return frameArm(animate);
    focus=({turn:1,nod:1,bend:6})[name];
    pinned=({turn:0,nod:2,bend:2})[name];
    pitch=0;angle=angles[pinned];zoom=1;
    update();
  }
  function closePanel(){
    if(raising||staticStudy(group))setGroup(lastArm,false);
    showMuscles(false);
    setPlayback(false);panel.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    poseDirty=true;
    if(focus>=6)focus=0;
    update();
  }
  select.onchange=()=>setMovement(select.value,playing);
  toggle.onclick=()=>{
    if(mapping)leaveMap();
    if(!raising&&staticStudy(group)){
      if(group==='scapula'||group==='traps')return setMovement('raise',true,true);
      closePanel();
    }
    if(panel.hidden)setMovement(focus===3?'roll':select.value,true);
    else closePanel();
  };
  play.onclick=()=>setPlayback(!playing);
  scrub.oninput=()=>{
    setPlayback(false);phase=Number(scrub.value)/1000;
    poseDirty=true;
    if(!raf)raf=requestAnimationFrame(render);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlayback(false)});
  motion.addEventListener('change',()=>{if(motion.matches)setPlayback(false)});
  button('reset').onclick=()=>{
    if(mapping)leaveMap();
    closePanel();
    angle=pinned=0;choose(0);
  };
  button('wire').onclick=()=>{
    material.wireframe=!material.wireframe;
    button('wire').setAttribute('aria-pressed',String(material.wireframe));
    update();
  };
  function scale(ratio,animate=false){
    zoom=Math.max(.56,Math.min(5,zoom*ratio));update(animate);
  }
  button('plus').onclick=()=>scale(1.25,true);
  button('minus').onclick=()=>scale(.8,true);
  const pointers=new Map();
  let tap;
  const ray=new THREE.Raycaster(),triangle=new THREE.Triangle(),bary=new THREE.Vector3();
  function targetAt(e){
    const bounds=canvas.getBoundingClientRect();

    ray.setFromCamera({x:(e.clientX-bounds.left)/bounds.width*2-1,
      y:1-2*(e.clientY-bounds.top)/bounds.height},camera);
    const hit=ray.intersectObject(model,false)[0];
    if(!hit)return null;
    const {a,b,c}=hit.face,{position,armField}=model.geometry.attributes;
    triangle.setFromAttributeAndIndices(position,a,b,c);
    triangle.getBarycoord(hit.point,bary);
    if(mapping)return AnatomyAtlas.pickOverview(model.geometry.userData.overview,hit.face,bary);
    return AnatomyArm.pickRegion(studies[group].ids,deepIds(group),armField.array,hit.face,bary,selected);
  }
  function pickMuscle(e){
    const id=targetAt(e);
    if(mapping)return reveal(id);
    if(id!==null)controls.querySelector('[data-muscle="'+id+'"]').click();
  }
  function distance(){
    const [a,b]=pointers.values();
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  }
  canvas.onpointerdown=e=>{
    hover(null);
    tap=((mapping||!musclePanel.hidden&&!panel.hidden)&&pointers.size===0)?e:null;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  canvas.onpointerup=e=>{
    if(tap?.pointerId===e.pointerId&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<5)pickMuscle(e);
    pointers.delete(e.pointerId);
    tap=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);tap=null};
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev){
      if((mapping||!musclePanel.hidden)&&e.pointerType==='mouse'&&!playing&&!tween)hover(targetAt(e));
      return;
    }
    if(tap){
      if(Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<5)return;
      tap=null;
    }
    const d=pointers.size===2?distance():0;
    pointers.set(e.pointerId,e);
    if(d>0)return scale(distance()/d);
    angle-=(e.clientX-prev.clientX)*.009;
    pitch=Math.max(-1.54,Math.min(1.54,pitch+(e.clientY-prev.clientY)*.008));
    pinned=-1;update();
  };
  canvas.onpointerleave=()=>hover(null);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();scale(Math.exp(-e.deltaY*.001));
  },{passive:false});
  canvas.addEventListener('webglcontextrestored',resize);
  const styles=[...document.querySelectorAll('.styles button')];
  function selectFace(index){
    const style=Number(styles[index].dataset.style);
    model.geometry=applyFace(style);
    bindArm(model.geometry,mapping?'map':group);
    poseDirty=!panel.hidden;
    material.uniforms.faceStyle.value=style;
    styles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    update();
  }
  styles.forEach((b,i)=>b.onclick=()=>selectFace(i));
  selectFace(0);
  if(location.hash==='#face')focus=1;
  const route=location.hash.slice(1);
  const pressOption=select.querySelector('option[value="press"]');
  pressOption.disabled=true;
  preparePress().then(()=>{
    pressOption.disabled=false;
    if(route==='press'&&focus===0&&panel.hidden)setMovement('press',true);
  }).catch(()=>{
    pressOption.textContent='Press unavailable';
    if(route==='press'){
      notice.hidden=false;
      notice.textContent='Shoulder press unavailable. Reload to retry.';
    }
  });
  if(route!=='press'&&(route==='motion'||Object.hasOwn(modes,route)))setMovement(route==='motion'?'turn':route,true);
  if(route==='map')openMap(false);
  else if(Object.hasOwn(sectionsByName,route))openRegion(route,false);
  else if(Object.hasOwn(studies,route))openArm(route,false);
  resize();
  notice.hidden=true;
}

loadSurface().then(start).catch(error=>{
  console.error(error);
  notice.textContent='The model could not open. Check WebGL and reload the page.';
});
