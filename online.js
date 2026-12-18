// ONE WebRTC. One channel per guest. The host runs the same engine as local play.
Object.assign(D.en,{
  onlineInfo:'2–4 players · Exchange codes with friends to connect directly.',
  createRoom:'Create game',joinRoom:'Join game',invite:'Invitation code',reply:'Reply code',
  inviteHelp:'Send this invitation to one friend. Paste their reply below.',
  guestHelp:'Paste the invitation from the host to generate your reply.',
  replyHelp:'Send this reply to the host and keep this page open.',
  makeReply:'Create reply',acceptReply:'Accept reply',addFriend:'Invite another player',
  copyCode:'Copy code',copied:'Copied',copyFailed:'Select the code and copy it manually.',
  startRoom:'Start game',hostWait:'Waiting for the host…',leaveRoom:'Leave game',
  leaveCheck:'Leaving will end this game for everyone. Leave now?',
  onlineSaved:'Keep this page open. Online games are not saved.',
  preparing:'Preparing code…',connecting:'Connecting…',connected:'Connected',
  unsupported:'This browser does not support WebRTC. Try another browser.',
  badCode:'Check the code and try again. Use a new invitation for each friend.',
  failed:'Could not connect. Try a new invitation or switch networks.',
  closed:'A player disconnected. This game has ended.',retryRoom:'New connection',
  stale:'The game has changed. Try again.',badAction:'This move is not allowed.',
  nextOnline:'Next round',finishOnline:'Game finished',tip:'Only share codes privately. Some networks block direct connections.'
});
Object.assign(D.el,{
  onlineInfo:'2–4 παίκτες · Ανταλλάξτε κωδικούς με φίλους για να συνδεθείτε απευθείας.',
  createRoom:'Δημιουργία παρτίδας',joinRoom:'Συμμετοχή σε παρτίδα',invite:'Κωδικός πρόσκλησης',reply:'Κωδικός απάντησης',
  inviteHelp:'Στείλε την πρόσκληση σε έναν φίλο και επικόλλησε την απάντησή του παρακάτω.',
  guestHelp:'Επικόλλησε την πρόσκληση που έλαβες για να δημιουργήσεις την απάντησή σου.',
  replyHelp:'Στείλε την απάντηση στον δημιουργό της παρτίδας και κράτησε τη σελίδα ανοιχτή.',
  makeReply:'Δημιουργία απάντησης',acceptReply:'Αποδοχή απάντησης',addFriend:'Πρόσκληση άλλου παίκτη',
  copyCode:'Αντιγραφή κωδικού',copied:'Αντιγράφηκε',copyFailed:'Επίλεξε τον κωδικό και αντέγραψέ τον χειροκίνητα.',
  startRoom:'Έναρξη παιχνιδιού',hostWait:'Αναμονή για τον δημιουργό της παρτίδας…',leaveRoom:'Αποχώρηση',
  leaveCheck:'Αν φύγεις, η παρτίδα θα λήξει για όλους. Θέλεις να αποχωρήσεις;',
  onlineSaved:'Κράτησε τη σελίδα ανοιχτή. Οι διαδικτυακές παρτίδες δεν αποθηκεύονται.',
  preparing:'Δημιουργία κωδικού…',connecting:'Σύνδεση…',connected:'Συνδέθηκαν',
  unsupported:'Το πρόγραμμα περιήγησης δεν υποστηρίζει WebRTC. Δοκίμασε κάποιο άλλο.',
  badCode:'Έλεγξε τον κωδικό και δοκίμασε ξανά. Κάθε φίλος χρειάζεται ξεχωριστή πρόσκληση.',
  failed:'Η σύνδεση απέτυχε. Δοκίμασε νέα πρόσκληση ή διαφορετικό δίκτυο.',
  closed:'Ένας παίκτης αποσυνδέθηκε. Η παρτίδα έληξε.',retryRoom:'Νέα σύνδεση',
  stale:'Η παρτίδα άλλαξε. Δοκίμασε ξανά.',badAction:'Αυτή η κίνηση δεν επιτρέπεται.',
  nextOnline:'Επόμενος γύρος',finishOnline:'Το παιχνίδι ολοκληρώθηκε',tip:'Στείλε τους κωδικούς μόνο ιδιωτικά. Ορισμένα δίκτυα εμποδίζουν την απευθείας σύνδεση.'
});
Object.assign(D.en,{
  paused:'Game paused. Waiting for a player to reconnect.',
  restore:'Invite back',privateSeat:'Send the new code only to the original player. Whoever you accept receives their hand.',
  rejoin:'Connection lost. Ask the host for a fresh invitation to resume if the room is still open.',
  noPath:'No WebRTC network address found. Check network access or try a different network.',
  expired:'The reply timed out. Ask for a new invitation.',
  invalidState:'Invalid game data. Connection closed.',
  leaveCheck:'Leave this game? If you are hosting, the game will end for everyone.'
});
Object.assign(D.el,{
  paused:'Παύση παιχνιδιού. Αναμονή για επανασύνδεση παίκτη.',
  restore:'Νέα πρόσκληση',privateSeat:'Στείλε τον νέο κωδικό μόνο στον αρχικό παίκτη. Όποιος γίνει δεκτός θα πάρει τα φύλλα του.',
  rejoin:'Η σύνδεση χάθηκε. Αν η παρτίδα παραμένει ανοιχτή, ζήτησε νέα πρόσκληση από τον δημιουργό.',
  noPath:'Δεν βρέθηκε διεύθυνση δικτύου για WebRTC. Έλεγξε τη σύνδεσή σου ή δοκίμασε άλλο δίκτυο.',
  expired:'Έληξε ο χρόνος αναμονής. Ζήτησε νέα πρόσκληση.',
  invalidState:'Μη έγκυρα δεδομένα παρτίδας. Η σύνδεση έκλεισε.',
  leaveCheck:'Θέλεις να αποχωρήσεις; Αν δημιούργησες την παρτίδα, θα λήξει για όλους.'
});
const absent=new Set();
let room=null,roomBusy=false,roomMessage='',roomTarget=500,roomInput='',selectedWild=null;
let hostGame=null,pending=null,revision=0,stage='menu',ackTimer;
const links=new Set();
function onlineName(i){return i===room?.seat?t('you'):`${t('player')} ${i+1}`}
function drop(p){
  if(!links.delete(p))return;
  if(pending===p)pending=null;
  clearTimeout(p.timeout);clearTimeout(p.grace);p.stopGather?.();
  p.dc?.close();p.pc.close();
}
function resetOnline(next='menu'){
  for(const p of links)drop(p);
  clearTimeout(ackTimer);absent.clear();
  room=hostGame=selectedWild=null;roomInput=roomMessage='';roomBusy=false;revision=0;stage=next;
}
function openOnline(){resetOnline();goto('online')}
function closeOnline(){
  if(room?.game && room.game.phase!=='matchOver'&&!confirm(t('leaveCheck')))return;
  resetOnline();goto('home')
}
window.addEventListener('pagehide',()=>{if(screen==='online'){resetOnline();render()}});
function lost(p,reason="failed"){
  if(!links.has(p))return;
  drop(p);
  if(room?.game?.phase==='matchOver')return;
  if(hostGame && p.host){
    absent.add(p.seat);syncRoom();
    if(!p.ready)roomMessage=reason
  }else if(room?.game){resetOnline('ended');roomMessage=reason==='invalidState'?reason:'rejoin'}
  else if(p.host&&links.size){syncRoom();roomMessage=reason}
  else{resetOnline();roomMessage=reason}
  render()
}
function send(p,msg){
  try{if(p.dc.readyState!=='open')throw Error();p.dc.send(JSON.stringify(msg))}
  catch{queueMicrotask(()=>lost(p))}
}
function watch(p,ms){
  clearTimeout(p.timeout);p.timeout=setTimeout(()=>lost(p),ms)
}
function bind(p,ch){
  if(!links.has(p)||p.dc||ch.label!=='one-v1'){ch.close();return}
  p.dc=ch;
  ch.onopen=()=>{
    if(!links.has(p)||p.ready)return;
    clearTimeout(p.timeout);p.ready=true;pending=null;roomInput=roomMessage='';
    if(p.host){absent.delete(p.seat);syncRoom()}
    else{stage='waiting';watch(p,20000);render()}
  };
  ch.onclose=ch.onerror=()=>lost(p);
  ch.onmessage=e=>{
    if(!links.has(p)||!p.ready)return;
    try{
      if(typeof e.data!=='string'||e.data.length>32768)throw Error();
      const m=JSON.parse(e.data);
      if(p.host){
        if(m.type==='move'&&hostGame&&hostGame.phase!=='matchOver')hostMove(p.seat,m,p);
      }else if(m.type==='state'){
        receiveView(m);clearTimeout(p.timeout)
      }
    }catch{lost(p,'invalidState')}
  }
}
function peer(host,id){
  const pc=new RTCPeerConnection({iceServers:ONE_ICE_SERVERS});
  const p={pc,host,id,ready:false};links.add(p);pending=p;
  const check=()=>{
    if(!links.has(p))return;
    if(pc.connectionState==='failed'||pc.iceConnectionState==='failed')return lost(p);
    if(pc.iceConnectionState==='disconnected'){if(!p.grace)p.grace=setTimeout(()=>lost(p),20000)}
    else{clearTimeout(p.grace);p.grace=null}
  };
  pc.onconnectionstatechange=pc.oniceconnectionstatechange=check;
  if(host)bind(p,pc.createDataChannel('one-v1'));else pc.ondatachannel=e=>bind(p,e.channel);
  return p
}
async function gather(p){
  const pc=p.pc;
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
    const done=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;p.stopGather=null;resolve()};
    const timer=setTimeout(done,15000);p.stopGather=done;
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
  });
  if(!links.has(p)||p.ready)return;
  const {type,sdp}=pc.localDescription;
  // An answerer may already have a peer-reflexive path when gathering finishes.
  if(!sdp.includes('a=candidate:')&&(p.host||!['connected','completed'].includes(pc.iceConnectionState)))return lost(p,'noPath');
  p.code='ONE1-'+btoa(JSON.stringify([p.id,type,sdp]));
  if(!p.host)p.timeout=setTimeout(()=>lost(p,'expired'),180000);
  p.busy=false;render()
}
function readCode(type){
  const value=roomInput.replace(/\s/g,'');
  if(!value.startsWith('ONE1-')||value.length>40000)throw Error();
  const [id,kind,sdp]=JSON.parse(atob(value.slice(5)));
  if(typeof id!=='string'||!/^[0-9a-f]{24}$/.test(id)||kind!==type||typeof sdp!=='string'||!sdp.startsWith('v=0')||
    !/^m=application /m.test(sdp)||/^m=(?!application )/m.test(sdp))throw Error();
  return {id,description:{type,sdp}}
}
async function invitePeer(host,seat){
  const restoring=host&&hostGame&&absent.has(seat);
  if(pending||(room?.game&&!restoring)||links.size>=3)return;
  let id,description,p;
  if(host){
    id=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
    stage='host';room??={seat:0,count:1,game:null};
  }else{
    try{({id,description}=readCode('offer'))}catch{roomMessage='badCode';render();return}
  }
  try{
    roomInput=roomMessage='';p=peer(host,id);if(restoring)p.seat=seat;p.busy=true;render();
    if(!host)await p.pc.setRemoteDescription(description);
    const desc=host?await p.pc.createOffer():await p.pc.createAnswer();
    await p.pc.setLocalDescription(desc);await gather(p)
  }catch{
    if(p)lost(p);else{if(pending)drop(pending);if(!links.size&&!hostGame)resetOnline();roomMessage='failed';render()}
  }
}
async function acceptPeer(){
  const p=pending;
  if(!p?.host||p.busy||p.connecting)return;
  try{
    const {id,description}=readCode('answer');
    if(id!==p.id)throw Error();
    p.busy=true;roomMessage='';render();await p.pc.setRemoteDescription(description);
    if(links.has(p)&&!p.ready){p.connecting=true;watch(p,30000);render()}
  }catch{if(links.has(p)){p.busy=false;roomMessage='badCode';render()}}
}

