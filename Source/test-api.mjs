import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync('deploy/api/exercises.js','utf8').replace(/^import .*$/m,'const getAuthenticatedUser=req=>req.user,getAccessToken=()=>"test"')
const {default:handler}=await import('data:text/javascript,'+encodeURIComponent(code))
let calls=0
global.fetch=async (url,options)=>{
 calls++
 assert.equal(options.headers.Authorization,'Bearer test')
 assert.ok(url.endsWith('page=2&pageSize=100'))
 return new Response(JSON.stringify({page_count:2,exercise_templates:[{id:1,title:'Pull-up',extra:'private'}]}))
}
for(const [method,page,user,status] of [['POST',1,true,405],['GET',-1,true,400],['GET',1,false,401],['GET',2,true,200]]){
 const res={code:200,status(c){this.code=c;return this},setHeader(k,v){assert.ok(v.includes('no-store'))},json(body){this.body=body}}
 await handler({method,query:{page},user},res)
 assert.equal(res.code,status)
 if(status===200){assert.equal(res.body.items[0].title,'Pull-up');assert.equal(res.body.items[0].extra,undefined)}
}
assert.equal(calls,1)
console.log('API mock tests OK')
