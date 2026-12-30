const guides42={
 push:{action:'Brace your stomach and gently tighten your glutes before lowering. Let your chest and hips rise together.',why:'A steadier body position makes it easier to repeat the intended press.',limit:'Chest-to-floor distance, grip and shoulder comfort cannot be verified from body points.'},
 knees:{action:'Keep the line from your shoulders to your knees steady as you lower and press.',why:'A repeatable body position makes each press easier to compare.',limit:'The camera cannot verify your contact with the floor.'},
 pike:{action:'Set a comfortable hip height and keep it steady. Lower and press without repeatedly changing the shape of your body.',why:'A consistent setup helps you compare the pressing range between reps.',limit:'Hip height depends on your proportions and variation; there is no single correct angle.'},
 inverted:{action:'Move slowly through a range you can control. Review the head, hands and torso in the playback before progressing.',why:'A repeatable path makes the next set easier to assess.',limit:'Balance, assistance, surface contact and head clearance are not verified.'},
 dip:{action:'Use the same comfortable torso position on each repetition. Pause at the top if you need to reset.',why:'A consistent torso position helps you repeat the intended dip variation.',limit:'Grip, shoulder comfort and bar or bench contact cannot be verified.'},
 pull:{action:'Begin each rep from a controlled hang and pull without deliberately building swing. Lower under control.',why:'A consistent starting position makes consecutive pulls comparable.',limit:'Chin clearance, grip and leg swing outside the frame cannot be verified.'},
 row:{action:'Set a repeatable body position before pulling. Keep the torso steady while bringing yourself toward the handles.',why:'Maintaining the setup makes it easier to compare the range between reps.',limit:'The camera cannot confirm chest-to-bar contact or support position.'},
 squat:{action:'Use a comfortable, repeatable depth. Keep your feet stable and rise smoothly from the bottom.',why:'Repeating the same position helps you compare your squat across the set.',limit:'This side view cannot confirm knee tracking across the toes, balance or exact squat depth.'},
 back:{action:'Set your stance before the lift. Aim for a comfortable, repeatable depth and a steady ascent.',why:'Consistency helps you compare your repetitions at the same load.',limit:'The actual bar position, foot pressure, front-view knee alignment and precise depth are not measured.'},
 single:{action:'Use a range where you can stay balanced and smoothly return to the start.',why:'A steady repetition makes your range easier to compare.',limit:'Balance and load on the working foot cannot be verified.'},
 lunge:{action:'Reset your stance between reps if needed. Lower and rise at a pace you can control.',why:'Keeping the setup consistent helps you compare the working side.',limit:'Foot pressure and front-view alignment are not measured.'},
 bench:{action:'In a comfortable warm-up set, practise repeating your lowering position and press smoothly from there. Use appropriate safeties or a spotter.',why:'A steady setup and repeatable path make each press easier to compare.',limit:'The wrist is only a proxy for the bar. Grip, bar contact, arch, leg drive and safety cannot be confirmed.'},
 muscle:{action:'Review the high pull, transition and press in slow motion. Practise a controlled transition with suitable assistance if needed.',why:'Separating these phases helps you locate where the sequence changes.',limit:'Bar contact, strict versus kipping technique, grip and control on the return are not verified.'},
 plank:{action:'Hold a comfortable position with your shoulders, hips and feet aligned. Reset when you can no longer maintain the position.',why:'A repeatable body position makes the hold easier to compare.',limit:'Breathing, abdominal tension and pain cannot be measured from the camera.'},
 raise:{action:'Start from a steady position and raise your legs through a range you can control.',why:'A consistent start makes the movement easier to compare.',limit:'The camera cannot verify assistance, grip or abdominal tension.'},
 tuck:{action:'Keep the movement deliberate as you draw your knees in and return.',why:'A steady pace makes consecutive movements comparable.',limit:'The camera cannot measure muscle tension or support.'},
 sit:{action:'Use a range and pace you can comfortably repeat, without rushing the return.',why:'Compare the same start and end position across reps.',limit:'Muscle tension and spinal loading cannot be determined.'},
 bridge:{action:'Lift smoothly, pause briefly at a comfortable top position and lower under control.',why:'A steady top position helps you compare each repetition.',limit:'Foot pressure, muscle activation and external load are not assessed.'},
 lever:{action:'Use a progression you can hold under control. Try to repeat the same body position.',why:'A consistent shape makes hold duration comparable.',limit:'Grip, assistance, contact and exact force are not measured.'},
 hand:{action:'Use a safe progression and review your balance and body line in the video.',why:'Repeating a stable setup makes comparisons more useful.',limit:'Balance and hand pressure cannot be verified.'},
 lsit:{action:'Keep the chosen leg position steady and reset when it changes.',why:'A consistent position makes hold duration comparable.',limit:'Hand support and muscular tension cannot be measured.'},
 wall:{action:'Repeat the same foot placement and hold at a comfortable depth.',why:'This makes your holds comparable.',limit:'Wall contact and foot pressure cannot be verified.'},
 hang:{action:'Review your start position and aim for a controlled, repeatable hold.',why:'Consistent setup makes hold duration comparable.',limit:'Grip security and shoulder tension cannot be measured.'},
 hollow:{action:'Choose a manageable body position and try to hold it steadily.',why:'Consistency makes the duration easier to compare.',limit:'Back contact with the floor and abdominal tension cannot be measured.'}
}
const issueGuides42={
 hip_low:{title:'Keep your hips from dropping',why:'Your hips moved below the visible body line. That changes the position you are pressing or holding from.',action:'Gently brace your stomach and glutes before starting. Let your hips follow your shoulders. Keep the movement comfortable.'},
 hip_high:{title:'Keep your hips level with your torso',why:'Your hips rose above the visible body line during the movement.',action:'Bring your hips down slightly and keep your torso steady. Try one slow repetition before continuing.'},
 alignment:{title:'Keep your body position steady',why:'The alignment of the visible body segments changed during the movement.',action:'Set a comfortable starting position and move your shoulders and hips together.'}
}

