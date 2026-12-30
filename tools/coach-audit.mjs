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
