import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const html=fs.readFileSync(process.argv[2]||'index.html','utf8')
console.log(process.version,'index.html SHA256',createHash('sha256').update(html).digest('hex'))
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const engine=scripts.find(s=>s.includes('function deck('))
const ui=scripts.find(s=>s.includes('function syncRoom('))
const plain=x=>JSON.parse(JSON.stringify(x))
let seed=123,queue=[],timers=new Map,clock=0,serial=0
function flush(){while(queue.length)queue.shift()()}
function tick(ms){clock+=ms;for(const [k,t] of timers)if(t.at<=clock){timers.delete(k);t.fn();flush()}}
class PC{
 iceGatheringState='complete'
 createDataChannel(label){return channel(label)}
 createOffer(){return {type:'offer',sdp:'v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=candidate:fake'}}
 createAnswer(){return {...this.createOffer(),type:'answer'}}
 setLocalDescription(d){this.localDescription=d}
 setRemoteDescription(d){this.remoteDescription=d}
 ice(state){this.iceConnectionState=state;this.oniceconnectionstatechange()}
 close(){}
}
function channel(label){return {label,readyState:'open',
 send(data){this.last=JSON.parse(data);queue.push(()=>this.other.onmessage({data}))},
 close(){if(this.readyState==='closed')return;this.readyState='closed';if(this.other)queue.push(()=>this.other.onclose())}}}