const percent=(n,total)=>Math.round(n*100/Math.max(1,total));
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const span=values=>Math.max(...values)-Math.min(...values);
const seconds=value=>value.toFixed(1)+' s';
const degrees=value=>Math.round(value)+'°';

// Require a continuous run of matching observations. Do not join small
// observations across a different cue, an occlusion or the end of a rep.
function alignment(rows,frames,hold){
  const found=new Map();
  for(const [index,row] of rows.entries()){
    if(row.uncertain)continue;
    const end=row.end+(hold && row.reason==='position' ? .75 : 0);
    const local=frames.filter(f=>f.t>=row.start&&f.t<=end);
    let streak=[];
    for(const f of local){
      if(f.t>row.end&&(!f.m||f.dispute||f.inPosition))break;
      if(!f.issue||!f.scope||f.dispute){streak=[];continue}
      const prior=streak.at(-1);
      if(prior&&(prior.issue!==f.issue||f.scope!==prior.scope||f.side!==prior.side||f.t-prior.t>.23))streak=[];
      streak.push(f);
      if(streak.length<3||f.t-streak[0].t<.24||(!hold&&streak.length<local.length*.22))continue;
      if(!found.has(f.issue))found.set(f.issue,new Map());
      const matches=found.get(f.issue);
      if(streak.length>(matches.get(index)?.length||0))matches.set(index,streak.slice());
    }
  }
  const selected=[...found].sort((a,b)=>b[1].size-a[1].size)[0];
  if(!selected)return;
  const [id,matches]=selected;
  const [idx,run]=[...matches].sort((a,b)=>b[1].length-a[1].length)[0];
  const sample=run[Math.floor(run.length/2)];
  const detail=issueGuides42[id];
  return {focus:detail.title,action:detail.action,moment:sample.t,
    why:(hold?'During the hold, ':('On rep '+(idx+1)+', '))+detail.why[0].toLowerCase()+detail.why.slice(1)+
      (sample.scope==='body'?'':' The lower reference point was the knee because the ankle was out of view.'),
    evidence:{type:'alignment',issue:id,time:sample.t,frames:run.length,scope:sample.scope,
      reps:[...matches.keys()].map(i=>i+1)}};
}

export function comparablePaths(rows){
  return rows.length>0&&rows[0].side!=null&&rows.every(r=>
    !r.uncertain&&r.side===rows[0].side&&Number.isFinite(r.path));
}

