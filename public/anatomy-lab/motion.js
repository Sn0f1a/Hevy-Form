'use strict';
// Millimetres in the HFA2 bind frame. Positive Z faces the viewer.
// Each sample starts from rest. The same solver drives playback and offline QA.
const AnatomyMotion=(()=>{
  const rad=Math.PI/180;
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const modes={
    turn:{label:'Head turn',min:-55,max:55,seconds:6},
    nod:{label:'Neck flexion',min:-25,max:30,seconds:5},
    bend:{label:'Elbow flexion',min:0,max:122,seconds:4.5},
    roll:{label:'Forearm rotation',min:-75,max:75,seconds:6}
  };
  function sample(name,phase){
    const {min,max}=modes[name];
    const t=Math.min(phase,1-phase);
    const cosine=t===.25?0:Math.cos(2*Math.PI*t);
    const value=t===0?min:t===.5?max:(min+max)/2-(max-min)/2*cosine;
    return pose(name,value);
  }
  function pose(name,value){
    const mode=modes[name],angle=clamp(value,mode.min,mode.max);
    // The A-pose thumb is already partway towards supination.
    const elbow=name==='roll'?80:name==='bend'?angle:0;
    // The curl starts in a hammer grip and finishes palm up. Rotate
    // progressively through the lift, not in a separate flip at the end.
    const twist=name==='roll'?angle+31:name==='bend'?31-61*ease(elbow/98):0;
    return {name,angle,elbow,twist,turn:name==='turn'?angle:0,nod:name==='nod'?angle:0};
  }

  // Local right-handed hinge basis. Work on one side and mirror about X=0.
  const E=[305,1164,-7], W=[362,951,37], S=[217,1427,-17];
  const unit=v=>v.map(t=>t/Math.hypot(...v));
  const diff=(a,b)=>a.map((v,i)=>v-b[i]);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const down=unit(diff(E,S)),out=unit([-down[1],down[0],0]),front=cross(down,out);
  const local=p=>[dot(p,out),dot(p,down),dot(p,front)];
  const P=[305,1164,1], Q=[362,951,29]; // proximal radius to distal ulna
  const axis=unit(diff(Q,P));

  const shaft=unit(diff(W,E)),lateral=unit(cross(front,shaft)),anterior=cross(shaft,lateral);
  // Adduct from the modelling A-pose for the two arm studies. Keep the
  // elbow close to the flank while leaving clearance around the forearm.
  const tuck=8*rad,ct=Math.cos(tuck),st=Math.sin(tuck);
  function carry([x,y,z]){
    return [S[0]+ct*(x-S[0])+st*(y-S[1]),S[1]-st*(x-S[0])+ct*(y-S[1]),z];
  }

  // Scapulothoracic study, mirrored about the spine. Coordinates in mm.
  // Elevation is measured from the downward vertical in the frontal plane.
  const baseline=Math.atan2(down[0],-down[1])/rad;
  modes.raise={label:'Lateral raise',min:baseline,max:100,seconds:5.6};
  const sternum=[20,1422,51],acromion=[193,1463,-23];
  function rotateZ([x,y,z],a){
    const c=Math.cos(a),s=Math.sin(a);
    return [c*x-s*y,s*x+c*y,z];
  }
  function girdle(angle){
    const lift=(angle-baseline)*rad;
    const t=lift/((modes.raise.max-baseline)*rad);
    // Model choices for this unweighted lift, not a universal rhythm.
    const progress=t*(.65+.35*t),up=27*rad*progress,tilt=11*rad*progress;
    const elevation=5*rad*progress,retraction=4*rad*t;
    const [x,y,z]=rotateZ(diff(acromion,sternum),elevation);
    const c=Math.cos(retraction),s=Math.sin(retraction);
    const end=[sternum[0]+x*c+z*s,sternum[1]+y,sternum[2]+z*c-x*s];
    const ct=Math.cos(tilt),st=Math.sin(tilt);
    function blade(point){
      const [u,v,w]=rotateZ(diff(point,acromion),up);
      return [end[0]+u,end[1]+v*ct+w*st,end[2]+w*ct-v*st];
    }
    const shoulder=blade(S),spin=-17*rad*ease(t);
    function move(point){
      const v=diff(point,S),w=cross(down,v),d=dot(down,v);
      const rotated=rotateZ(v.map((a,i)=>a+(a-d*down[i])*(Math.cos(spin)-1)+w[i]*Math.sin(spin)),lift);
      return rotated.map((a,i)=>a+shoulder[i]);
    }
    return {shoulder,move,lift,spin,up,tilt,progress,clavicle:[sternum.slice(),end],
      scapula:[end,blade([85,1432,-95]),blade([96,1293,-93])]};
  }

  // Cache skin influences once, only when this motion is requested.
  function bindRaise(rest){
    const skin=[];
    for(let i=0;i<rest.length;i+=3){
      const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2];
      if(y<700||y>=1540||x<24||(y<1120&&x<235))continue;
      const p=[x-S[0],y-S[1],z-S[2]],d=dot(p,down);
      const [u,v,w]=p;
      const low=ease((1450-y)/155);
      const upper=ease((x-102)/202);
      const lower=ease((x-131)/161);
      const crease=ease((1315-y)/120);
      const root=ease((x-141)/130);
      const fold=ease((1500-y)/202);
      // Let the inner arm separate from the ribs below the axillary fold.
      const blend=upper+(lower-upper)*low+crease*(root-lower);
      const arm=blend+(ease((x-170)/77)-blend)*ease((1220-y)/60);
      const back=ease((-z-16)/65);
      const attach=ease((x-24)/139)*ease((1540-y)/70)*ease((y-1120)/200);
      const carry=arm+(1-arm)*attach;
      if(!carry)continue;
      const blade=(1-arm)*attach*(.38+.62*back);
      const axilla=Math.exp(-(((y-1285)/105)**2))*ease((x-90)/100)*ease((287-x)/91)*ease((y-1120)/102);
      const traps=ease((x-24)/60)*Math.exp(-(((x-153)/52)**2))*ease((y-1415)/64)*ease((1530-y)/25);
      const slide=back*attach*ease((218-x)/83)*ease((1400-y)/134);
      const [a,b,h]=cross(down,p);
      skin.push({i,sign:Math.sign(rest[i]),u,v,w,arm,carry,blade,fold,axilla,traps,slide,
        twist:ease((d-4)/163)*arm,a,b,h,dx:u-d*down[0],dy:v-d*down[1],dz:w-d*down[2]});
    }
    return skin;
  }
  function applyRaise(out,skin,pose){
    if(pose.angle===baseline)return;
    const {shoulder,lift,spin,up,tilt,progress}=girdle(pose.angle);
    const [sx,sy,sz]=diff(shoulder,S);
    const cl=Math.cos(lift),sl=Math.sin(lift);
    for(const p of skin){
      const angle=lift*p.arm+up*p.blade;
      const c=Math.cos(angle),s=Math.sin(angle);
      const tc=Math.cos(p.twist*spin)-1,ts=Math.sin(p.twist*spin);
      const x=p.u+tc*p.dx+ts*p.a,y=p.v+tc*p.dy+ts*p.b,z=p.w+tc*p.dz+ts*p.h;
      const v=s*x+c*y;
      const ct=Math.cos(tilt*p.blade),st=Math.sin(tilt*p.blade);
      out[p.i]=p.sign*(S[0]+p.carry*sx+c*x-s*y);
      out[p.i+1]=S[1]+p.carry*sy+ct*v+st*z;
      out[p.i+2]=S[2]+p.carry*sz+ct*z-st*v;
      // Blend the inner fold toward the line between the rib cage and
      // the moving humerus. A pure arc here would inflate the lats.
      if(p.fold){
        const q=p.fold;
        const ax=p.u+p.arm*(cl*x-sl*y-p.u)+p.carry*sx;
        const ay=p.v+p.arm*(sl*x+cl*y-p.v)+p.carry*sy;
        out[p.i]+=q*(p.sign*(S[0]+ax)-out[p.i]);
        out[p.i+1]+=q*(S[1]+ay-out[p.i+1]);
      }
      // Pose-dependent corrections taper away from the contact zones.
      out[p.i]+=p.sign*progress*(19*p.slide-10*p.axilla);
      out[p.i+1]+=progress*(25*p.axilla+10*p.traps);
    }
  }

  // Return the landmarks of two rigid bones independently of the skin envelope.
  function landmarks({name,elbow,twist,angle}){
    if(name==='raise'){
      const {shoulder,move,clavicle,scapula}=girdle(angle);
      return {shoulder,clavicle,scapula,elbow:move(E),wrist:move(W),palm:move([384,859,49]),
        ulna:[move([305,1164,-16]),move(Q)],radius:[move(P),move([362,951,46])]};
    }
    function rotate(p,o,a,theta){
      const v=diff(p,o),c=Math.cos(theta),s=Math.sin(theta),w=cross(a,v);
      return o.map((x,i)=>x+c*v[i]+s*w[i]+(1-c)*dot(v,a)*a[i]);
    }
    const arm=name==='bend'||name==='roll';
    const move=p=>arm?carry(p):p;
    const bend=p=>move(rotate(p,E,out,-elbow*rad));
    const hand=p=>bend(rotate(p,P,axis,twist*rad));
    return {shoulder:S.slice(),elbow:move(E.slice()),wrist:hand(W),palm:hand([384,859,49]),
      ulna:[bend([305,1164,-16]),bend(Q)],radius:[bend(P),hand([362,951,46])]};
  }

  function build(rest,reference=rest){
    const neck=[],arms=[];
    for(let i=0;i<rest.length;i+=3){
      const x=rest[i],y=rest[i+1],z=rest[i+2];
      if(y>1460 && Math.abs(x)<138){
        // The acromial and clavicular ends of trapezius stay on the
        // shoulder girdle. Only the nuchal fibres follow the occiput.
        const back=ease((18-z)/74);
        const base=1467+back*23;
        const top=1568;
        const weight=ease((y-base)/(top-base));
        const shoulder=ease((Math.hypot(x,z-7)-73)/43)*(1-ease((y-1506)/62));
        const influence=1-shoulder;
        const neckWeight=weight*influence;
        // Front of the jaw moves with the head, not with the throat.
        const delay=13+29*ease((z+34)/70);
        neck.push({i,neckWeight,
          high:ease((y-base-delay)/(top-base-delay))*influence});
      }
      if(y<1480 && y>670 && Math.abs(x)>(y<1190?235:190)){
        const p=[Math.abs(x),y,z];
        const fromPivot=diff(p,P),along=dot(fromPivot,axis);
        const [u,v,w]=local(diff(p,E));
        // Taper only at the deltoid and axillary fold. All points from
        // the lower humerus to the fingertips inherit the same rigid frame.
        const attach=ease((1475-y)/159)*ease((p[0]-193)/41);
        const parent=attach+(1-attach)*ease((1288-y)/65);
        if(!parent)continue;
        // The bulge of brachioradialis is eccentric in the bind pose.
        // Centre its skin sections before pronation to avoid an orbiting
        // lump. Both ends converge on the same anatomical rotation axis.
        const t=dot(diff(p,E),shaft);
        const belly=ease((t-8)/87)*ease((224-t)/110);
        const side=7.1*belly;
        const depth=ease((t-15)/116)*ease((220-t)/62)*4;
        const alongAxis=diff(p,E).map((a,k)=>a-t*shaft[k]);
        const du=dot(alongAxis,lateral)-side,df=dot(alongAxis,anterior)-depth;
        // Loft the soft tissue towards an oval cross section when the
        // radius crosses the ulna. Preserve both ends and the hand exactly.
        const loft=ease((t-13)/41)*ease((211-t)/43);
        const radial=Math.hypot(du,df);
        // The circularisation acts on the original envelope. Retain the
        // new radial relief in the frame that turns with the forearm.
        let relief=0;
        if(reference!==rest&&loft>0){
          const q=diff([Math.abs(reference[i]),reference[i+1],reference[i+2]],E);
          const baseRadius=Math.hypot(dot(q,lateral)-side,dot(q,anterior)-depth);
          relief=radial-baseRadius;
        }
        const target=32+19*Math.exp(-(((t-69)/83)**2))+relief;
        const shape=loft*(target/Math.max(1,radial)-1);
        const corrected=local(lateral.map((n,k)=>n*du+anterior[k]*df));
        const centreline=diff(fromPivot,alongAxis);
        const direct=diff(fromPivot,axis.map(d=>along*d));
        const drift=dot(centreline,axis);
        const advance=ease((t-5)/200);
        const joint=centreline.map((d,k)=>(W[k]-Q[k])*advance-d+drift*axis[k]);
        const offset=direct.map((d,k)=>d+loft*(joint[k]-side*lateral[k]-depth*anterior[k]));
        const [ox,oy,oz]=local(offset),[tx,ty,tz]=local(cross(axis,offset));
        // Blend along the long axis, with almost constant angular velocity
        // through the shaft. Avoid twisting the short distal wrist section.
        const s=clamp((t-15)/191,0,1);
        const weight=s-.65*Math.sin(2*Math.PI*s)/(2*Math.PI);
        arms.push({i,sign:Math.sign(x),u,v,w,ox,oy,oz,tx,ty,tz,weight,parent,corrected,shape,loft,side,depth});
      }
    }
    let raiseSkin;
    function apply(result,angles){
      if(result===rest)throw Error('Pose target must be separate from rest');
      result.set(rest);
      if(!angles)return;
      const {name,turn,nod,elbow,twist}=angles;
      if(name==='raise')return applyRaise(result,raiseSkin??=bindRaise(rest),angles);
      if(turn||nod){
        for(const a of neck){
          const i=a.i,x=rest[i],y=rest[i+1],z=rest[i+2];
          const yaw=turn*rad*a.neckWeight;
          const cx=Math.cos(yaw),sx=Math.sin(yaw);
          const depth=7+(z-7)*cx-x*sx;
          // Nod about the upper cervical joint, then carry it with the lower neck.
          const high=nod*rad*.565*a.high,low=nod*rad*.435*a.neckWeight;
          const sh=Math.sin(high),ch=Math.cos(high),sl=Math.sin(low),cl=Math.cos(low);
          const h=1607+(y-1607)*ch-(depth-9)*sh;
          const d=9+(y-1607)*sh+(depth-9)*ch;
          result[i]=x*cx+(z-7)*sx;
          result[i+1]=1501+(h-1501)*cl-(d+13)*sl;
          result[i+2]=-13+(h-1501)*sl+(d+13)*cl;
        }
      }
      if(name==='bend'||name==='roll'){
        const half=elbow*rad*.5;
        const tension=ease(elbow/108);
        const fold=6*ease(elbow/88)*(1-ease((elbow-86)/33));
        const foldD=-fold*Math.sin(half),foldF=fold*Math.cos(half);
        const tone=.74+.16*ease(Math.abs(twist)/95);
        for(const a of arms){
          const roll=twist*rad*a.weight;
          const dc=Math.cos(roll)-1,s=Math.sin(roll);
          const correction=tone*a.shape;
          const [du,dv,dw]=a.corrected;
          const soften=a.loft*tone;
          let u=a.u+(dc*a.ox+s*a.tx)*(1+correction)+correction*du-soften*a.side;
          const v=a.v+(dc*a.oy+s*a.ty)*(1+correction)+correction*dv;
          let w=a.w+(dc*a.oz+s*a.tz)*(1+correction)+correction*dw-soften*a.depth;
          // Shift the contracting belly towards the shoulder. The insertion
          // below the biceps flattens instead of growing a second peak.
          const r=Math.abs(v);
          if(v<0 && w>0){
            w+=tension*ease(w/53)*ease((191-r)/54)*
              (15*Math.exp(-(((r-140)/54)**2))-8*Math.exp(-(((r-61)/33)**2)));
            u+=.16*u*tension*ease(w/37)*ease((193-r)/49)*ease((r-35)/75);
          }
          // Posterior point of the olecranon under the triceps tendon.
          if(w<0){
            const tip=Math.exp(-((u/22)**2)-(((v-10)/29)**2));
            w-=tension*ease(-w/38)*tip*7;
          }
          let theta=v<0?0:2*half;
          if(r<201 && elbow){
            // Short, rounded olecranon on the outside. On the flexor side
            // cap the angular displacement at the contact plane, smoothly
            // approaching the rigid branch as clearance increases.
            const outer=half*Math.tanh(r/46);
            let delta=outer;
            if(w>0 && r>0){
              const arc=Math.atan2(r,w);
              const limit=arc*(.64+.31*ease((arc-.23)/.73));
              const smooth=Math.min(.29,.64*half,.64*limit);
              const margin=Math.max(0,smooth-Math.abs(half-limit));
              const inner=Math.min(half,limit)-margin*margin/(4*smooth);
              const blend=ease(w/50);
              delta+=(inner-outer)*blend*ease((201-r)/48);
            }
            theta=half+Math.sign(v)*delta;
          }
          // Move the front of the fold along the angular bisector. Applying
          // this after rotation keeps the two sides from pinching together.
          const pad=ease((w-14)/32)*ease((59-r)/53);
          const c=Math.cos(theta),sn=Math.sin(theta);
          const d=c*v-sn*w+pad*foldD,f=sn*v+c*w+pad*foldF;
          const x=E[0]+u*out[0]+d*down[0]+f*front[0];
          const y=E[1]+u*out[1]+d*down[1]+f*front[1];
          result[a.i]=a.sign*(x+a.parent*((ct-1)*(x-S[0])+st*(y-S[1])));
          result[a.i+1]=y+a.parent*((ct-1)*(y-S[1])-st*(x-S[0]));
          result[a.i+2]=E[2]+u*out[2]+d*down[2]+f*front[2];
        }
      }
    }
    return {apply};
  }
  return {modes,pose,sample,build,landmarks};
})();
if(typeof module!=='undefined')module.exports=AnatomyMotion;
