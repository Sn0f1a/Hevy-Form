'use strict';
// Surface study only. Rest-space envelopes fit the anterior upper arm in
// sculpt.py. Muscle IDs follow tools/anatomy-next/muscles.json.
const AnatomyBiceps={
  ids:[5,6],
  // Both halves of the body share the same medial/lateral convention.
  // Each head tapers distally towards the common tendon. Stop above
  // the crease and below the covering portion of the deltoid.
  weights(rest){
    const map=new Float32Array(2*rest.length/3).fill(-1);
    for(let i=0,k=0;i<rest.length;i+=3,k+=2){
      const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2];
      if(y<1150||y>1380||x<175||x>340||z<0)continue;
      const t=(y-1170)/172;
      const centre=304-69*t;
      const side=x-centre;
      const depth=(z-14)/27;
      const width=15+11*Math.sin(Math.PI*t);
      const split=9+14*t;
      const long=1-((side-split)/width)**2-((t-.495)/.494)**2;
      const short=1-((side+split)/(width*.97))**2-((t-.53)/.531)**2;
      map[k]=Math.max(-1,Math.min(long,depth,side/12));
      map[k+1]=Math.max(-1,Math.min(short,depth,-side/12));
    }
    return map;
  },
  pick(uv){
    if(!uv||Math.max(uv.x,uv.y)<.05)return null;
    return this.ids[uv.x>uv.y?0:1];
  }
};
if(typeof module!=='undefined')module.exports=AnatomyBiceps;
