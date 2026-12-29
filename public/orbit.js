// Orbit a single viewer. Only a pointer that stayed alone and inside its
// original tap radius for the entire gesture is eligible for selection.
(function(root){
  function orbit(canvas,actions){
    const points=new Map();
    let dragging=false,multiple=false,velocity=0;
    const pair=()=>{
      const [a,b]=points.values();
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
    };
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      if(!points.size){dragging=multiple=false;velocity=0}
      else multiple=true;
      canvas.setPointerCapture(e.pointerId);
      points.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,
        t:e.timeStamp,r:e.pointerType==='touch'?9:5});
      actions.clear();
    };
    canvas.onpointermove=e=>{
      const p=points.get(e.pointerId);
      if(!p){
        if(!points.size&&e.pointerType!=='touch')actions.hover(e);
        return;
      }
      const before=points.size===2?pair():null;
      const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=Math.max(8,e.timeStamp-p.t);
      p.x=e.clientX;p.y=e.clientY;p.t=e.timeStamp;
      if(before){
        const after=pair();
        actions.pinch(before.d>12&&after.d>12?after.d/before.d:1,after.x-before.x,after.y-before.y);
      }else if(!multiple){
        if(!dragging&&Math.hypot(p.x-p.startX,p.y-p.startY)<p.r)return;
        dragging=true;
        velocity=velocity*.4+.6*dx/dt;
        actions.rotate(dx,dy);
      }
    };
    function finish(e,cancel){
      const p=points.get(e.pointerId);
      if(!p)return;
      points.delete(e.pointerId);
      actions.clear();
      if(cancel||multiple)return;
      if(dragging){
        if(e.timeStamp-p.t<70)actions.coast(Math.max(-1.25,Math.min(1.25,velocity)));
      }else if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<p.r){
        actions.tap(e);
      }
    }
    canvas.onpointerup=e=>finish(e,false);
    canvas.onlostpointercapture=canvas.onpointercancel=e=>finish(e,true);
    canvas.onpointerleave=e=>{if(e.pointerType!=='touch')actions.clear()};
    return ()=>{points.clear();actions.clear()};
  }
  root.hfOrbit=orbit;
})(typeof window==='undefined'?globalThis:window);
