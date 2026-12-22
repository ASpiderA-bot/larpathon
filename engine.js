/* Deadline Dungeon – deterministic game rules + search-based AI director.
   No external services; each selected disruption is checked against the current game state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Dungeon=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const W=9,H=7,END=30;
const BASE=['#########','#L..F..D#','#.#.#.#.#','#.......#','#.##C##.#','#P..M..B#','####G####'];
const ROOMS={L:{name:'Library',action:'Collect lab record',cost:1},D:{name:'Computer lab',action:'Submit lab record',cost:1},P:{name:'Print shop',action:'Print project report',cost:1},B:{name:'Backup printer',action:'Print project report',cost:1},F:{name:'Faculty room',action:'Submit report',cost:1},C:{name:'Canteen',action:'Have chai (+1 sprint)',cost:2},M:{name:'Seminar room',action:'Attend surprise meeting',cost:2},G:{name:'Main gate',action:''}};
const DIRS=[['up',0,-1],['right',1,0],['down',0,1],['left',-1,0]];
const bit={record:1,lab:2,print:4,report:8,meeting:16};
const index=(x,y)=>y*W+x;
const xy=p=>[p%W,Math.floor(p/W)];
const tile=(level,p)=>p<0||p>=W*H?'#':level.map[Math.floor(p/W)][p%W];
const where=(level,c)=>level.map.join('').indexOf(c);
const has=(s,b)=>(s.mask&b)!==0;
const won=s=>has(s,bit.lab)&&has(s,bit.report);
const clock=t=>{const mins=15*60+t*2;return `${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}`;};
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let x=hash(seed)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function initial(level){return {p:where(level,'G'),t:0,mask:0,energy:2,chai:false,moves:0,sprints:0,events:[],status:'playing',reason:''};}
function walkable(level,p,events){return tile(level,p)!=='#'&&!events.some(e=>e.kind==='block'&&e.p===p);}
function advanceStatus(level,s){if(won(s))return {...s,status:'won',reason:'Both submissions delivered!'};if(!has(s,bit.lab)&&s.t>=level.labDeadline)return {...s,status:'lost',reason:'The lab submission window closed.'};if(s.t>=END)return {...s,status:'lost',reason:'The final bell rang before both submissions.'};return s;}
function nextPos(p,dx,dy){const [x,y]=xy(p),nx=x+dx,ny=y+dy;return nx<0||nx>=W||ny<0||ny>=H?-1:index(nx,ny);}
function interact(level,s){const c=tile(level,s.p),r=ROOMS[c];if(!r)return {ok:false,message:'Nothing to interact with here.'};let mask=s.mask,energy=s.energy,chai=s.chai,cost=r.cost,msg='';
 switch(c){case'L':if(has(s,bit.record))return{ok:false,message:'Lab record already collected.'};mask|=bit.record;msg='Lab record collected.';break;
 case'D':if(!has(s,bit.record))return{ok:false,message:'Collect your record at the library first.'};if(has(s,bit.lab))return{ok:false,message:'Lab record already submitted.'};mask|=bit.lab;msg='Lab record submitted!';break;
 case'P':case'B':if(s.events.some(e=>e.kind==='jam'&&e.room===c))return{ok:false,message:'This printer is jammed. Try the other one.'};if(has(s,bit.print))return{ok:false,message:'Project report already printed.'};mask|=bit.print;msg='Project report printed.';break;
 case'F':if(!has(s,bit.print))return{ok:false,message:'Print your report first.'};if(has(s,bit.report))return{ok:false,message:'Report already submitted.'};mask|=bit.report;msg='Project report submitted!';break;
 case'C':if(chai)return{ok:false,message:'You already took your chai break.'};if(energy===2)return{ok:false,message:'Your sprint energy is full.'};chai=true;energy=Math.min(2,energy+1);msg='Chai break: one sprint restored.';break;
 case'M':if(!s.events.some(e=>e.kind==='meeting'))return{ok:false,message:'No meeting scheduled here right now.'};if(has(s,bit.meeting))return{ok:false,message:'Meeting already attended.'};mask|=bit.meeting;msg='Optional meeting attended.';break;
 default:return{ok:false,message:'The main gate is where your run begins.'};}
 const t=s.t+cost;if(t>END||((mask&bit.lab)!==0&&!has(s,bit.lab)&&t>level.labDeadline))return{ok:false,message:'Not enough time for that action.'};return{ok:true,state:advanceStatus(level,{...s,t,mask,energy,chai}),message:msg};}
function step(level,s,action){if(s.status!=='playing')return{ok:false,message:'Start a new run to keep playing.'};if(action==='interact')return interact(level,s);if(action==='wait')return{ok:true,state:advanceStatus(level,{...s,t:s.t+1}),message:'Waited two minutes.'};const sprint=action.startsWith('sprint-'),dir=action.replace('sprint-',''),d=DIRS.find(v=>v[0]===dir);if(!d)return{ok:false,message:'Unknown action.'};if(sprint&&s.energy<=0)return{ok:false,message:'No sprint energy left.'};let p=nextPos(s.p,d[1],d[2]);if(!walkable(level,p,s.events))return{ok:false,message:'That corridor is blocked.'};if(sprint){p=nextPos(p,d[1],d[2]);if(!walkable(level,p,s.events))return{ok:false,message:'Need two clear tiles to sprint.'};}return{ok:true,state:advanceStatus(level,{...s,p,t:s.t+1,energy:s.energy-(sprint?1:0),moves:s.moves+1,sprints:s.sprints+(sprint?1:0)}),message:sprint?'Sprint!':''};}
// Uniform-cost search using clock buckets. State dominance is safe because all closures persist,
// deadlines are upper bounds, and earlier arrival with identical resources is never worse.
function solve(level,start,{withPath=false}={}){if(won(start))return{solvable:true,finish:start.t,expanded:0,path:[]};if(start.status==='lost')return{solvable:false,expanded:0};const buckets=Array.from({length:END+1},()=>[]),best=new Map();let expanded=0;const key=s=>`${s.p}|${s.mask&15}|${s.energy}|${+s.chai}`;const add=(s,path)=>{if(s.t>END||s.status==='lost')return;const k=key(s);if((best.get(k)??Infinity)<=s.t)return;best.set(k,s.t);buckets[s.t].push({s,path});};add({...start,status:'playing'},[]);
 for(let t=start.t;t<=END;t++)for(const cur of buckets[t]){const s=cur.s;if(best.get(key(s))!==s.t)continue;expanded++;if(won(s))return{solvable:true,finish:s.t,expanded,path:cur.path};let actions=DIRS.map(d=>d[0]);if(s.energy)actions=actions.concat(DIRS.map(d=>'sprint-'+d[0]));if('LDPBFC'.includes(tile(level,s.p)))actions.push('interact');for(const a of actions){const r=step(level,s,a);if(r.ok)add(r.state,withPath?[...cur.path,a]:[]);}}
 return{solvable:false,expanded};}
function replace(map,p,c){const[x,y]=xy(p);const n=map.slice();n[y]=n[y].slice(0,x)+c+n[y].slice(x+1);return n;}
function makeLevel(seed='first-bell',mode='sprint'){const random=rng(seed+'-'+mode);let map=BASE.slice(),checks=0;const order=[index(2,3),index(3,3),index(5,3),index(6,3),index(3,1),index(5,1),index(2,5),index(6,5)];
 // Map variants are constrained by the same solver. Daily seeds are reproducible.
 const level={seed,mode,map,labDeadline:mode==='chaos'?16:18,checks:0};// Later days mix room placement as well as walls, while keeping the opening map recognizable.
 if(!String(seed).endsWith('#0')){const swaps=[['L','P'],['D','F'],['L','D'],['P','B']];const [a,b]=swaps[Math.floor(random()*swaps.length)];const pa=where(level,a),pb=where(level,b);const candidate={...level,map:replace(replace(level.map,pa,b),pb,a)};checks++;if(solve(candidate,initial(candidate)).solvable)level.map=candidate.map;}
 const desired=mode==='chaos'?2:1;for(let n=0;n<desired;n++){const candidates=order.filter(p=>tile(level,p)==='.');if(!candidates.length)break;const p=candidates[Math.floor(random()*candidates.length)];const candidate={...level,map:replace(level.map,p,'#')};checks++;if(solve(candidate,initial(candidate)).solvable)level.map=candidate.map;}
 let proof=solve(level,initial(level));checks++;if(!proof.solvable){level.map=BASE.slice();level.labDeadline=18;proof=solve(level,initial(level));checks++;}return {...level,checks,minimumFinish:proof.finish};}
function disruptions(level,s){const used=new Set(s.events.map(e=>e.id));const options=[];for(const room of ['P','B'])if(!has(s,bit.print)&&tile(level,s.p)!==room)options.push({id:'jam-'+room,kind:'jam',room,label:room==='P'?'Printer jam':'Backup printer jam',detail:room==='P'?'The print shop is down. Use the backup printer.':'The backup printer is down. Use the print shop.'});
 for(let p=0;p<W*H;p++)if(tile(level,p)==='.'&&p!==s.p){const[x,y]=xy(p);options.push({id:'block-'+p,kind:'block',p,label:'Crowded corridor',detail:`A crowd blocks corridor ${String.fromCharCode(65+x)}${y+1}. Find another route.`});}
 if(!s.events.some(e=>e.kind==='meeting'))options.push({id:'meeting',kind:'meeting',label:'Surprise meeting',detail:'An optional two-turn meeting opens in the seminar room. Choose whether it is worth your time.'});return options.filter(e=>!used.has(e.id));}
// The director evaluates possible world transitions, estimates disruption pressure using the
// optimal finish, and adapts pressure to remaining slack and the player's sprint use.
function director(level,s){const base=solve(level,s,{withPath:true});if(!base.solvable)return{chosen:null,checked:0,safe:0,baseline:null,why:'The current route is already beyond a deadline; no new disruption added.'};const target=level.mode==='chaos'?3:1;const random=rng(level.seed+'-'+s.t+'-'+s.moves);const candidates=[];let checked=0;const route=new Set([s.p]);let cursor=s;for(const a of base.path){const moved=step(level,cursor,a);if(moved.ok){if(a.startsWith('sprint-')){const dir=DIRS.find(d=>d[0]===a.slice(7));if(dir)route.add(nextPos(cursor.p,dir[1],dir[2]));}cursor=moved.state;route.add(cursor.p);}}
 for(const e of disruptions(level,s)){const proof=solve(level,{...s,events:[...s.events,e]});checked++;if(!proof.solvable)continue;const delay=proof.finish-base.finish;const slack=END-proof.finish;const adaptiveTarget=Math.min(target+(s.sprints===0?1:0),Math.max(0,END-base.finish-1));const onRoute=e.kind==='block'&&route.has(e.p)||e.kind==='jam'&&route.has(where(level,e.room));const score=10-Math.abs(delay-adaptiveTarget)*3+(onRoute?1.25:0)+(e.kind==='meeting'?0.1:0)+(slack===0&&level.mode==='sprint'?-5:0)+random()*0.3;candidates.push({e,proof,delay,score});}
 candidates.sort((a,b)=>b.score-a.score);const top=candidates[0];return{chosen:top?{...top.e,delay:top.delay,finish:top.proof.finish,checked,safe:candidates.length}:null,checked,safe:candidates.length,baseline:base.finish,why:top?`Tested ${checked} disruptions; ${candidates.length} leave a winning route. Selected ${top.e.label.toLowerCase()} (+${top.delay*2} min optimal delay).`:'No safe disruption found.'};}
function trigger(level,s,prior){if(s.status!=='playing')return null;const thresholds=level.mode==='chaos'?[4,11]:[6];if(thresholds.some(t=>prior<t&&s.t>=t))return director(level,s);return null;}
function score(s){return s.status==='won'?Math.max(1,2+Number(s.t<=25)+Number(has(s,bit.meeting))):0;}
return {W,H,END,ROOMS,DIRS,bit,xy,index,tile,clock,where,initial,step,solve,makeLevel,director,trigger,score,has,won};
});
