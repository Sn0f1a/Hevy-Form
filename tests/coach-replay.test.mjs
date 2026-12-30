// Feed synthetic side-view landmarks into the shipped post-tracking counter.
// This exercises angle extraction and phase logic, not MediaPipe or cue quality.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/motion-v4322.html',import.meta.url),'utf8');
function section(start,end){
  const i=html.indexOf(start),j=html.indexOf(end,i+1);
  assert.ok(i>=0&&j>i,start);
  return html.slice(i,j);
}
const counter=new Function('samples',`
  const key='push',metric='elbow',hold=false,mode='analysis',canvas={width:640,height:480};
  const profile=[null,null,null,'Lower','Press'],frames=[],rows=[];
  let active=null,stage41='',prep=[],origin=null,seen=0,last41=-100,last=-10,armed=false,side=null;
  function issues42(){} // isolate feedback from counting
  ${section('const deg=', '\n')}
  ${section('function features(p)', 'function shape(')}
  ${section('function reset(){','function feed(')}
  ${section('const pointOK=', 'function placement42(')}
  ${section('const median41=', 'const inference422=')}
  for(const [t,p] of samples)motion41(t,p,null,null,null);
  return rows;
`);
function pose(angle){
  if(angle===null)return null;
  const half=angle*Math.PI/360,dy=76*Math.sin(half),y=370-2*dy;
  return [[150,y],[150+76*Math.cos(half),370-dy],[150,370],
    [350,(y+370)/2],[450,(y+3*370)/4],[550,370]];
}
const start=[170,170,170],rep=[148,125,105,90,90,110,132,150,166,170];
const replay=angles=>counter(angles.map((a,i)=>[i/10,pose(a)]));
test('Coach replay: two cycles, pauses and a shallow preparation',()=>{
  const rows=replay([...start,160,169,...rep,...Array(24).fill(170),...rep]);
  assert.equal(rows.length,2);
  assert.ok(rows.every(r=>r.start<r.at&&r.at<r.end));
  assert.ok(rows[0].end<rows[1].start);
});
test('Coach replay: partial, missing start, brief dropout and lost tracking',()=>{
  assert.equal(replay([...start,148,140,132,140,150,166]).length,0);
  assert.equal(replay(rep.slice(2)).length,0);
  const gap=n=>replay([...start,...rep.slice(0,5),...Array(n).fill(null),...rep.slice(5)]);
  assert.equal(gap(1).length,1);
  assert.equal(gap(6).length,0);
});
