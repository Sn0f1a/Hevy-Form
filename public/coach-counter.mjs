// Inputs are observed side-view angles in degrees and media times in seconds.
// These are experimental detection margins, never prescriptions for technique.
const maxGap = .38;
const evidenceTime = .05;
const patterns = {
  push:   { travel:46, turn:116, phases:['Lower','Press'] },
  bench:  { travel:46, turn:116, phases:['Lower','Press'] },
  squat:  { travel:52, turn:120, phases:['Descend','Stand'] },
  back:   { travel:52, turn:120, phases:['Descend','Stand'] },
  pull:   { travel:58, turn:103, phases:['Pull','Return'] },
};
const basicPhases = {
  pull:['Pull','Return'], row:['Pull','Return'], bridge:['Lift','Lower'],
  raise:['Lift','Lower'], tuck:['Tuck','Return'], sit:['Fold','Return'],
  squat:['Descend','Stand'], single:['Descend','Stand'], lunge:['Descend','Stand'],
};
const median = values => [...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];

// A tracker lives for one recording. Dropping a candidate must never clear
// completed work. The view and cue engine only receive measured intervals.
export function createTracker({key,metric,base,peak,profile}) {
  const pattern = profile && patterns[key];
  const phases = pattern?.phases || basicPhases[key] || ['Lower','Press'];
  const sign = peak > base ? 1 : -1;
  const partials = [];
  let phase='', active=null, origin, previous, prepared=[], lastGood=-Infinity;
  let lastTime=-Infinity;

  function reset(){
    active=null;
    phase='';
    origin=previous=undefined;
    prepared=[];
    lastGood=-Infinity;
  }

  function interrupt(reason='tracking'){
    const interval = active;
    reset();
    if(!base && interval && interval.end-interval.start>=.5){
      interval.reason=reason;
      return interval;
    }
  }

  function startHold(f){
    if(!active)active={start:f.t,at:f.t,extreme:f.m[metric]};
    active.end=f.t;
    phase=active.end-active.start>=.5?'Hold':'Settling';
    f.phase=phase;
  }

  function prepare(f,x){
    if(!f.init){
      prepared=[];
      return;
    }
    prepared=prepared.filter(sample=>f.t-sample.t<=.55);
    prepared.push({t:f.t,x});
    if(f.t-prepared[0].t<evidenceTime)return;
    const center=median(prepared.map(s=>s.x));
    if(Math.abs(x-center)>10)return;
    origin=center;
    phase='Ready';
  }

  // This sequence ends at support, unlike a pull-up which returns to hang.
  function muscleUp(f,x){
    const {t,lift}=f;
    if(!Number.isFinite(lift))return reset();
    if(!active){
      if(x>origin-14)return;
      active={start:previous.t,at:t,extreme:x,steps:[[previous.t,'Pull']]};
      phase='Pull';
    }
    const r=active;
    if(t-r.start>18 || (lift<-.66 && x>150))return reset();
    if(x<r.extreme){r.at=t;r.extreme=x}
    if(phase==='Pull' && x<122 && lift>-.72){
      phase='Transition';r.steps.push([t,phase]);
    }else if(phase==='Transition' && lift>.12){
      phase='Press';r.steps.push([t,phase]);
    }else if(phase==='Press' && lift>.44 && x>145){
      phase='Support';r.support=t;
    }else if(phase==='Support'){
      if(lift<.25 || x<132)phase='Press';
      else if(t-r.support>=.1 && t-r.start>=.45){
        r.steps.push([r.support,'Support']);
        r.end=t;
        reset();
        return r;
      }
    }
  }

  // At low sample rates a true return can span just one measurement.
  // The neighbouring angle must support that observation. Widen the band
  // with elapsed time, capped to prevent bridging a large tracking jump.
  function supportsReturn(r,rest,neighbour){
    const dt=Math.abs(rest.t-neighbour.t);
    const travel=Math.abs(r.extreme-r.origin);
    const allowance=Math.max(11,Math.min(.4*travel,4+10*travel*dt*dt));
    return dt>=evidenceTime && dt<=.24 && Math.abs(rest.x-neighbour.x)<=allowance;
  }

  function finish(r,end){
    active=null;
    phase='Ready';
    prepared=[];
    const travel=sign*(r.extreme-r.origin);
    if(end-r.start<.38 || r.at-r.start<.095 || end-r.at<.07)return;
    const support=r.samples.some(s=>Math.abs(s.t-r.at)>=evidenceTime &&
      Math.abs(s.t-r.at)<=.3 && s.diff>=travel*.58 && (!r.hit || s.credible));
    if(!support)return;
    if(!r.hit){
      if(!r.uncertain && travel>=Math.max(22,r.needed*.45)){
        partials.push({start:r.start,at:r.at,end,angle:r.extreme,travel});
      }
      return;
    }
    return {start:r.start,at:r.at,end,origin:r.origin,extreme:r.extreme,
      path:r.path,side:r.side,travel,uncertain:!!r.uncertain,
      steps:[[r.start,phases[0]],[r.at,phases[1]+' phase begins'],[end,'Return to start']]};
  }

  function cycle(f,x){
    const {t}=f;
    const diff=sign*(x-origin);
    const nearStart=pattern ? diff<=12 : sign*(x-base)<=0;
    const returnPose=nearStart && (!['pull','bench'].includes(key) || !profile || f.lift<-.52);
    if(!active){
      if(f.init){
        prepared=prepared.filter(s=>t-s.t<=.55);
        prepared.push({t,x});
        if(prepared.length>=2 && sign*(x-origin)<0)origin=median(prepared.map(s=>s.x));
      }
      if(pattern ? diff<16 : sign*(x-base)<6)return;
      phase=phases[0];
      const needed=pattern?.travel ?? sign*(peak-origin);
      active={start:previous.t,startLift:previous.lift,origin,needed,at:t,extreme:x,path:f.wrist,side:f.side,samples:[]};
    }
    const r=active;
    if(t-r.start>18)return reset();
    const sample={t,x};
    if(r.rest && (returnPose || supportsReturn(r,r.rest,sample))){
      if(t-r.rest.t<evidenceTime)return;
      const row=finish(r,r.rest.t);
      if(!returnPose)cycle(f,x);
      return row;
    }
    if(returnPose){
      if(supportsReturn(r,sample,previous))return finish(r,t);
      r.rest=sample;
      return;
    }
    r.rest=null;
    if(sign*(x-r.extreme)>0){r.at=t;r.extreme=x;r.path=f.wrist;r.side=f.side}
    const towardTarget=key!=='pull'||!profile||f.lift>-.68;
    const reached=pattern ? diff>=r.needed && x<=pattern.turn : sign*(x-peak)>=0;
    // A pull only needs to reach its highest point once. The adjacent
    // arm measurement must support the bend and some rise from the hang.
    const credible=key!=='pull'||!profile||f.lift>=r.startLift+.09;
    r.samples.push({t,diff,credible});
    if(reached && towardTarget)r.hit=true;
    if(sign*(r.extreme-x)>8)phase=phases[1];
  }

  function observe(f){
    const {t}=f;
    if(!Number.isFinite(t) || t<=lastTime)return;
    lastTime=t;
    const gap=t-lastGood;
    if(base && active && gap>.25)active.uncertain=true;
    const ended=gap>maxGap ? interrupt('tracking') : undefined;
    if(!Number.isFinite(f.m?.[metric]) || f.dispute){
      if(!base)return ended || interrupt('tracking');
      if(!phase)prepared=[];
      if(active){
        active.uncertain=true;
        active.rest=null;
        if(f.dispute && gap>.25)reset();
      }
      return;
    }
    if(!base){
      if(!f.inPosition)return ended || interrupt('position');
      startHold(f);
      lastGood=t;
      return ended;
    }
    const x=f.m[metric];
    let row;
    if(!phase)prepare(f,x);
    else if(key==='muscle')row=muscleUp(f,x);
    else row=cycle(f,x);
    previous={t,x,lift:f.lift};
    lastGood=t;
    f.phase=phase;
    return row;
  }

  return {observe,interrupt,partials,get active(){return active},continuingAt:t=>!!active && t-lastGood<=maxGap};
}

