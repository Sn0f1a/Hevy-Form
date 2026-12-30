import {getAuthenticatedUser,getAccessToken} from '../lib/hevy-api.js';
import {summarizeWorkout,originalNote} from '../lib/hevy-recovery.js';

// This additive, read-only endpoint uses the same session and refreshed access
// token as the existing exercise library. No extra storage or scopes.
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='GET')return res.status(405).json({error:'GET only'});
  const kind=req.query?.kind,page=Number(req.query?.page??1);
  if(!['templates','workouts','note'].includes(kind)||!Number.isSafeInteger(page)||page<1||page>500)return res.status(400).json({error:'Invalid request'});
  try{
    const user=await getAuthenticatedUser(req,res);
    if(!user)return res.status(401).json({error:'Sign in again'});
    const token=await getAccessToken(user);
    const isTemplate=kind==='templates';
    const response=await fetch('https://api.hevyapp.com/v1/'+(isTemplate?'exercise_templates':'workouts')+'?page='+page+'&pageSize='+(isTemplate?100:10),{
      headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(9000)
    });
    if(!response.ok)return res.status([401,403,429].includes(response.status)?response.status:502).json({error:'Hevy data unavailable'});
    const x=await response.json(),items=x[isTemplate?'exercise_templates':'workouts'],pages=x.page_count;
    if(!Array.isArray(items)||!Number.isInteger(pages)||pages<0)throw Error('Invalid data');
    if(kind==='note'){
      const {id,template,index}=req.query;
      if(typeof id!=='string'||typeof template!=='string'||!/^\d{1,4}$/.test(String(index)))return res.status(400).json({error:'Invalid selection'});
      const text=originalNote(items,id,Number(index),template);
      return text?res.json({text}):res.status(404).json({error:'Refresh history'});
    }
    // Reuse the same Hevy page for the five expandable workout cards.
    // Only numeric set fields cross this boundary. Notes stay on demand.
    const recent=!isTemplate&&page===1?items.slice(0,5).map(w=>({
      id:String(w.id),title:String(w.title||'Workout').slice(0,160),date:w.start_time||w.end_time,
      exercises:(w.exercises||[]).map(e=>({
        name:String(e.title||'').slice(0,160),
        sets:(e.sets||[]).map(s=>[s.weight_kg,s.reps,s.duration_seconds,s.distance_meters]
          .map(value=>Number.isFinite(value)?value:null))
      }))
    })):undefined;
    return res.json({pages,recent,items:isTemplate?items.map(t=>({id:String(t.id),primary:t.primary_muscle_group,secondary:Array.isArray(t.secondary_muscle_groups)?t.secondary_muscle_groups:[]})):
      items.map(w=>({...summarizeWorkout(w),page}))});
  }catch(e){return res.status([401,403,409,429,503].includes(e?.status)?e.status:502).json({error:'Activity unavailable'})}
}
