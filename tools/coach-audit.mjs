// Run from the repository root. Optional argument for a pre-counter reference.
import {makeRunner,matrix,cycles,series,pose,landmarks} from '../tests/coach-fixtures.mjs';
const run=await makeRunner(process.argv[2]);
let passed=0,total=0;
const rates=[5,6,8,10,12,15,24,30];
for(const [name,kind,top,turn] of matrix){
  const hits=[];
  for(const hz of rates){
    let n=0;
    for(const seconds of [.95,1.35,2.4])for(const offset of [0,.45/hz,.84/hz]){
      const {rows}=run(name,cycles(hz,{seconds,offset,kind,top,turn}));
      total++;
      if(rows.length===2){n++;passed++}
    }
    hits.push(n);
  }
  console.log(name,hits.join(' '));
}
console.log('Two cycles, correct sequences at',rates.join('/'),'Hz:',passed,'/',total);
function example(title,name,frames){
 const {rows,partials}=run(name,frames);
 console.log(title,'completed',rows.length,'partial',partials.length,'seconds',rows.map(r=>(r.end-r.start).toFixed(2)).join(','));
}
const start=[170,170,170],rep=[148,125,105,90,90,110,132,150,166,170];
example('Shallow squat','Bodyweight squat',cycles(12,{kind:'squat',turn:134,reps:1}));
example('One outlier','Push-up',series([...start,148,142,140,65,136,140,152,168,170]));
example('False return','Push-up',series([...start,...rep.slice(0,7),167,...rep]));
example('Lost camera','Push-up',series([...start,...rep.slice(0,4),...Array(5).fill(null),...rep.slice(4)]));
example('Disagreement','Push-up',series([...start,...rep]).map(f=>({...f,other:pose(170)})));
example('Missing landmarks','Push-up',cycles(12).map(f=>({...f,points:f.points.map(q=>({...q,visibility:.29}))})));
example('Short gap','Forearm plank',series([...Array(11).fill(0),null,null,...Array(11).fill(0)],'plank'));
example('Low confidence','Forearm plank',Array.from({length:24},(_,i)=>({t:i/10,points:landmarks(pose(0,'plank'),null,.15)})));

// Additional robustness probe. The sequence lengths, mirror direction, noise
// and per-frame cadence vary. These synthetic values are not detector data.
let seed=35791;
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)*2-1;
let matched=0,all=0;
for(const [name,kind,top,turn] of matrix){
  const misses=[];
  for(const hz of [6,9,13,19,25]){
    for(const mirror of [false,true]){
      const periods=[1.49,2.13,1.22];
      let t=0;
      const samples=[];
      const perturb=p=>p.map(([x,y])=>[(mirror?640-x:x)+noise()*1.8,y+noise()*1.8]);
      for(const seconds of periods){
        const begin=t+.41;
        while(t<begin+seconds){
          const q=Math.max(0,(t-begin)/seconds);
          const p=pose(top+(turn-top)*(1-Math.cos(2*Math.PI*q))/2,kind);
          samples.push({t,points:landmarks(perturb(p),perturb(p))});
          t+=(1+noise()*.14)/hz;
        }
      }
      for(let j=0;j<hz/2;j++){
        const p=pose(top,kind);
        samples.push({t,points:landmarks(perturb(p),perturb(p))});
        t+=1/hz;
      }
      const result=run(name,samples);
      if(result.rows.length===3&&result.partials.length===0)matched++;
      else misses.push({hz,mirror,reps:result.rows.length,partials:result.partials.length});
      all++;
    }
  }
  if(misses.length)console.log(name,misses);
}
console.log('Three cycles with position noise and cadence jitter, correct counts:',matched,'/',all);
