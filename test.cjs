const assert=require('node:assert/strict'),D=require('./engine');
let runs=0,events=0,checked=0;for(const mode of ['sprint','chaos'])for(let i=0;i<30;i++){
 const seed='test-'+i,level=D.makeLevel(seed,mode);assert.deepEqual(level,D.makeLevel(seed,mode));let state=D.initial(level);const initial=D.solve(level,state,{withPath:true});assert(initial.solvable);assert.equal(D.step(level,state,'down').ok,false);assert.equal(D.step(level,state,'interact').ok,false);
 let hops=0;while(state.status==='playing'&&hops++<60){const proof=D.solve(level,state,{withPath:true});assert(proof.solvable,`unsolvable ${seed} ${mode} ${state.t}`);assert(proof.path.length);const prev=state.t;const r=D.step(level,state,proof.path[0]);assert(r.ok);assert(r.state.t>state.t);state=r.state;const decision=D.trigger(level,state,prev);if(decision){checked+=decision.checked;if(decision.chosen){state={...state,events:[...state.events,decision.chosen]};events++;assert(D.solve(level,state).solvable);}}}
 assert.equal(state.status,'won');assert(D.has(state,D.bit.lab));assert(D.has(state,D.bit.report));assert(state.t<=D.END);assert(D.score(state)>=2);runs++;
}
const l=D.makeLevel('failure','sprint');let s=D.initial(l);for(let i=0;i<l.labDeadline;i++){const r=D.step(l,s,'wait');assert(r.ok);s=r.state;}assert.equal(s.status,'lost');assert.equal(D.step(l,s,'up').ok,false);
// A jam makes the selected printer unusable; no task is silently completed.
let jam={...D.initial(l),p:D.where(l,'P'),events:[{kind:'jam',room:'P'}]};assert.equal(D.step(l,jam,'interact').ok,false);assert.equal(jam.mask,0);
console.log(JSON.stringify({runs,selectedDisruptions:events,disruptionCandidatesChecked:checked,lossPath:'pass',jamBoundary:'pass'},null,2));
