// The app writes a one-use marker on a same-tab Open coach click. A deep link,
// refresh or previously stored preference alone must never open the camera.
export function consumeLaunch(exercise,now=Date.now()){
 try{
  const raw=sessionStorage.getItem('hf-camera-launch');
  sessionStorage.removeItem('hf-camera-launch');
  const marker=JSON.parse(raw);
  return !!exercise&&marker?.exercise===exercise&&now>=marker.at&&now-marker.at<30000;
 }catch{return false}
}

export function rememberLens(facing,deviceId){
 try{
  if(['user','environment'].includes(facing))localStorage.setItem('hf-camera-facing',facing);
 }catch{}
 try{
  if(deviceId)sessionStorage.setItem('hf-camera-device',deviceId);
  else sessionStorage.removeItem('hf-camera-device');
 }catch{}
}

// A lens can disappear on rotation, permission changes or accessory removal.
// Ideal constraints let the browser fall back without another permission prompt.
export function preferredLens(){
 let facing='user',device;
 try{if(localStorage.getItem('hf-camera-facing')==='environment')facing='environment'}catch{}
 try{device=sessionStorage.getItem('hf-camera-device')}catch{}
 return {facingMode:{ideal:facing},...(device?{deviceId:{ideal:device}}:{})};
}

export function cameraAccess({active,open,revoked,denied}){
 let observed,request=0;
 function onChange(){
  if(observed.state!=='granted')revoked();
 }
 function stop(){
  request++;
  observed?.removeEventListener('change',onChange);
  observed=null;
 }
 async function check(auto){
  stop();
  const ticket=request;
  let permission;
  try{permission=await navigator.permissions.query({name:'camera'})}
  catch{return} // Unsupported in some browsers. Keep the manual control.
  if(ticket!==request||!active()||document.hidden)return;
  if(permission.state!=='granted'){
   if(permission.state==='denied')auto?denied():revoked();
   return;
  }
  if(auto)open();
  else{
   observed=permission;
   permission.addEventListener('change',onChange);
  }
 }
 return {stop,check};
}