// Integrate only supported time. A stalled video stream may emit no samples
// for seconds, so counting the fraction of detected frames alone overstates it.
export function timeCoverage(frames,duration){
  if(!(duration>0)||!frames.length)return 0;
  let covered=0;
  for(let i=0;i<frames.length;i++){
    const f=frames[i];
    if(!f.m||f.dispute)continue;
    const left=i?Math.min(maxGap,f.t-frames[i-1].t)/2:Math.min(.1,f.t);
    const right=i+1<frames.length?Math.min(maxGap,frames[i+1].t-f.t)/2:Math.min(.1,duration-f.t);
    covered+=Math.max(0,left+right);
  }
  return Math.min(100,Math.round(100*covered/duration));
}

// Span includes intervening breaks. Only accepted hold intervals contribute
// to the timer. Spread describes the visible joint in the longest interval.
export function holdMetrics(rows,frames,metric){
  if(!rows.length)return {span:0,valid:0,longest:0,spread:null,metric};
  const duration=r=>r.end-r.start;
  const best=rows.reduce((a,b)=>duration(a)>=duration(b)?a:b);
  const local=frames.filter(f=>f.t>=best.start&&f.t<=best.end&&f.inPosition&&!f.dispute);
  const sameReference=metric!=='line'||new Set(local.map(f=>f.scope)).size===1;
  const values=local.map(f=>f.m[metric]).filter(Number.isFinite).sort((a,b)=>a-b);
  const percentile=p=>values[Math.floor((values.length-1)*p)];
  return {
    span:rows.at(-1).end-rows[0].start,
    valid:rows.reduce((sum,r)=>sum+duration(r),0),
    longest:duration(best),start:best.start,metric,
    spread:sameReference&&values.length>=8?percentile(.9)-percentile(.1):null,
  };
}
