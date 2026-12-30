import { getAuthenticatedUser } from '../lib/hevy-api.js';
import { database } from '../lib/hevy-auth.js';

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='POST') return res.status(405).json({error:'POST only'});
  // Only accept same-origin JSON submissions, not cross-site forms.
  let origin;
  try { origin=new URL(process.env.HEVY_REDIRECT_URI).origin; }
  catch { return res.status(503).json({error:'Feedback unavailable'}); }
  if(req.headers.origin!==origin || !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) return res.status(403).json({error:'Open H Form on its main website'});
  try {
    const userId=await getAuthenticatedUser(req);
    if(!userId) return res.status(401).json({error:'Connect Hevy first'});
    const message=typeof req.body?.message==='string'?req.body.message.trim():'';
    if(message.length<3||message.length>2000) return res.status(400).json({error:'Write between 3 and 2000 characters'});
    // Unique account + minute in the database limits repeated sends even across instances.
    const bucket=Math.floor(Date.now()/60000);
    try {
      await database('hform_feedback',{
        method:'POST',headers:{Prefer:'return=minimal'},
        body:JSON.stringify({hevy_user_id:userId,message,version:['4.3.22','4.3.23','4.3.24','4.3.25','4.3.26','4.3.27','4.3.28'].includes(req.body.version)?req.body.version:'legacy',minute_bucket:bucket})
      });
    } catch(e) {
      if(e?.status===409||/Database error: 409/.test(e?.message||'')) return res.status(429).json({error:'Please wait a minute before sending another message'});
      throw e;
    }
    return res.status(201).json({sent:true});
  } catch {
    return res.status(503).json({error:'Could not send feedback. Try again later'});
  }
}
