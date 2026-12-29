import {getAuthenticatedUser,getAccessToken} from '../lib/hevy-api.js';

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='GET') return res.status(405).json({error:'GET only'});
  const page=Number(req.query?.page??1);
  if(!Number.isSafeInteger(page)||page<1||page>500) return res.status(400).json({error:'Invalid page'});
  try {
    const userId=await getAuthenticatedUser(req,res);
    if(!userId) return res.status(401).json({error:'Sign in again'});
    const token=await getAccessToken(userId);
    const response=await fetch('https://api.hevyapp.com/v1/exercise_templates?page='+page+'&pageSize=100',{
      headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(9000)
    });
    if(!response.ok) return res.status([401,403,429].includes(response.status)?response.status:502).json({error:'Library unavailable'});
    const {exercise_templates:items,page_count:pages}=await response.json();
    if(!Array.isArray(items)||!Number.isInteger(pages)||pages>500||pages<0) throw Error();
    return res.json({pages,items:items.map(x=>({id:String(x.id),title:x.title,muscle:x.primary_muscle_group,secondary:Array.isArray(x.secondary_muscle_groups)?x.secondary_muscle_groups:[],equipment:x.equipment_category??x.equipment,type:x.type,custom:!!x.is_custom}))});
  } catch(e) {
    return res.status([401,409,503].includes(e?.status)?e.status:502).json({error:'Cannot sync exercises'});
  }
}
