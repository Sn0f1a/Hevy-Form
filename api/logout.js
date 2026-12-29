import {attemptPrefix, cookieFlags} from '../lib/hevy-routes.js';
import {hashSession} from '../lib/hevy-auth.js';

export default async function logout(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).end()}
  if(req.headers['x-hform-action']!=='logout' || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin') ||
    (req.headers.origin && req.headers.origin!=='https://'+req.headers.host && req.headers.origin!=='http://'+req.headers.host))
    return res.status(403).end();
  const session=(req.headers.cookie||'').match(/(?:^|;\s*)__Host-hevy_session=([^;]+)/)?.[1];
  if(session){
    try{
      const url=new URL('/rest/v1/hevy_sessions',process.env.SUPABASE_URL);
      url.searchParams.set('session_hash','eq.'+hashSession(session));
      const key=process.env.SUPABASE_SECRET_KEY;
      if(!key)throw Error();
      const headers={apikey:key,Prefer:'return=minimal'};
      if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key;
      const response=await fetch(url,{method:'DELETE',headers,signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw Error();
    }catch{return res.status(503).json({error:'Session could not be revoked. Try again.'})}
  }
  const pending=(req.headers.cookie||'').split(';').map(pair=>pair.trim().split('=')[0])
    .filter(name=>name.startsWith(attemptPrefix)&&/^[a-f0-9]{64}$/.test(name.slice(attemptPrefix.length)))
    .map(name=>name+'=; '+cookieFlags+'; Max-Age=0');
  res.setHeader('Set-Cookie',[...pending,'__Host-hevy_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0','hevy_oauth_state=; Path=/api/auth/hevy; HttpOnly; Secure; SameSite=Lax; Max-Age=0']);
  return res.status(204).end()
}
