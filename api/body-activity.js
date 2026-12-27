import {getAuthenticatedUser,getAccessToken} from '../lib/hevy-api.js';

// This additive, read-only endpoint uses the same session and refreshed access
// token as the existing exercise library. No extra storage or scopes.
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='GET')return res.status(405).json({error:'GET only'});
  const kind=req.query?.kind,page=Number(req.query?.page??1);
  if(!['templates','workouts'].includes(kind)||!Number.isSafeInteger(page)||page<1||page>500)return res.status(400).json({error:'Invalid request'});
  try{
    const user=await getAuthenticatedUser(req);
    if(!user)return res.status(401).json({error:'Sign in again'});
    const token=await getAccessToken(user);
    const isTemplate=kind==='templates';
    const response=await fetch('https://api.hevyapp.com/v1/'+(isTemplate?'exercise_templates':'workouts')+'?page='+page+'&pageSize='+(isTemplate?100:10),{
      headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(9000)
    });
    if(!response.ok)return res.status([401,403,429].includes(response.status)?response.status:502).json({error:'Hevy data unavailable'});
    const x=await response.json(),items=x[isTemplate?'exercise_templates':'workouts'],pages=x.page_count;
    if(!Array.isArray(items)||!Number.isInteger(pages)||pages<0)throw Error('Invalid data');
    return res.json({pages,items:isTemplate?items.map(t=>({id:String(t.id),primary:t.primary_muscle_group,secondary:Array.isArray(t.secondary_muscle_groups)?t.secondary_muscle_groups:[]})):
      items.map(w=>({id:String(w.id),date:w.end_time||w.start_time,exercises:(w.exercises||[]).map(e=>({id:String(e.exercise_template_id||''),name:String(e.title||''),sets:(e.sets||[]).filter(s=>s.type!=='warmup'&&(Number(s.reps)>0||Number(s.duration_seconds)>0||Number(s.distance_meters)>0)).length}))}))});
  }catch(e){return res.status([401,403,409,429,503].includes(e?.status)?e.status:502).json({error:'Activity unavailable'})}
}
