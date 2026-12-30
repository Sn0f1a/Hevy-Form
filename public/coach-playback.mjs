// Timeline times are always seconds in the original set, including gaps.
export function reviewWindow(t,duration,interval,phase){
  const at=Math.min(duration,Math.max(0,t));
  const inside=interval&&at>=interval.start&&at<=interval.end;
  // Broad context for a turn, tighter bounds for an explicitly selected phase.
  const start=phase?at:inside?Math.max(interval.start,at-2):at-1.25;
  const end=phase?.end??(inside?Math.min(interval.end,at+3):at+1.25);
  return {at,start:Math.max(0,start),end:Math.min(duration,Math.max(end,at+(phase?0:.35)))};
}

export function intervalsFor(rows,partials,hold){
  return rows.map((r,i)=>({...r,label:(hold?'Hold ':'Rep ')+(i+1),index:i}))
    .concat(partials.map((r,i)=>({...r,label:'Partial '+(i+1),partial:true})))
    .sort((a,b)=>a.start-b.start);
}

export function phasesFor(rows){
  const phases=[];
  for(const [index,row] of rows.entries()){
    if(row.uncertain||row.sq&&!row.sq.stable)continue;
    for(const [i,[start,label]] of (row.steps||[]).entries()){
      const end=row.steps[i+1]?.[0]??row.end;
      if(end>start)phases.push({index,start,end,label:label.replace(' phase begins','')});
    }
  }
  return phases;
}

// Binary search avoids scanning hundreds of buttons on every video frame.
export function currentEvent(times,t){
  let lo=0,hi=times.length;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(times[mid]<=t+.001)lo=mid+1;
    else hi=mid;
  }
  return lo-1;
}