function changeAcrossSet(key,metric,rows,guide){
  if(rows.length<3||key==='muscle')return;
  // Compare actual examples nearest each group's median. The timestamp
  // always refers to the same repetition as the reported measurement.
  const n=Math.floor(rows.length/3);
  const representative=(group,value)=>[...group].sort((a,b)=>value(a)-value(b))[Math.floor(n/2)];
  const examples=value=>{
    const a=representative(rows.slice(0,n),value),b=representative(rows.slice(-n),value);
    return {early:value(a),late:value(b),from:rows.indexOf(a)+1,to:rows.indexOf(b)+1,time:b.at};
  };
  if(rows.every(r=>Number.isFinite(r.travel))){
    const change=examples(r=>r.travel);
    const {early,late,from,to,time}=change;
    if(Math.abs(late-early)>15)return {
      focus:'Check the change in range',moment:time,
      why:'The estimated '+metric+' movement changed from '+degrees(early)+' on rep '+from+' to '+degrees(late)+' on rep '+to+'. A change in the starting position can also affect this.',
      action:'Compare those two turns at half speed. If you wanted the same range, start each rep from the same comfortable position.',
      evidence:{type:'range-change',...change}};
  }
  if(key==='bench'&&comparablePaths(rows)){
    const paths=rows.map(r=>r.path),variation=span(paths);
    if(variation>.22){
      const center=median(paths);
      const idx=paths.reduce((j,v,i)=>Math.abs(v-center)>Math.abs(paths[j]-center)?i:j,0);
      return {focus:'Compare the wrist path',moment:rows[idx].at,
        why:'On rep '+(idx+1)+', the wrist turned at a different position relative to the shoulder. The camera tracks your wrist and cannot confirm the bar path.',
        action:guide.action,evidence:{type:'wrist-path',variation,time:rows[idx].at}};
    }
  }
  const phase={pull:'pull',bench:'press',push:'press',squat:'ascent',back:'ascent'}[key];
  if(phase){
    const change=examples(r=>key==='pull'?r.at-r.start:r.end-r.at);
    const {early,late,from,to,time}=change;
    if(early>.1&&late>early*1.5&&late-early>.25)return {
      focus:'Review the slower '+phase,moment:time,
      why:'The '+phase+' took '+seconds(early)+' on rep '+from+' and '+seconds(late)+' on rep '+to+'. Pausing at the turn can affect this time.',
      action:'Compare both reps at half speed. If you intended a steady pace, repeat the same pause before each '+phase+'.',
      evidence:{type:'lifting-phase',...change}};
  }
  const change=examples(r=>r.end-r.start);
  const {early,late,from,to,time}=change;
  if((late>early*1.35||late<early*.7)&&Math.abs(late-early)>.25)return {
    focus:'Compare your pace',moment:time,
    why:'Rep '+from+' took '+seconds(early)+'. Rep '+to+' took '+seconds(late)+'. The change may be intentional.',
    action:'Compare the two turns. If you wanted a steady rhythm, try the same count in each direction.',
    evidence:{type:'timing',...change}};
}

