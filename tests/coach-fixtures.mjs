// Replay the same side-view points through the app's actual pose processing.
// Detector, camera, media clock and canvas are the only simulated inputs.
import '../public/coach-profiles.js';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const path='public/motion-v4322.html';
const html=readFileSync(new URL('../'+path,import.meta.url),'utf8');

export async function makeRunner(revision){
  const source=revision?execFileSync('git',['show',revision+':'+path],{encoding:'utf8'}):html;
  const section=(start,end)=>{
    const i=source.indexOf(start),j=source.indexOf(end,i+1);
    if(i<0||j<=i)throw Error('Missing Coach section '+start);
    return source.slice(i,j);
  };
  const engine=source.includes('coach-counter.mjs')?await import('../public/coach-counter.mjs'):null;
  const shared=source.includes('hfCoachProfiles');
  const run=new Function('name','samples','engine',`
    const {createTracker}=engine||{};
    const canvas={width:640,height:480},sample422=()=>true;
    const inference422={},frameW422=640,frameH422=480,middle42=xs=>xs[Math.floor(xs.length/2)];
    let smooth=null,current;
    ${section(shared?'const {groups,config}=':'const groups=[','let group;')}
    ${section('let key,name,metric,base,peak,hold;','function select()').replace('key,name,','key,')}
    ${section('function features(p)','function squatReview(')}
    ${section(shared?'let profile,variant':'const profiles={','function setup41(')}
    ${section('function fresh41()', 'async function init(')}
    ${section('const pointOK=','const inference422=')}
    key=groups.find(g=>g[2].split('|').includes(name))[1];
    [metric,base,peak]=config[key];hold=!base;profile=${shared?"hfCoachProfiles.get(name).motion":"profiles[name]"};mode='upload';
    model={detectForVideo:()=>({landmarks:[current]})};
    reset();fresh41();
    for(const {t,points,p,other} of samples){
      if(points){current=points;detect(t)}
      else feed(t,p,other);
    }
    closeHold();
    return {rows,frames,partials:typeof tracker==='undefined'?[]:tracker?.partials||[]};
  `);
  return (name,samples)=>run(name,samples,engine);
}

const rad=Math.PI/180;
export function pose(angle,kind='push'){
  if(angle===null)return null;
  const half=angle*rad/2,dx=76*Math.cos(half),dy=76*Math.sin(half),y=370-2*dy;
  const push=[[150,y],[150+dx,370-dy],[150,370],[350,(y+370)/2],[450,(y+3*370)/4],[550,370]];
  if(kind==='push')return push;
  if(kind==='bench')return push.map(([x,y])=>[x,480-y]);
  if(kind==='dip'){
    const s=222-2*dy;
    return [[215,s],[215+dx,222-dy],[215,222],[215,s+122],[220,s+190],[230,s+242]];
  }
  if(kind==='pull'){
    const s=55+2*dy;
    return [[215,s],[215+dx,55+dy],[215,55],[215,s+122],[220,s+190],[230,s+242]];
  }
  if(kind==='squat'){
    const bend=(180-angle)*rad;
    const k=[306+95*Math.sin(bend*.4),415-95*Math.cos(bend*.4)];
    const h=[k[0]-95*Math.sin(bend*.6),k[1]-95*Math.cos(bend*.6)];
    return [[h[0]+22,h[1]-125],[h[0]+60,h[1]-96],[h[0]+90,h[1]-80],h,k,[306,415]];
  }
  if(kind==='bridge'){
    const dy=110*Math.cos(half),dx=110*Math.sin(half);
    return [[192,300],[215,330],[260,350],[192+dx,300-dy],[192+2*dx,300],[445,397]];
  }
  if(kind==='plank'||kind==='high'){
    // angle is deviation of the shoulder–hip–ankle line from straight.
    return [[110,180],[110,269],kind==='high'?[110,357]:[198,269],[310,180+200*Math.tan(angle*rad/2)],[410,180],[510,180]];
  }
  throw Error(kind);
}
export function landmarks(p,other=null,confidence=.93){
  const points=[];
  for(const [side,body] of [p,other].entries())body?.forEach(([x,y],j)=>{
    points[[11,13,15,23,25,27][j]+side]={x:x/640,y:y/480,visibility:confidence};
  });
  return points;
}
export function series(angles,kind='push',hz=10){
  return angles.map((angle,i)=>({t:i/hz,p:pose(angle,kind)}));
}
export function cycles(hz,{kind='push',top=170,turn=82,seconds=1.6,reps=2,tracked=true,offset=0}={}){
  const frames=[];
  for(let i=0;i/hz<seconds*reps+1;i++){
    const t=i/hz,x=Math.min(reps,Math.max(0,(t-.5-offset)/seconds));
    const a=top+(turn-top)*(1-Math.cos(2*Math.PI*x))/2,p=pose(a,kind);
    frames.push(tracked?{t,points:landmarks(p)}:{t,p});
  }
  return frames;
}

export const matrix=[
  ['Push-up','push',170,80],
  ['Bench press (barbell)','bench',170,80],
  ['Bodyweight squat','squat',174,86],
  ['Squat (barbell)','squat',172,85],
  ['Pull-up','pull',165,49],
  ['Parallel bar dip','dip',171,86],
  ['Glute bridge','bridge',116,174],
];