function player(i){
 const events={},noop=()=>{},el={parentElement:{classList:{toggle:noop}},dataset:{},querySelector:()=>null}
 const writes=[];const localStorage={getItem:k=>k==='one.settings.v1'?JSON.stringify({lang:i%2?'el':'en',sound:'off'}):null,setItem:k=>writes.push(k)}
 const c=vm.createContext({crypto,Math:Object.create(Math),localStorage,URL,location:{href:'http://localhost/?online=1'},navigator:{},btoa,atob,
 document:{documentElement:el,getElementById:()=>({...el}),addEventListener:noop},matchMedia:()=>({addEventListener:noop}),
 addEventListener:(k,f)=>events[k]=f,RTCPeerConnection:PC,queueMicrotask:f=>queue.push(f),
 setTimeout:(fn,ms)=>{timers.set(++serial,{fn,at:clock+ms});return serial},clearTimeout:k=>timers.delete(k)})
 c.window=c;c.Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
 vm.runInContext(engine,c)
 vm.runInContext(ui.replace('})();',`window.qa={get r(){return room},get rev(){return revision},get msg(){return roomMessage},get stage(){return stage},get s(){return hostGame},get p(){return pending},get peers(){return [...links]},get busy(){return roomBusy},input:x=>roomInput=x,target:x=>roomTarget=x,invitePeer,acceptPeer,action,roomMove,roomPlayable,receiveView,E};})();`),c)
 return {...{events,writes},q:c.qa}
}
async function join(h,g,seat){
 const a=h.q,b=g.q
 await a.invitePeer(true,seat);const p=a.p
 b.action('roomJoin');b.input('bad');await b.invitePeer(false);assert.equal(b.msg,'badCode')
 b.input(p.code);await b.invitePeer(false);const t=b.p
 a.input(p.code);await a.acceptPeer();assert.equal(a.msg,'badCode')
 a.input(t.code);await a.acceptPeer();assert(p.connecting)
 t.pc.ondatachannel({channel:channel('one-v1')});p.dc.other=t.dc;t.dc.other=p.dc
 t.dc.onopen();p.dc.onopen();flush();assert.equal(b.r.seat,seat??a.r.count-1)
}
async function lobby(n){
 const ps=Array.from({length:n},(_,i)=>player(i))
 for(const g of ps.slice(1))await join(ps[0],g)
 return ps
}
function verify(ps){
 const a=ps[0].q,s=a.s
 const cards=[...s.hands.flat(),...s.stock,...s.discard]
 assert.equal(cards.length,108);assert.equal(new Set(cards.map(x=>x.id)).size,108)
 ps.forEach(({q},i)=>{
 assert.equal(q.rev,a.rev);assert.equal(q.r.seat,i);assert.equal(q.r.count,ps.length);assert(!q.busy)
 const g=q.r.game
 for(const key of ['turn','dir','phase','color','winner','points','round','onePending','events','scores'])assert.deepEqual(plain(g[key]),plain(s[key]))
 assert.deepEqual(plain(g.hand),plain(s.hands[i]));assert.deepEqual(plain(g.top),plain(s.discard.at(-1)))
 assert.equal(g.stockCount,s.stock.length);assert.deepEqual(plain(g.counts),plain(s.hands.map(h=>h.length)))
 assert.equal(g.drawn,i===s.turn?s.drawn:null);assert.equal(g.oneArmed,s.oneArmed===i)
 for(const k of ['hands','discard','stock','challenge'])assert(!(k in g))
 })
}
const actions={}
for(const n of [2,3,4])for(const target of [0,500]){
 const ps=await lobby(n),a=ps[0].q
 if(n===4){await a.invitePeer(true);assert(!a.p)}
 else{await a.invitePeer(true);a.action('roomCancelInvite');assert.equal(a.r.count,n)}
 a.target(target);a.action('roomStart');flush();verify(ps)
 const bad=ps.find((p,i)=>i&&i!==a.s.turn)?.q||a
 const start=a.rev
 bad.roomMove('draw');flush();assert.equal(bad.msg,'badAction');assert.equal(a.rev,start)
 const b=ps[1].q;b.peers[0].dc.send(JSON.stringify({type:'move',kind:'draw',revision:start-1}));flush()
 assert.equal(b.msg,'stale');assert.equal(a.rev,start);verify(ps)
 let steps=0
 while(a.s.phase!=='matchOver'){
 assert(++steps<10000)
 const s=a.s,q=ps[s.turn].q,g=q.r.game,r=a.rev,c=g.hand.find(x=>q.roomPlayable(g,x))
 let move
 if(g.phase==='roundOver'){move='next';a.action('roomNext')}
 else if(g.phase==='challenge'){move=steps%2?'accept':'challenge';q.roomMove(move)}
 else if(g.phase==='openingColor'){move='opening';q.action('roomColor:red')}
 else if(g.phase==='drawn'&&steps%4===0){move='pass';q.roomMove(move)}
 else if(g.hand.length===2&&!g.oneArmed&&c){move='one';q.roomMove(move)}
 else if(c){move=c.kind;q.action('roomPlay:'+c.id);if(!c.color)q.action('roomColor:green')}
 else{move=g.phase==='turn'?'draw':'pass';q.roomMove(move)}
 actions[move]=(actions[move]||0)+1;flush();assert.equal(a.rev,r+1,move);verify(ps)
 }
 console.log('PASS',n,'players target',target,'rounds',a.s.round,'steps',steps,'scores',plain(a.s.scores))
 ps[0].events.pagehide();flush();assert(ps.every(p=>!p.writes.length))
}
console.log(actions)
const ps=await lobby(4),a=ps[0].q
ps[1].events.pagehide();flush();assert.equal(a.r.count,3);assert.equal(ps[3].q.r.seat,2);ps.splice(1,1)
a.action('roomStart');flush();verify(ps)
let pc=a.peers[0].pc;pc.ice('disconnected');tick(19000);pc.ice('connected');tick(2000);verify(ps)
ps[a.s.turn].q.roomMove(a.s.phase==='openingColor'?'opening':'draw',{color:'red'});flush();verify(ps)
pc.ice('disconnected');tick(20000);assert(a.r.paused&&ps[2].q.r.paused&&ps[1].q.stage==='ended')
console.log('PASS lobby renumber, recover at 19s, move, pause at 20s')
for(const n of [2,3,4]){
 const group=await lobby(n),host=group[0].q
 host.action('roomStart');flush()
 const snapshot=plain(host.s)
 for(let i=1;i<n;i++)group[i].events.pagehide()
 flush();assert(host.r.paused);assert.equal(host.r.count,n)
 const rev=host.rev
 host.roomMove('draw');host.action('roomNext');assert.equal(host.rev,rev)
 await host.invitePeer(true,1);host.action('roomCancelInvite');assert(host.r.paused)
 for(let i=n-1;i>=1;i--){
   group[i]=player(i);await join(group[0],group[i],i)
   assert.equal(host.r.paused,i>1);assert.deepEqual(plain(host.s),snapshot)
   assert.deepEqual(plain(group[i].q.r.game.hand),snapshot.hands[i])
 }
 verify(group)
 const before=host.rev
 group[host.s.turn].q.roomMove(host.s.phase==='openingColor'?'opening':'draw',{color:'blue'});flush()
 assert.equal(host.rev,before+1);verify(group)
 group[0].events.pagehide();flush()
 assert(group.slice(1).every(p=>p.q.stage==='ended'))
 console.log('PASS',n,'players: cancel, restore all guests in reverse order, resume, host exit')
}
{
 const [host,guest]=await lobby(2)
 host.q.action('roomStart');flush()
 const q=guest.q
 q.roomMove('draw');assert(q.busy)
 const before=queue.length;q.roomMove('draw');assert.equal(queue.length,before)
 queue.length=0 // drop the mock message to force an ACK timeout
 tick(20000);assert.equal(q.stage,'ended');assert(host.q.r.paused)
 console.log('PASS busy lock and 20s missing response')
}
{
 const host=player(0).q,guest=player(1).q
 await host.invitePeer(true);guest.action('roomJoin');guest.input(host.p.code);await guest.invitePeer(false)
 host.action('roomCancelInvite');tick(180000)
 assert(!guest.p);assert.equal(guest.msg,'expired');console.log('PASS abandoned reply timeout')
}
{
 const [h,g]=await lobby(2);h.q.action('roomStart');flush()
 const m={...plain(g.q.r),revision:g.q.rev+1}
 const before=plain(g.q.r)
 const cases={
  duplicate:x=>x.hand[1]=x.hand[0],negativeStock:x=>x.stockCount=-1,
  topInHand:x=>x.hand[0]=x.top,negativeCount:x=>x.counts[0]=-1,
  overflow:x=>x.stockCount=108,negativeScore:x=>x.scores[0]=-1,
  badDirection:x=>x.dir=0,unknownCard:x=>x.hand[0]={id:500},
  badRound:x=>x.round=0,invalidDraw:x=>x.drawn=123
 }
 for(const [name,mutate] of Object.entries(cases)){
   const test=plain(m);mutate(test.game)
   assert.throws(()=>g.q.receiveView(test),name)
   assert.deepEqual(plain(g.q.r),before);assert.equal(g.q.rev,m.revision-1)
   console.log('PASS rejected',name)
 }
}
{
 const orig=PC.prototype.createOffer
 PC.prototype.createOffer=()=>({type:'offer',sdp:'v=0'})
 const h=player(0).q;await h.invitePeer(true);assert.equal(h.msg,'noPath');assert(!h.p)
 PC.prototype.createOffer=orig;await h.invitePeer(true);assert(h.p.code)
 console.log('PASS no ICE address and retry')
}