// One prioritised coaching observation. Measurement quality takes precedence
// over comparison. None of these heuristics certify form or diagnose injury.
export function coachFeedback({key,metric,rows,frames,partials=[],timing,coverage,demo}){
  const guide=guides42[key]||{action:'Repeat the movement at a comfortable, controlled pace.',why:'Consistent movement makes comparison easier.',limit:'Only visible movement is assessed.'};
  const good=frames.filter(f=>f.m&&!f.dispute);
  const partial=percent(good.filter(f=>f.cropped).length,good.length);
  const completeLine=percent(good.filter(f=>f.scope==='body').length,good.length);
  const result={headline:'',good:'',focus:'',why:'',action:guide.action,moment:null,limits:[],evidence:[],partial,completeLine};
  const use=({evidence,...fields})=>{
    if(evidence)result.evidence.push(evidence);
    return Object.assign(result,fields);
  };
  if(demo)result.limits.push('Simulated landmarks for demonstration.');
  if(partial>=20){
    const line=['push','plank','row'].includes(key)&&completeLine<70;
    result.limits.push(line?'Full shoulder-to-ankle alignment was not visible throughout.':'Some joints were out of view. Only visible movement was assessed.');
  }
  result.limits.push(guide.limit);
  if(key==='plank'&&good.some(f=>!Number.isFinite(f.m.elbow)))
    result.limits.push('The elbow angle was not always visible. Those frames only describe the body line.');
  if(key==='plank'&&coverage>=70&&!rows.length&&good.length>=5&&good.filter(f=>f.armMismatch).length>=.7*good.length){
    return use({limited:true,headline:'Check the plank variation.',good:'I could see your body line and arm position.',
      focus:'Check your setup',why:'Your visible elbow angle differed from the selected plank for most of this clip.',
      action:'Check whether you selected a high plank or a forearm plank. Film from the side with your wrist and elbow visible.'});
  }
  const reliable=rows.filter(r=>!r.uncertain&&(!r.sq||r.sq.stable));
  if(coverage<70||(rows.length&&!reliable.length)||(!rows.length&&!partials.length)){
    const missing=coverage<70 || rows.length>0;
    return use({limited:true,headline:missing?'Only part of this set was clear.':'No complete movement was confirmed.',
      good:missing?'Tracking was too intermittent for a technique comparison.':'I could follow the visible joints but could not confirm the selected movement.',
      focus:missing?'Keep the movement in view':'Check the starting position',
      why:missing?'Missing or conflicting joint positions can change both timing and range.':'The camera needs a clear start and enough of the selected movement to measure it.',
      action:missing?'Use a fixed side view. Include the moving joints throughout the clip.':
        timing?'Settle into the position and hold it steady with the required joints in view.':'Show a brief pause at the start and the complete movement. Check the exercise selection.'});
  }
  const issue=alignment(rows,frames,!!timing);
  if(timing){
    const label=metric==='line'?'body bend':metric+' angle';
    result.headline='Your longest continuous hold was '+seconds(timing.longest)+'.';
    result.good='You held the tracked position for '+seconds(timing.valid)+' in total.'+
      (timing.spread!==null?' The middle 80% of '+label+' readings spanned '+degrees(timing.spread)+' in the longest hold.':'');
    if(issue)return use(issue);
    const stop=rows.find(r=>r.reason&&r.reason!=='finish');
    if(stop){
      const lost=stop.reason!=='position';
      return use({focus:lost?'Check where tracking stopped':'Review the end of the hold',moment:stop.end,
        why:lost?'The camera lost a reliable view. Time after that point was excluded until the position was visible again.':'The measured position moved outside the tracking window. This may also be an intentional release.',
        action:lost?'Keep the camera still and leave space around the moving joints.':guide.action,
        evidence:{type:'hold-break',reason:stop.reason,time:stop.end}});
    }
    return use({focus:'Review your starting position',why:guide.why,moment:timing.start,
      evidence:{type:'longest-hold',time:timing.start,seconds:timing.longest}});
  }
  const interrupted=reliable.length!==rows.length;
  if(interrupted)result.limits.unshift('Tracking was interrupted during a rep. Set-wide comparisons are limited.');
  const times=reliable.map(r=>r.end-r.start),angles=reliable.map(r=>r.extreme);
  const consistent=times.length>=3&&!interrupted;
  const steady=consistent&&span(times)<=Math.max(.25,median(times)*.2);
  if(steady){
    const low=seconds(Math.min(...times)),high=seconds(Math.max(...times));
    result.good=low===high?'Each counted rep took about '+low+'.':'Your rep times stayed between '+low+' and '+high+'.';
  }
  else if(consistent&&span(angles)<=10&&key!=='muscle')result.good='Your '+metric+' angle at the turn stayed close to '+degrees(median(angles))+'.';
  else if(key==='muscle')result.good='I could follow the pull, transition and press into support.';
  else if(reliable.length)result.good='You returned to the starting position in the measured movement.';
  else result.good='I could follow the outward movement and return.';
  if(['push','row'].includes(key)&&!issue&&reliable.length){
    const visible=good.filter(f=>reliable.some(r=>r.start<=f.t&&f.t<=r.end));
    const aligned=visible.filter(f=>f.scope==='body'&&f.m.line<=18);
    if(visible.length>=10&&aligned.length>=.85*visible.length)result.good+=' Your shoulders, hips and ankles stayed close to one line in most of those frames.';
  }
  if(issue){
    const reps=issue.evidence.reps;
    return use({...issue,headline:reps.length===1?'Your body line changed on rep '+reps[0]+'.':'Your body line changed on '+reps.length+' reps.'});
  }
  if(partials.length){
    const first=partials[0],count=partials.length;
    const comparison=reliable.map(r=>r.travel).filter(Number.isFinite);
    const reference=median(comparison);
    const shorter=comparison.length>=2&&reference>first.travel+10;
    return use({headline:shorter?'Some movements had a shorter range.':'Review the possible partials.',
      focus:'Check the first uncounted turn',moment:first.at,
      why:'The '+metric+' moved about '+degrees(first.travel)+(shorter?', compared with '+degrees(reference)+' on a typical counted rep':'')+'. '+count+(count===1?' movement fell':' movements fell')+' outside the counting pattern.',
      action:'Replay the turn. If the shorter range was intentional, keep it. Otherwise, compare your start and finish before changing your range.',
      evidence:{type:'partial',time:first.at,travel:first.travel,reference:shorter?reference:null,count}});
  }
  const change=!interrupted&&changeAcrossSet(key,metric,rows,guide);
  if(change){
    const headlines={'range-change':'Your range changed across the set.','wrist-path':'Your wrist position varied at the turn.',
      'lifting-phase':'The lifting phase took longer later in the set.',timing:'Your pace changed across the set.'};
    return use({...change,headline:headlines[change.evidence.type]});
  }
  if(key==='muscle'){
    const moment=reliable[0].steps.find(s=>s[1]==='Transition')?.[0]??reliable[0].at;
    return use({headline:'Pull to support',focus:'Review the transition',why:guide.why,moment,
      evidence:{type:'transition',time:moment}});
  }
  return use({headline:steady?'You kept a consistent pace.':'Review the turn and return.',
    focus:'Review the turning position',why:guide.why,moment:reliable[0].at,
    evidence:{type:'turn',time:reliable[0].at,angle:reliable[0].extreme}});
}
