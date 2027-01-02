'use strict';
// Only the reviewed movement is available here. The parent owns navigation.
function playExercise({renderer,scene,camera,geometry,material,equipment,deform,bindArm}){
  const mode=location.hash.slice(1);
  if(!AnatomyMotion.isCurl(mode))throw Error('Unknown exercise');
  const spec=AnatomyMotion.modes[mode];
  const get=id=>document.getElementById(id);
  const play=get('play'),scrub=get('scrub'),readout=get('readout');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const uniforms=material.uniforms;
  uniforms.faceStyle.value=4;
  document.querySelector('h1').textContent=spec.label;
  exercisePlayer.dataset.mode=mode;
  let phase=0,previous=null,angle=.42,playing=false,raf=0,drag=null,dirty=true;
  function request(){
    if(!raf)raf=requestAnimationFrame(draw);
  }
  function playback(value){
    playing=value;
    play.textContent=value?'Pause':'Play';
    previous=null;
    request();
  }
  function draw(now){
    raf=0;
    if(playing&&previous!=null){
      phase=(phase+Math.min(now-previous,100)/(spec.seconds*1000))%1;
      dirty=true;
    }
    previous=now;
    if(dirty){
      const pose=AnatomyMotion.sample(mode,phase);
      pose.loaded=true;
      equipment(pose);
      deform(pose);
      scrub.value=Math.round(phase*1000);
      readout.value=Math.round(pose.elbow)+'°';
      scrub.setAttribute('aria-valuetext','Elbow flexion '+readout.value);
      dirty=false;
    }
    camera.position.set(3600*Math.sin(angle),1220,80+3600*Math.cos(angle));
    camera.lookAt(0,1220,80);
    renderer.render(scene,camera);
    notice.hidden=true;
    if(playing)request();
  }
  function resize(){
    const width=frame.clientWidth,height=frame.clientHeight;
    if(!width||!height)return;
    const aspect=width/height,h=Math.max(1270,1120/aspect)/2;
    Object.assign(camera,{top:h,bottom:-h,left:-h*aspect,right:h*aspect});
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    renderer.setSize(width,height,false);
    request();
  }
  function highlight(group){
    const active=get(group).getAttribute('aria-pressed')!=='true';
    for(const id of ['biceps','forearms'])get(id).setAttribute('aria-pressed',String(active&&id===group));
    bindArm(geometry,group);
    uniforms.armGroup.value=active?AnatomyArm.groups[group].shader:0;
    uniforms.highlight.value.set(1,1,group==='forearms'?1:0);
    request();
  }
  for(const id of ['biceps','forearms'])get(id).onclick=()=>highlight(id);
  highlight(mode==='curl'?'biceps':'forearms');
  play.onclick=()=>playback(!playing);
  scrub.oninput=()=>{
    playback(false);
    phase=Number(scrub.value)/1000;
    dirty=true;
  };
  get('reset').onclick=()=>{angle=.42;request()};
  frame.onpointerdown=e=>{
    if(!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,angle};
    frame.setPointerCapture(e.pointerId);
  };
  frame.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    angle=drag.angle-(e.clientX-drag.x)*Math.PI/frame.clientWidth;
    request();
  };
  frame.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
  frame.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    angle+=(e.key==='ArrowRight'?1:-1)*Math.PI/12;
    request();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)playback(false)});
  reduced.addEventListener('change',()=>{if(reduced.matches)playback(false)});
  new ResizeObserver(resize).observe(frame);
  resize();
  playback(!reduced.matches);
}
