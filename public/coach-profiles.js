// Stable local IDs are independent of display names, Hevy template IDs and 3D assets.
// This file is loaded by the React catalogue and the standalone Coach page.
(() => {
'use strict';
const groups=[
['Strength','bench','Bench press (barbell)'],['Legs','back','Squat (barbell)'],['Pull','muscle','Bar muscle-up (strict)'],
['Push','push','Push-up|Diamond push-up|Wide push-up|Incline push-up|Decline push-up|Close-grip push-up|Pseudo planche push-up|Archer push-up (one side)'],
['Push','knees','Knee push-up'],['Push','pike','Pike push-up|Elevated pike push-up'],['Push','inverted','Wall handstand push-up|Handstand push-up'],['Push','dip','Parallel bar dip|Bench dip|Ring dip|Straight bar dip|Weighted dip|Chest dip (weighted)'],
['Pull','pull','Pull-up|Chin-up|Neutral grip pull-up|Assisted pull-up|Weighted pull-up|Commando pull-up|Weighted chin-up'],['Pull','row','Australian pull-up|Ring row|Feet-elevated row'],
['Legs','squat','Bodyweight squat|Sumo squat|Box squat|Pause squat'],['Legs','single','Pistol squat|Assisted pistol squat|Shrimp squat'],['Legs','lunge','Split squat|Bulgarian split squat|Forward lunge|Reverse lunge'],
['Core','raise','Hanging leg raise|Toes to bar|Lying leg raise'],['Core','tuck','Hanging knee raise|Seated knee tuck|Reverse crunch'],['Core','sit','Sit-up|V-up'],['Legs','bridge','Glute bridge|Hip thrust'],
['Holds','plank','Forearm plank|High plank|Side plank|Reverse plank'],['Holds','lever','Front lever|Back lever|Full planche'],['Holds','hand','Handstand|Wall handstand'],['Holds','lsit','L-sit|Hanging L-sit'],['Holds','wall','Wall sit'],['Holds','hang','Dead hang|Active hang'],['Holds','hollow','Hollow body hold']];
const config={bench:['elbow',150,105,''],back:['knee',155,110,''],muscle:['elbow',150,100,''],
push:['elbow',155,105,'Keep the torso steady while lowering and pressing.'],knees:['elbow',150,108,'Keep shoulders, hips and knees in line.'],pike:['elbow',150,110,'Keep hips high through the press.'],inverted:['elbow',150,110,'Include hands and feet in frame.'],dip:['elbow',150,110,'Film your arms and torso, from support to support.'],
pull:['elbow',150,88,'Show the full hang and return. Minimise leg swing.'],row:['elbow',150,100,'Pull and return with the torso steady.'],
squat:['knee',155,110,'Keep both feet in frame.'],single:['knee',150,110,'Face your supporting leg toward the lens.'],lunge:['knee',150,115,'Keep the working leg nearest the lens. Use one side per set.'],
raise:['hip',153,112,'Show the full leg path and keep knees extended.'],tuck:['hip',125,85,'Draw the knees in and return.'],sit:['hip',145,103,'Show your whole torso and legs.'],bridge:['hip',135,160,'Start with hips lowered. Lift and return.'],
plank:['line',0,0,'Hold a straight line. For side plank, face your chest toward the camera.'],lever:['line',0,0,'Hold the body horizontal with arms extended.'],hand:['line',0,0,'Film hands through feet, including the floor.'],lsit:['hip',0,0,'Keep legs extended and near horizontal.'],wall:['knee',0,0,'Show hips, knees and ankles from the side.'],hang:['elbow',0,0,'Keep hands and feet visible.'],hollow:['hip',0,0,'Keep legs and shoulders visible in profile.']};
const motion={
 'Push-up':['push','Show shoulders, elbows and wrists for rep counting. Include hips and legs for alignment feedback.','push-up','Lower','Press'],
 'Bench press (barbell)':['bench','Film from bench height. Shoulders, elbows and wrists are needed. Include the hips and bar for more useful playback.','bench-press','Lower','Press'],
 'Bodyweight squat':['squat','Show hips, knees and ankles from the side. Include your shoulders for more posture context. Start standing. Keep the camera level.','https://www.acefitness.org/resources/everyone/exercise-library/135/bodyweight-squat/','Descend','Stand'],
 'Squat (barbell)':['back','Show hips, knees and ankles from the side. Include your shoulders for more posture context. Start standing. The bar is not tracked.','back-squat','Descend','Stand'],
 'Pull-up':['pull','Show shoulders, elbows and wrists. Include hips and legs to review swing and body position. Bar clearance cannot be verified.','strict-pull-up','Pull','Return'],
 'Bar muscle-up (strict)':['muscle','Start hanging. Allow space above the bar for the press. This estimates transitions, not strictness or bar contact.','strict-bar-muscle-up','Pull','Support'],
 'Forearm plank':['plank','Film from the side. Include your shoulder, elbow, hip and knee. Show your wrist to check arm position and your feet for full-body alignment.','https://www.acefitness.org/resources/everyone/exercise-library/32/front-plank/','Hold','Release']
}

const holdTests={
  plank:(m,margin,armMatches)=>m.line<18+margin&&m.tilt<35+margin&&armMatches,
  lever:(m,margin)=>m.tilt<23+margin&&m.line<18+margin&&m.elbow>145-margin,
  hand:(m,margin)=>m.up&&m.tilt>65-margin&&m.elbow>145-margin&&m.line<22+margin,
  lsit:(m,margin)=>m.leg<25+margin&&m.knee>145-margin&&Math.abs(m.hip-90)<30+margin,
  wall:(m,margin)=>Math.abs(m.knee-90)<25+margin&&m.trunk>60-margin,
  hang:(m,margin)=>m.over&&m.elbow>150-margin&&m.trunk>55-margin,
  hollow:(m,margin)=>m.hip>105-margin&&m.hip<168+margin&&m.tilt<28+margin&&m.knee>145-margin,
};
const joints={
 elbow:[0,1,2], knee:[3,4,5], hip:[0,3,4], line:[0,3,5],
 wall:[0,3,4,5], hang:[0,1,2,3], lever:[0,1,2,3,5], hand:[0,1,2,3,5],
 lsit:[0,3,4,5], hollow:[0,3,4,5]
};
const equipment={
 'Bench press (barbell)':['barbell','bench'],'Squat (barbell)':['barbell'],
 'Assisted pull-up':['bar','band'],'Weighted pull-up':['bar','load'],'Weighted chin-up':['bar','load'],
 'Weighted dip':['parallel bars','load'],'Chest dip (weighted)':['parallel bars','load'],
 'Ring dip':['rings'],'Ring row':['rings'],'Bench dip':['bench'],'Straight bar dip':['bar'],
 'Box squat':['box'],'Bulgarian split squat':['bench'],'Hip thrust':['bench'],
 'Incline push-up':['support'],'Decline push-up':['support'],'Elevated pike push-up':['support'],
 'Wall handstand':['wall'],'Wall handstand push-up':['wall'],'Hanging L-sit':['bar'],
 'Hanging leg raise':['bar'],'Toes to bar':['bar'],'Hanging knee raise':['bar'],
 'Australian pull-up':['low bar'],'Feet-elevated row':['low bar','support']
};
const byFamily={dip:['parallel bars'],pull:['bar'],hang:['bar'],muscle:['bar'],wall:['wall']};
const entries=new Map();
for(const [group,family,names] of groups){
 const [metric,base,peak,guide]=config[family];
 for(const name of names.split('|')){
  if(entries.has(name))throw Error('Duplicate Coach identifier '+name);
  const detail=motion[name],holdTest=holdTests[family];
  const required=name==='Forearm plank'?[0,1,3,5]:joints[family]||joints[metric];
  const camera=name==='Side plank'?'front':'side';
  entries.set(name,Object.freeze({
   id:'local:'+name,name,group,family,metric,base,peak,holdTest,
   movement:holdTest?'hold':family==='muscle'?'sequence':'reps',
   equipment:Object.freeze(equipment[name]||byFamily[family]||[]),
   required:Object.freeze(required),kneeFallback:name==='Forearm plank',
   camera,guide:detail?.[1]||guide,reference:detail?.[2],
   confidence:.52,validation:detail?'experimental':'basic',
   features:Object.freeze(holdTest?['timer','stability','review']:['count','tempo','review']),
   motion:detail?Object.freeze({family,phases:Object.freeze(detail.slice(3))}):undefined
  }));
 }
}
const get=name=>entries.get(name);
const support=name=>get(name)?.validation??'unsupported';
const tracked=Array.from(entries.keys()).filter(name=>get(name).motion);
globalThis.hfCoachProfiles=Object.freeze({groups,config,get,support,tracked:Object.freeze(tracked)});
})();
