import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ChevronRight,Heart,ScanLine,House,Library,UserRound,Search,X,AudioLines,ArrowUpFromLine,ArrowDownToLine,Footprints,Timer,Dumbbell,Activity,SlidersHorizontal,Video,Film,LockKeyhole} from 'lucide-react'
import {groups} from './groups'
type Item={id:string,title:string,muscle:string,equipment:string,custom?:boolean,profile?:string,group?:string}
const local:Item[]=groups.flatMap(([group,key,names])=>names.split('|').map(title=>({id:'local:'+title,title,group,profile:title,equipment:'',muscle:''})))
for(const title of ['Bar muscle-up (strict)','Bar muscle-up (kipping)','Ring muscle-up','Bench press (barbell)','Squat (barbell)','Deadlift (barbell)'])local.push({id:'local:'+title,title,muscle:'',equipment:'',group:title.includes('muscle-up')?'Pull':'Strength'})
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
function match(x:Item){
 if(x.custom)return x
 const found=local.find(y=>norm(y.title)===norm(x.title))
 return {...x,profile:found?.profile,group:found?.group}
}
const featured=['Push-up','Pull-up','Bodyweight squat','Pike push-up','Forearm plank','Bar muscle-up (strict)'].map(t=>local.find(x=>x.title===t)!)
function saved(key:string){try{return JSON.parse(localStorage.getItem(key)||'[]') as string[]}catch{return []}}
const pretty=(s:string)=>s?.replaceAll('_',' ')
const tabs=['Home','Coach','Exercises','Profile']
function Wave(){
 return <svg className="wave" viewBox="0 0 360 170" preserveAspectRatio="none" aria-hidden="true">
 {Array.from({length:39},(_,i)=><path key={i} d={`M-12 ${105+i*1.6} C95 ${85+i*2} 108 ${182-i*2.7} 190 ${90+i*.8} S270 ${-55+i*5.2} 380 ${85+i*1.4}`} stroke="currentColor" opacity={1-i*.021} strokeWidth=".85" fill="none"/>)}</svg>
}
function App(){
 const [tab,go]=useState(Math.max(0,tabs.findIndex(t=>t.toLowerCase()===location.hash.slice(1))))
 const [sync,status]=useState('Syncing'),[remote,load]=useState<Item[]>([]),[attempt,retry]=useState(0)
 const [query,search]=useState(''),[group,filter]=useState('All'),[sort,order]=useState('Recommended'),[muscle,M]=useState(''),[equip,E]=useState(''),[extra,toggle]=useState(false)
 const [favorites,fav]=useState(()=>saved('hf-stars')),[recent]=useState(()=>saved('hf-recent'))
 const [detail,open]=useState<Item>(),dialog=useRef<HTMLDialogElement>(null)
 const [msg,note]=useState('')
 function save(key:string,val:string[]){try{localStorage.setItem(key,JSON.stringify(val))}catch{note('Storage unavailable on this device.')}}
 function nav(i:number){location.hash=tabs[i].toLowerCase();go(i);window.scrollTo(0,0)}
 useEffect(()=>{const on=()=>{go(Math.max(0,tabs.findIndex(t=>t.toLowerCase()===location.hash.slice(1))));window.scrollTo(0,0)};window.addEventListener('hashchange',on);return()=>window.removeEventListener('hashchange',on)},[])
 useEffect(()=>{
 const controller=new AbortController()
 async function syncAll(){
 status('Syncing')
 const items=new Map<string,Item>()
 for(let page=1;page<=500;page++){
 const r=await fetch('/api/exercises?page='+page,{signal:controller.signal,cache:'no-store'})
 if(!r.ok){status(r.status===401?'Sign in':r.status===429?'Try later':'Offline');return}
 const data=await r.json()
 for(const x of data.items)items.set(x.id,match(x))
 if(page>=data.pages)break
 }
 load([...items.values()]);status('Connected')
 }
 syncAll().catch(()=>{if(!controller.signal.aborted)status('Offline')})
 return()=>controller.abort()
 },[attempt])
 useEffect(()=>{if(detail)dialog.current?.showModal();else dialog.current?.close()},[detail])
 const all=[...local.filter(l=>!remote.some(r=>!r.custom&&norm(r.title)===norm(l.title))),...remote]
 const rank=(x:Item)=>featured.findIndex(y=>y.title===x.profile)
 const list=all.filter(x=>norm(x.title).includes(norm(query))&&(!muscle||x.muscle===muscle)&&(!equip||x.equipment===equip)&&(group==='All'||group===x.group||group==='Basic'&&x.profile||group==='Favorites'&&favorites.includes(x.profile||x.id)||group==='Hevy'&&!x.id.startsWith('local:')||group==='Custom'&&x.custom||group==='Library only'&&!x.profile))
 const priority=(x:Item)=>sort==='Recent'?recent.indexOf(x.profile||''):rank(x)
 list.sort((a,b)=>sort==='A–Z'?a.title.localeCompare(b.title):sort==='Z–A'?b.title.localeCompare(a.title):(priority(a)<0?999:priority(a))-(priority(b)<0?999:priority(b)))
 function row(x:Item){
 const Icon=({Push:ArrowUpFromLine,Pull:ArrowDownToLine,Legs:Footprints,Core:Activity,Holds:Timer} as Record<string,typeof Timer>)[x.group||'']||Dumbbell
 const key=x.profile||x.id,star=favorites.includes(key)
 return <div key={x.id} className="item"><button className="entry" onClick={()=>open(x)}><i><Icon/></i><span>{x.title}<small>{[pretty(x.muscle)||x.group||'Hevy',x.profile?'Basic analysis':'Library only'].join(' · ')}</small></span></button><button aria-label={'Favorite '+x.title} aria-pressed={star} onClick={()=>{const f=star?favorites.filter(k=>k!==key):[...favorites,key];fav(f);save('hf-stars',f)}}><Heart size={19} fill={star?'currentColor':'none'}/></button></div>
 }
 function reset(){search('');filter('All');E('');M('');order('Recommended')}
 const connect=sync==='Sign in'?<a className="link" href="/api/auth/hevy/login">Connect Hevy ↗</a>:<button disabled={sync==='Syncing'} className="link" onClick={()=>retry(attempt+1)}>Refresh library</button>
 return <main><header><button className="logo" onClick={()=>nav(0)}><b>H</b> FORM</button><button className="pill" onClick={()=>nav(3)}><em className={sync==='Connected'?'on':''}/> Hevy · {sync}</button></header>
 <section key={tab}>
 {tab===0&&<><div className="hero"><Wave/><div className="eyebrow"><AudioLines size={17}/> FORM COACH</div><h1>Movement.<br/><strong>Understood.</strong></h1><button className="primary" onClick={()=>nav(1)}>Start a set <ArrowUpRight/></button></div>
 <div className="heading"><h2>Quick start</h2><button className="link" onClick={()=>{reset();nav(2)}}>View all <ChevronRight size={16}/></button></div>
 {(recent.length?[...new Set([...recent,...featured.map(x=>x.title)])].map(t=>local.find(x=>x.title===t)).filter((x):x is Item=>!!x):featured).slice(0,4).map(row)}
 <p className="privacy"><LockKeyhole size={15}/> Your video stays on this device.</p></>}
 {tab===1&&<><h1>Choose a move</h1><p>Pick your exercise, then open the camera or choose a saved video.</p>{featured.map(row)}<button className="primary" onClick={()=>{reset();filter('Basic');nav(2)}}>All coach exercises <ArrowUpRight/></button><a className="link" href="/v4/coach.html?demo=1">Try a simulated set</a></>}
 {tab===2&&<><h1>Exercises</h1><div className="search"><Search/><input placeholder="Search exercises" aria-label="Search exercises" value={query} onChange={e=>search(e.target.value)}/><button aria-label="Filters" aria-pressed={extra} onClick={()=>toggle(!extra)}><SlidersHorizontal size={19}/></button></div>
 <div className="chips">{['All','Basic','Favorites','Hevy','Custom','Push','Pull','Core','Legs','Holds','Library only'].map(g=><button key={g} aria-pressed={group===g} onClick={()=>filter(g)}>{g}</button>)}</div>
 {extra&&<div className="filters">{([['muscle',muscle,M],['equipment',equip,E]] as const).map(([field,value,set])=><select key={field} aria-label={field} value={value} onChange={e=>set(e.target.value)}><option value="">All {field} · Hevy</option>{[...new Set(remote.map(x=>x[field]).filter(Boolean))].sort().map(v=><option key={v} value={v}>{pretty(v)}</option>)}</select>)}<button onClick={reset}>Reset</button></div>}
 {sync!=='Connected'&&<small>Showing local exercises. {connect}</small>}
 <div className="heading"><small>{list.length} exercises</small><select aria-label="Sort" value={sort} onChange={e=>order(e.target.value)}>{['Recommended','Recent','A–Z','Z–A'].map(s=><option key={s}>{s}</option>)}</select></div>
 {list.map(row)}{!list.length&&<button className="link" onClick={reset}>No matches · Clear filters</button>}</>}
 {tab===3&&<><h1>Profile</h1><article><h2>Hevy · {sync}</h2><p>{remote.length} exercise templates loaded. H Form reads the library and leaves your workout log unchanged.</p>{connect}</article><article><h2>On this device</h2><p>Favorites and recent exercise names are shared across this browser profile. Review saved sets in the coach for each exercise.</p><button className="link" onClick={()=>{save('hf-stars',[]);save('hf-recent',[]);location.reload()}}>Clear favorites and recents</button></article><article><h2>How analysis works</h2><p>MediaPipe estimates body points locally. Experimental rules interpret movement from a single view. Basic profiles share rules across variants. No strength or injury predictions.</p><small>H FORM / 4.0 FOUNDATION</small></article></>}
 {msg}</section>
 <nav>{[House,ScanLine,Library,UserRound].map((Icon,i)=><button key={i} aria-pressed={tab===i} onClick={()=>nav(i)}><Icon size={22}/>{tabs[i]}</button>)}</nav>
 <dialog ref={dialog} onCancel={()=>open(undefined)} onClick={e=>{if(e.target===dialog.current)open(undefined)}}>{detail&&<article><button aria-label="Close" className="close" onClick={()=>open(undefined)}><X/></button><div className="eyebrow">{detail.profile?'BASIC ANALYSIS':'LIBRARY ONLY'}</div><h2>{detail.title}</h2><small>{[detail.group,pretty(detail.muscle),pretty(detail.equipment),detail.custom?'Custom':''].filter(Boolean).join(' · ')}</small>
 {detail.profile?<><p>Film one person from the side with hands and feet in view. Leave room for the entire movement.</p><p><Video size={16}/> Live camera &nbsp; · &nbsp; <Film size={16}/> Saved video</p><a className="primary" href={'/v4/coach.html?exercise='+encodeURIComponent(detail.profile)} onClick={()=>save('hf-recent',[detail.profile!,...recent.filter(t=>t!==detail.profile)].slice(0,10))}>Open coach <ArrowUpRight/></a></>:<p>This movement has no reviewed tracking profile yet. You can favorite it for later.</p>}</article>}</dialog>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