// Only public state and the recipient's own cards cross the channel.
function viewFor(seat){
  const s=hostGame;if(!s)return null;
  return {turn:s.turn,round:s.round,dir:s.dir,phase:s.phase,color:s.color,points:s.points,winner:s.winner,
    onePending:s.onePending,oneArmed:s.oneArmed===seat,drawn:s.turn===seat?s.drawn:null,
    scores:s.scores,counts:s.hands.map(h=>h.length),hand:s.hands[seat],top:s.discard.at(-1),
    stockCount:s.stock.length,events:s.events}
}
function frame(seat,error=''){
  return {type:'state',seat,count:room.count,revision,paused:absent.size>0,game:viewFor(seat),error}
}
function syncRoom(){
  const peers=[...links].filter(p=>p.ready);
  revision++;room={seat:0,count:hostGame?hostGame.hands.length:peers.length+1,paused:absent.size>0,game:viewFor(0)};
  peers.forEach((p,i)=>{if(!hostGame)p.seat=i+1;send(p,frame(p.seat))});
  selectedWild=null;roomMessage='';render()
}
const cardsById=new Map(E.deck().map(c=>[c.id,c]));
function receiveView(m){
  const {seat,count,game:g}=m;
  const validSeat=i=>Number.isInteger(i)&&i>=0&&i<count;
  if(!Number.isSafeInteger(m.revision)||m.revision<revision||!Number.isInteger(count)||count<2||
    count>4||!validSeat(seat)||seat===0)throw Error();
  if(room?.game&&(!g||seat!==room.seat||count!==room.count))throw Error();
  if(m.paused!==undefined&&typeof m.paused!=='boolean')throw Error();
  if(g!==null){
    const natural=x=>Number.isSafeInteger(x)&&x>=0;
    const vector=a=>Array.isArray(a)&&a.length===count&&a.every(natural);
    if(!validSeat(g.turn)||!vector(g.counts)||!vector(g.scores)||!natural(g.stockCount)||
      g.stockCount+g.counts.reduce((a,b)=>a+b,0)+1>cardsById.size||
      ![1,-1].includes(g.dir)||typeof g.oneArmed!=='boolean'||(g.onePending!==null&&!validSeat(g.onePending))||
      !natural(g.points)||!natural(g.round)||!g.round||!Array.isArray(g.events)||g.events.length>14||
      g.events.some(e=>!e||typeof e.key!=='string'||!Array.isArray(e.args))||
      !(g.color===null||E.COLORS.includes(g.color))||!Array.isArray(g.hand)||g.hand.length!==g.counts[seat]||
      !['turn','drawn','openingColor','challenge','roundOver','matchOver'].includes(g.phase)||
      (g.winner!==null&&!validSeat(g.winner)))throw Error();
    const top=cardsById.get(g.top?.id),hand=g.hand.map(c=>cardsById.get(c?.id));
    if(!top||hand.some(c=>!c)||new Set([...hand,top]).size!==hand.length+1||
       (g.phase==='drawn'&&g.turn===seat?!hand.some(c=>c.id===g.drawn):g.drawn!==null))throw Error();
    g.hand=hand;g.top=top
  }
  clearTimeout(ackTimer);roomBusy=false;selectedWild=null;
  revision=m.revision;room={seat,count,paused:!!m.paused,game:g};stage='guest';
  roomMessage=['badAction','stale'].includes(m.error)?m.error:'';
  render()
}
function applyMove(s,seat,m){
  if(m.kind==='catch')return E.catchOne(s,seat);
  if(m.kind==='one')return s.oneArmed!==seat&&E.callOne(s,seat);
  if(seat!==s.turn)return false;
  switch(m.kind){
    case 'play':return E.play(s,m.id,m.color);
    case 'draw':return E.draw(s);
    case 'pass':return E.pass(s);
    case 'opening':return E.chooseOpening(s,m.color);
    case 'challenge':case 'accept':return E.resolve(s,m.kind==='challenge');
    default:return false
  }
}
function hostMove(seat,m,p){
  const err=absent.size?'badAction':m.revision!==revision?'stale':applyMove(hostGame,seat,m)?'':'badAction';
  if(!err){syncRoom();return}
  if(p)send(p,frame(seat,err));else{roomMessage=err;render()}
}
function roomMove(kind,extra={}){
  if(!room?.game||room.paused||roomBusy||room.game.phase==='matchOver')return;
  const m={type:'move',revision,kind,...extra};
  if(room.seat===0)hostMove(0,m);
  else{
    const p=[...links][0];roomBusy=true;ackTimer=setTimeout(()=>lost(p),20000);
    send(p,m);render()
  }
  sound()
}
function lobby(msg){
  const btn=(k,a,cl='')=>button(t(k),'room'+a,cl);
  const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
  const field=(key,out=false)=>`<label>${t(key)}<textarea dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" rows="2" maxlength="40000" id="${out?'roomOutput':'roomCode'}" class="room-input" ${out?'readonly':''}>${esc(out?pending.code:roomInput)}</textarea></label>`;
  let body='';
  if(!window.RTCPeerConnection)body=t('unsupported');
  else if(stage==='ended')body=actions(btn('joinRoom','Join','primary'),btn('retryRoom','Reset'));
  else if(stage==='menu'){
    body=`<p>${t('onlineInfo')}</p>${select('roomTarget',t('target'),[[0,'quick'],[500,'points']],roomTarget)}`+
      actions(btn('createRoom','Create','primary'),btn('joinRoom','Join'));
  }else if(pending){
    const p=pending;
    if(p.busy)body=`<p role="status">${t(p.connecting||p.code?'connecting':'preparing')}</p>`;
    else{
      body=`<p>${t(p.host?'inviteHelp':'replyHelp')}</p>`+field(p.host?'invite':'reply',true)+actions(btn('copyCode','Copy'));
      if(p.host)body+=field('reply')+actions(btn('acceptReply','Accept','primary'));
    }
    body+=actions(btn('cancel','CancelInvite','quiet'));
  }else if(hostGame&&absent.size){
    body=actions(...[...absent].map(i=>button(t('restore')+' · '+t('player')+' '+(i+1),'roomRestore:'+i,'primary')))
  }else if(stage==='join'){
    body=`<p>${t('guestHelp')}</p>`+field('invite')+actions(btn('makeReply','Reply','primary'),btn('back','Reset','quiet'));
  }else if(stage==='host'){
    body=actions(room.count>=2?btn('startRoom','Start','primary'):'',room.count<4?btn('addFriend','Create'):'')
  }else body=`<p>${t(stage==='guest'?'hostWait':'connecting')}</p>`;
  if(hostGame&&absent.size)body='<p>'+t('paused')+'</p><p>'+t('privateSeat')+'</p>'+(pending?'<strong>'+t('player')+' '+(pending.seat+1)+'</strong>':'')+body;
  const count=room&&!room.paused&&room.count>1?`<div class="peer-count">${t('connected')} · ${room.count}/4 · ${t('player')} ${room.seat+1}</div>`:'';
  return `<section class="panel peer-panel"><h1>${t('online')}</h1>${count}${msg}${body}<small>${t('tip')} ${t('onlineSaved')}</small></section>`
}
async function copyCode(){
  const el=q('#roomOutput');if(!el)return;
  el.focus();el.select();el.setSelectionRange(0,el.value.length);
  let ok=false;
  try{await navigator.clipboard.writeText(el.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
  if(el.isConnected)q('[data-action="roomCopy"]').textContent=t(ok?'copied':'copyFailed')
}
document.addEventListener('input',e=>{if(e.target.id==='roomCode')roomInput=e.target.value});
function roomPlayable(g,c){return ['turn','drawn'].includes(g.phase)&&(g.phase!=='drawn'||c.id===g.drawn)&&(!c.color||c.color===g.color||(c.kind===g.top.kind&&(c.kind!=='number'||c.value===g.top.value)))}
function onlineEvent(e){const [a,b,c,d]=e.args||[];switch(e.key){case 'start':return t('startLog');case 'played':return `${onlineName(a)}: ${t('played')} ${cardName({kind:b,value:c,color:d})}`;case 'drew':return `${onlineName(a)} ${t('drew')}`;case 'penalty':return `${onlineName(a)} ${t('penalty')} ${b} ${t('cards')}.`;case 'one':case 'caught':return `${onlineName(a)} ${t(e.key)}`;case 'color':return `${t('color')} ${t(a)}`;case 'challengeWin':case 'challengeLose':return `${onlineName(a)}: ${t(e.key)}`;case 'won':return `${onlineName(a)} ${t('won')} ${b} ${t('pointWord')}`;default:return ''}}
function onlineView(){const msg=`<div role="status" class="notice">${roomMessage?esc(t(roomMessage)):''}</div>`;const back=button(t('leaveRoom'),'onlineBack','quiet');
 if(room?.paused)return hostGame?lobby(msg):'<section class="panel"><p role="status">'+t('paused')+'</p>'+back+'</section>';
 if(!room?.game)return lobby(msg);
 const g=room.game,top=`<div class="turnbar"><strong>${t('player')} ${room.seat+1} · ${room.count}/4</strong>${back}</div>`;
 if(['roundOver','matchOver'].includes(g.phase))return `<section class="panel">${top}<h1>${t('result')}</h1><div class="result-name">${onlineName(g.winner)} ${t(g.phase==='matchOver'?'matchWinner':'winner')}</div><p class="result-score">+${g.points}</p><table class="score-table"><tbody>${g.scores.map((v,i)=>`<tr><td>${onlineName(i)}</td><td>${v}</td></tr>`).join('')}</tbody></table>${g.phase==='roundOver'?(room.seat===0?button(t('nextOnline'),'roomNext','primary',roomBusy):`<p>${t('hostWait')}</p>`):`<p>${t('finishOnline')}</p>`}${msg}</section>`;
 const own=g.turn===room.seat,act=own&&!roomBusy,canPlay=act&&['turn','drawn'].includes(g.phase),call=!roomBusy&&(g.onePending===room.seat||(canPlay&&g.hand.length===2&&!g.oneArmed)),catchable=!roomBusy&&g.onePending!==null&&g.onePending!==room.seat&&['turn','drawn','challenge'].includes(g.phase),choose=act&&(g.phase==='openingColor'||(selectedWild!==null&&canPlay&&g.hand.some(c=>c.id===selectedWild&&roomPlayable(g,c))));
 const colors=choose?`<div class="notice">${t('choose')}</div><div class="color-picker">${E.COLORS.map(c=>button(t(c),'roomColor:'+c,c)).join('')}</div>${selectedWild!==null?button(t('cancel'),'roomCancel'):''}`:'';
 return `<div class="game">${top}<div class="turnbar"><span>${t('round')} ${g.round} · ${g.dir===1?'↻':'↺'} ${t(g.dir===1?'clockwise':'counter')}</span><span class="status-text">${own?t('yourTurn'):`${t('turn')}: ${onlineName(g.turn)}`}</span></div><div class="opponents">${g.counts.map((n,i)=>`<div class="player ${g.turn===i?'active':''} ${room.seat===i?'self':''}"><div><strong>${onlineName(i)}</strong><small>${g.scores[i]} ${t('score')}</small></div><span class="count"><i class="mini-back"></i>${n}${n===1?' · ONE':''}</span></div>`).join('')}</div><section class="tabletop"><div><div class="piles"><div class="pile"><button class="playing back" data-action="roomMove:draw" ${act&&g.phase==='turn'?'':'disabled'} aria-label="${esc(t('draw'))}"><span class="card-glyph">ONE</span></button><div class="pile-label">${t('stock')} · ${g.stockCount}</div></div><div class="pile">${card(g.top)}<div class="pile-label">${t('discard')}</div></div></div><div class="active-color">${g.color?`<span class="color-dot ${g.color}-dot"></span>${t('activeColor')}: ${t(g.color)}`:t('choose')}</div></div></section><section class="hand-panel"><div class="hand-head"><strong>${t('yourHand')}</strong><div class="actions">${button(t('call'),'roomMove:one','one-btn',!call)}${catchable?button(t('catch'),'roomMove:catch','small-btn'):''}${button(t('draw'),'roomMove:draw','',!(act&&g.phase==='turn'))}${act&&g.phase==='drawn'?button(t('pass'),'roomMove:pass'):''}</div></div><div class="hand">${g.hand.map(c=>card(c,'roomPlay:'+c.id,canPlay&&roomPlayable(g,c))).join('')}</div>${colors}${act&&g.phase==='challenge'?`<div class="notice">${t('challengeBody')}</div><div class="actions">${button(t('accept'),'roomMove:accept','primary')}${button(t('challenge'),'roomMove:challenge')}</div>`:''}</section>${msg}<div class="eventlog">${g.events.slice(-3).map(e=>`<span>${esc(onlineEvent(e))}</span>`).join('')}</div><div class="footer-link">${t('onlineSaved')}</div></div>`;
}
function onlineAction(kind,v){
  if(screen!=='online')return;
  switch(kind){
    case 'onlineBack':closeOnline();break;
    case 'roomReset':resetOnline();render();break;
    case 'roomJoin':resetOnline('join');render();break;
    case 'roomCreate':invitePeer(true);break;
    case 'roomRestore':if(absent.has(Number(v)))invitePeer(true,Number(v));break;
    case 'roomReply':invitePeer(false);break;
    case 'roomAccept':acceptPeer();break;
    case 'roomCopy':copyCode();break;
    case 'roomCancelInvite':
      if(pending)drop(pending);
      if(!room||room.count<2)resetOnline();
      roomInput=roomMessage='';render();break;
    case 'roomStart':
      if(room?.seat===0&&room.count>=2&&!hostGame&&!pending){
        hostGame=E.create({mode:'local',target:roomTarget,count:room.count});syncRoom()
      }
      break;
    case 'roomNext':if(!absent.size&&hostGame&&E.nextRound(hostGame))syncRoom();break;
    case 'roomMove':roomMove(v);break;
    case 'roomPlay':{const g=room?.game,c=g?.hand.find(c=>c.id===Number(v));if(!c||!roomPlayable(g,c)||g.turn!==room.seat)return;if(c.color)roomMove('play',{id:c.id});else{selectedWild=c.id;render()}break}
    case 'roomColor':if(room?.game.phase==='openingColor')roomMove('opening',{color:v});else if(selectedWild!==null)roomMove('play',{id:selectedWild,color:v});break;
    case 'roomCancel':selectedWild=null;render();break;
  }
}
