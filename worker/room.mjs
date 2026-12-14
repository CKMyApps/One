import E from '../engine.js';
const TTL=86400000;
const secret=()=>crypto.randomUUID().replaceAll('-','');
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const error=(code,status)=>json({error:code},status);
function view(code,s,token,revision){
 const seat=s.members.indexOf(token),g=s.game;
 const publicGame=g?{phase:g.phase,turn:g.turn,dir:g.dir,round:g.round,target:g.target,scores:g.scores,points:g.points,winner:g.winner,color:g.color,top:g.discard.at(-1),stockCount:g.stock.length,counts:g.hands.map(h=>h.length),hand:g.hands[seat],drawn:g.turn===seat?g.drawn:null,onePending:g.onePending,oneArmed:g.oneArmed===seat,events:g.events,challenge:g.challenge?{offender:g.challenge.offender,target:g.challenge.target}:null}:null;
 return {code,seat,count:s.members.length,target:s.target,revision,game:publicGame};
}
const rng=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
async function data(req){try{const str=await req.text();if(str.length>1024)throw Error();return str?JSON.parse(str):{}}catch{return null}}
export async function rooms(req,env,url=new URL(req.url)){
 const db=env.DB,method=req.method,token=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{32})$/)?.[1];
 if(url.pathname==='/api/room'&&method==='POST'){
  const body=await data(req);if(!body||![0,500].includes(body.target))return error('badAction',400);
  const code=secret().slice(0,12).toUpperCase(),key=secret(),s={members:[key],target:body.target,game:null};
  await db.batch([db.prepare('DELETE FROM rooms WHERE expires < ?').bind(Date.now()),db.prepare('INSERT INTO rooms (id,revision,expires,state) VALUES (?,0,?,?)').bind(code,Date.now()+TTL,JSON.stringify(s))]);
  return json({...view(code,s,key,0),token:key},201);
 }
 const match=/^\/api\/room\/([A-F0-9]{12})(?:\/(join|start|move|next))?$/.exec(url.pathname);
 if(!match)return error('notFound',404);
 const [,code,action]=match,row=await db.prepare('SELECT revision, state FROM rooms WHERE id = ? AND expires > ?').bind(code,Date.now()).first();
 if(!row)return error('notFound',404);
 const s=JSON.parse(row.state);let key=token,seat=s.members.indexOf(key);
 if(!action&&method==='GET')return seat<0?error('unauthorized',403):json(view(code,s,key,row.revision));
 if(method!=='POST'||!action)return error('badAction',405);
 if(action==='join'){
  if(seat>=0)return json({...view(code,s,key,row.revision),token:key});
  if(s.game||s.members.length>=4)return error('full',409);
  key=secret();s.members.push(key);
 }else{
  if(seat<0)return error('unauthorized',403);
  if(req.headers.get('X-One-Revision')!==String(row.revision))return error('stale',409);
  if(action==='start'){
   if(seat!==0||s.game||s.members.length<2)return error('hostOnly',409);
   s.game=E.create({count:s.members.length,mode:'local',target:s.target},rng);
  }else if(action==='next'){
   if(seat!==0||!s.game||!E.nextRound(s.game,rng))return error('hostOnly',409);
  }else{
   const g=s.game,b=await data(req);if(!g||!b||typeof b!=='object'||!['turn','drawn','openingColor','challenge'].includes(g.phase))return error('badAction',409);
   let ok=false;
   if(b.kind==='one')ok=E.callOne(g,seat);
   else if(b.kind==='catch')ok=E.catchOne(g,seat,rng);
   else{
    if(g.turn!==seat)return error('notTurn',409);
    switch(b.kind){
     case 'play': if(Number.isInteger(b.id))ok=E.play(g,b.id,b.color??null,rng);break;
     case 'draw':ok=E.draw(g,rng);break;
     case 'pass':ok=E.pass(g);break;
     case 'opening':ok=E.chooseOpening(g,b.color);break;
     case 'accept':case 'challenge':ok=E.resolve(g,b.kind==='challenge',rng);break;
    }
   }
   if(!ok)return error('badAction',409);
  }
  if(!E.valid(s.game))throw Error('Invalid game state');
 }
 const updated=await db.prepare('UPDATE rooms SET state = ?, revision = revision + 1, expires = ? WHERE id = ? AND revision = ?').bind(JSON.stringify(s),Date.now()+TTL,code,row.revision).run();
 if(!updated.meta.changes)return error('stale',409);
 const result=view(code,s,key,row.revision+1);return json(action==='join'?{...result,token:key}:result);
}
export function permitted(req,url){const origin=req.headers.get('Origin');return !origin||origin===url.origin||origin==='https://ckmyapps.github.io'}
export default {async fetch(req,env){const url=new URL(req.url);if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);const origin=req.headers.get('Origin');if(!permitted(req,url))return error('unauthorized',403);let response;if(req.method==='OPTIONS')response=new Response(null,{status:204});else try{response=await rooms(req,env,url)}catch(e){console.error(e);response=error('unavailable',503)}const h=new Headers(response.headers);if(origin){h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin');h.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');h.set('Access-Control-Allow-Headers','Authorization, Content-Type, X-One-Revision')}return new Response(response.body,{status:response.status,headers:h})}};
