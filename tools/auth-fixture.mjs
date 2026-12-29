// Loopback-only test server. Real app handlers and browser cookies, synthetic Hevy and Supabase.
import {createServer} from 'node:https';
import {readFileSync,existsSync} from 'node:fs';
import {extname} from 'node:path';
import login from '../api/auth/hevy/login.js';
import callback from '../api/auth/hevy/callback.js';
import session from '../api/auth/session.js';
import exercises from '../api/exercises.js';
import logout from '../api/logout.js';
import activity from '../api/body-activity.js';
import {callbackPath, loginPath} from '../lib/hevy-routes.js';
import {setTimeout as wait} from 'node:timers/promises';

const [key,cert] = process.argv.slice(2).map(p=>readFileSync(p));
const { rewrites:routes, headers:cache } = JSON.parse(readFileSync('vercel.json'));
const handlers = new Map([[loginPath,login],[callbackPath,callback],['/api/auth/session',session],
  ['/api/logout',logout],['/api/exercises',exercises],['/api/body-activity',activity]]);
delete process.env.VERCEL;
Object.assign(process.env,{VERCEL_ENV:'development',HEVY_CLIENT_ID:'test',HEVY_CLIENT_SECRET:'test',
  HEVY_TOKEN_ENCRYPTION_KEY:Buffer.alloc(32).toString('base64'),
  SUPABASE_URL:'https://mock.invalid',SUPABASE_SECRET_KEY:'test'});
let connection,app,provider;
const sessions=new Map();
global.fetch=async (url,options={})=>{
  const u=new URL(url);
  if(u.host==='hevy.com'&&u.pathname==='/api/token'){
    await wait(340);
    return Response.json({user_id:'example',expires_in:3600,refresh_token:'mock',access_token:'mock'});
  }
  if(u.host==='api.hevyapp.com'&&options.headers.Authorization==='Bearer mock'){
    return Response.json({page_count:1,exercise_templates:[{id:'one',title:'Squat (Bodyweight)'}],workouts:[]});
  }
  if(u.host!=='mock.invalid')throw Error('Unexpected origin');
  if(u.pathname.endsWith('/hevy_sessions')){
    const id=u.searchParams.get('session_hash')?.slice(3);
    if(options.method==='POST'){
      const row=JSON.parse(options.body);sessions.set(row.session_hash,row);
    }else if(options.method==='DELETE')sessions.delete(id);
    else{
      const row=sessions.get(id);
      return Response.json(row&&row.expires_at>u.searchParams.get('expires_at')?.slice(3)?[row]:[]);
    }
  }else if(u.pathname.endsWith('/hevy_connections')){
    if(options.method==='POST')connection=JSON.parse(options.body);
    else return Response.json([connection]);
  }else throw Error('Unexpected database request');
  return new Response(null,{status:201});
};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css',
  '.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=createServer({key,cert},async(req,res)=>{
  const u=new URL(req.url,app);
  req.query=Object.fromEntries(u.searchParams);
  res.status=c=>{res.statusCode=c;return res};
  res.json=o=>{res.setHeader('content-type','application/json');res.end(JSON.stringify(o))};
  res.send=s=>res.end(s);
  res.redirect=(code,location)=>{
    if(location.startsWith('https://hevy.com/oauth/authorize'))location=provider+'/authorize'+new URL(location).search;
    res.writeHead(code,{location});res.end();
  };
  if(req.headers.host===new URL(provider).host&&u.pathname==='/authorize'){
    const state=req.query.state;
    if(!/^[a-f0-9]{64}$/.test(state)||req.query.redirect_uri!==app+callbackPath)return res.status(400).end();
    res.setHeader('content-type','text/html');
    return res.end(`<a href="${app+callbackPath}?state=${state}&code=mock">Allow</a>
      <a href="${app+callbackPath}?state=${state}&error=access_denied">Deny</a>`);
  }
  if(req.headers.host!==new URL(app).host)return res.status(403).end();
  if(u.pathname==='/expire'){
    sessions.clear();
    return res.status(204).end();
  }
  if(handlers.has(u.pathname))return handlers.get(u.pathname)(req,res);
  const path=routes.find(r=>r.source===u.pathname)?.destination||u.pathname;
  if(!/^\/[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!extname(path)||!existsSync('public'+path))return res.status(404).end();
  const source=path.startsWith('/assets/')?'/assets/(.*)':u.pathname.startsWith('/app')?'/app/:path*':null;
  for(const {key,value} of cache.find(rule=>rule.source===source)?.headers||[])res.setHeader(key,value);
  res.setHeader('content-type',types[extname(path)]||'application/octet-stream');
  res.end(readFileSync('public'+path));
});
server.listen(0,'127.0.0.1',()=>{
  const port=server.address().port;
  app='https://127.0.0.1:'+port;
  provider='https://localhost:'+port;
  process.env.HEVY_REDIRECT_URI=app+callbackPath;
  console.log(app);
});
