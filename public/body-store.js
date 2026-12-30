// One in-memory snapshot per signed-in document. Never store workout data in
// browser storage. The server tag is specific to this login and cannot log in.
(function(root){
  function createBodyStore(read,now=Date.now,onReset=()=>{}){
    let scope='',until=0,epoch=0,snapshot=null,flight=null,library=null;
    const fresh=30000,fullInterval=300000;
    function reset(status){
      epoch++;
      flight?.abort.abort();
      scope='';until=0;snapshot=flight=library=null;
      onReset(status);
    }
    function identify(headers){
      const tag=headers.get('X-HForm-View'),expiry=Date.parse(headers.get('X-HForm-Session-Expires'));
      if(scope&&scope!==tag){
        reset();
        throw Object.assign(Error('Session changed'),{status:401});
      }
      if(tag&&expiry>now()){scope=tag;until=expiry}
      else if(scope){reset();throw Object.assign(Error('Connect Hevy'),{status:401})}
    }
    function current(){
      if(scope&&until<=now())reset();
      return snapshot;
    }
    function seed(rows,headers){
      identify(headers);
      if(scope&&rows.length&&rows.every(row=>Array.isArray(row.secondary))){
        library={time:now(),rows:new Map(rows.map(t=>[t.id,{id:t.id,primary:t.muscle,secondary:t.secondary}]))};
      }
    }
    function load(days=90,reason='open'){
      const prior=current();
      const depth=Math.max(days,prior?.days||0);
      if(flight){
        const running=flight;
        if(running.days>=depth&&(reason!=='manual'||running.reason==='manual'))return running.promise;
        return running.promise.then(()=>load(days,reason));
      }
      const manual=reason==='manual';
      if(prior&&prior.days>=days&&reason==='open'&&now()-prior.checked<fresh)return Promise.resolve(prior);
      const abort=new AbortController(),generation=epoch;
      const assertLive=()=>{if(abort.signal.aborted||epoch!==generation)throw new DOMException('Cancelled','AbortError')};
      async function page(kind,index){
        const {response,data}=await read('/api/body-activity?kind='+kind+'&page='+index,abort.signal);
        assertLive();
        if(!response.ok){
          const status=response.status;
          if(status===401||status===403)reset(status);
          throw Object.assign(Error(({401:'Connect Hevy',403:'Read permission needed',429:'Rate limit · try again'})[status]||'Sync unavailable'),{status});
        }
        identify(response.headers);
        if(!Array.isArray(data?.items)||!Number.isInteger(data.pages)||data.pages<0||(!data.items.length&&index<data.pages))throw Error('Incomplete history');
        return data;
      }
      async function templates(){
        if(!manual&&library&&now()-library.time<fullInterval)return library.rows;
        const rows=new Map();
        let pages=1;
        for(let i=1;i<=pages;i++){
          const data=await page('templates',i);
          if(data.pages>500)throw Error('Too many templates');
          pages=data.pages;
          for(const row of data.items)rows.set(row.id,row);
        }
        return rows;
      }
      async function refresh(){
        const reuse=prior&&prior.days>=days&&!manual&&now()-prior.fetched<fullInterval;
        const [first,labels]=await Promise.all([page('workouts',1),depth===0?null:reuse?prior.templates:templates()]);
        assertLive();
        const head=JSON.stringify(first);
        // Page boundaries move on insert/delete. Rebuild the covered range
        // atomically if the first page changed, never append to stale totals.
        if(reuse&&head===prior.head)return {...prior,checked:now()};
        const recent=first.recent||[];
        if(depth===0)return {recent,days:0,head,checked:now(),fetched:now()};
        const workouts=new Map(),cut=now()-depth*86400000;
        let ordered=true,oldest=Infinity;
        for(let i=1;i<=Math.max(1,first.pages);i++){
          if(i>500)throw Error('History limit reached');
          const data=i===1?first:await page('workouts',i);
          if(data.pages!==first.pages)throw Error('Changed during sync');
          for(const row of data.items){
            const date=Date.parse(row.date);
            if(!Number.isFinite(date)){ordered=false;continue}
            if(date>oldest)ordered=false;
            oldest=Math.min(oldest,date);
            workouts.set(row.id,row);
          }
          if(ordered&&oldest<cut)break;
        }
        assertLive();
        let mapped=labels;
        if(reuse&&[...workouts.values()].some(w=>w.exercises?.some(e=>!labels.has(e.id)))){
          library=null;mapped=await templates();
        }
        return {recent,templates:mapped,workouts,days:depth,head,checked:now(),fetched:now()};
      }
      const promise=refresh().then(result=>{
        assertLive();
        if(scope&&until>now()){
          snapshot=result;
          if(result.templates&&(!library||library.rows!==result.templates))library={time:now(),rows:result.templates};
        }
        return result;
      }).finally(()=>{abort.abort();if(flight?.abort===abort)flight=null});
      flight={days:depth,reason,abort,promise};
      return promise;
    }
    return {load,current,reset,identify,seed,markStale(){if(snapshot)snapshot.checked=0}};
  }
  root.createBodyStore=createBodyStore;
  if(root.document){
    root.hfBodyStore=createBodyStore((...args)=>root.hfRead(...args),Date.now,
      status=>root.dispatchEvent(new CustomEvent('hf-history-reset',{detail:status})));
    root.addEventListener('storage',e=>{if(e.key==='hf-signed-out')root.hfBodyStore.reset()});
    root.addEventListener('pagehide',()=>root.hfBodyStore.reset());
  }
})(typeof window==='undefined'?globalThis:window);
