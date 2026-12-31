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
    const value=(min+max)/2-(max-min)/2*cosine;
    return pose(name,value);
  }
  function pose(name,value){
    const mode=modes[name],angle=clamp(value,mode.min,mode.max);
    // The A-pose thumb is already partway towards supination.
    const elbow=name==='roll'?80:name==='bend'?angle:0;
    const twist=name==='roll'?angle+31:0;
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

  // Return the landmarks of two rigid bones independently of the skin envelope.
  function landmarks({elbow,twist}){
    function rotate(p,o,a,theta){
      const v=diff(p,o),c=Math.cos(theta),s=Math.sin(theta),w=cross(a,v);
      return o.map((x,i)=>x+c*v[i]+s*w[i]+(1-c)*dot(v,a)*a[i]);
    }
    const bend=p=>rotate(p,E,out,-elbow*rad);
    const hand=p=>bend(rotate(p,P,axis,twist*rad));
    return {shoulder:S.slice(),elbow:E.slice(),wrist:hand(W),palm:hand([384,859,49]),
      ulna:[bend([305,1164,-16]),bend(Q)],radius:[bend(P),hand([362,951,46])]};
  }

  function build(rest){
    const neck=[],arms=[];
    for(let i=0;i<rest.length;i+=3){
      const x=rest[i],y=rest[i+1],z=rest[i+2];
      if(y>1430 && Math.abs(x)<160){
        // Taper at the shoulder girdle. All facial landmarks move as one unit.
        const lateral=ease((160-Math.abs(x))/68);
        const radius=Math.hypot(x,z);
        const turn=ease((y-1430)/134)*(1-ease((radius-65)/95)*(1-ease((y-1508)/56)));
        const lower=ease((y-1430)/115)*lateral;
        const upper=ease((y-1450)/115)*lateral;
        neck.push({i,turn,lower,upper});
      }
      if(y<1285 && y>670 && Math.abs(x)>212){
        const p=[Math.abs(x),y,z];
        const fromPivot=diff(p,P),along=dot(fromPivot,axis);
        const offset=diff(fromPivot,axis.map(d=>along*d));
        const [u,v,w]=local(diff(p,E));
        const [ox,oy,oz]=local(offset),[tx,ty,tz]=local(cross(axis,offset));
        // Twist propagates distally. A rigid hand follows the last cross section.
        const weight=ease((along-11)/194);
        // The middle section of this surface sits forward of the long axis.
        // Taper the soft-tissue correction to zero at both joint centres.
        const shaft=ease((v-20)/79)*ease((202-v)/104);
        arms.push({i,sign:Math.sign(x),u,v,w,ox,oy,oz,tx,ty,tz,weight,shaft});
      }
    }
    function apply(result,angles){
      if(result===rest)throw Error('Pose target must be separate from rest');
      result.set(rest);
      if(!angles)return;
      const {turn,nod,elbow,twist}=angles;
      if(turn||nod){
        for(const a of neck){
          const i=a.i,x=rest[i],y=rest[i+1],z=rest[i+2];
          const yaw=turn*rad*a.turn;
          const cx=Math.cos(yaw),sx=Math.sin(yaw);
          const depth=z*cx-x*sx;
          // Nod about the upper cervical joint, then carry it with the lower neck.
          const high=nod*rad*.45*a.upper,low=nod*rad*.55*a.lower;
          const sh=Math.sin(high),ch=Math.cos(high),sl=Math.sin(low),cl=Math.cos(low);
          const h=1594+(y-1594)*ch-depth*sh;
          const d=(y-1594)*sh+depth*ch;
          result[i]=x*cx+z*sx;
          result[i+1]=1493+(h-1493)*cl-(d+18)*sl;
          result[i+2]=-18+(h-1493)*sl+(d+18)*cl;
        }
      }
      if(elbow||twist){
        const half=elbow*rad*.5;
        const tension=ease(Math.abs(elbow)/90);
        for(const a of arms){
          const roll=twist*rad*a.weight;
          const dc=Math.cos(roll)-1,s=Math.sin(roll);
          const u=a.u+dc*a.ox+s*a.tx,v=a.v+dc*a.oy+s*a.ty;
          const w=a.w+dc*a.oz+s*a.tz-a.shaft*tension*(4+5*twist/106);
          let theta=v<0?0:2*half;
          if(Math.abs(v)<193){
            // In the bisecting frame the two inner surfaces must not exchange
            // sides. Approach the fold from either side with a smooth angle cap.
            const distance=Math.abs(v);
            let delta=half*Math.sin(Math.min(1,distance/102)*Math.PI/2);
            if(w>0 && distance>0){
              const arc=Math.atan2(distance,w);
              const ratio=delta/arc;
              const release=v>0?ease((distance-140)/53):ease((distance-90)/26);
              delta*=release+(1-release)/Math.pow(1+ratio**6,1/6);
            }
            theta=half+Math.sign(v)*delta;
          }
          if(!theta&&!roll)continue;
          const c=Math.cos(theta),sn=Math.sin(theta),d=c*v-sn*w,f=sn*v+c*w;
          result[a.i]=a.sign*(E[0]+u*out[0]+d*down[0]+f*front[0]);
          result[a.i+1]=E[1]+u*out[1]+d*down[1]+f*front[1];
          result[a.i+2]=E[2]+u*out[2]+d*down[2]+f*front[2];
        }
      }
    }
    return {apply};
  }
  return {modes,pose,sample,build,landmarks};
})();
if(typeof module!=='undefined')module.exports=AnatomyMotion;
