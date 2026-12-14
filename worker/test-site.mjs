import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {makeDB} from './local-db.mjs';
const config=readFileSync(new URL('../online-config.js',import.meta.url),'utf8');
const destination=runInNewContext(config+'\nonlineDestination',{URL});
const pages='https://ckmyapps.github.io/One/',site='https://one.example/';
assert.equal(destination(pages,'el'),null);
assert.equal(destination(pages,'el','http://one.example/'),null);
assert.equal(destination(site,'el',site),null);
assert.equal(destination(pages+'?room=abcd1234abcd&token=private','el',site),site+'?online=1&lang=el&room=ABCD1234ABCD');
assert.equal(destination(pages+'?room=invalid','en',site),site+'?online=1&lang=en');
console.log('PASS site handoff, language, invitation code, HTTPS, no token leakage');
const bundled=readFileSync(new URL('../dist/server/index.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(bundled).toString('base64'))).default;
const db=makeDB(),env={DB:db};
try{
 const res=await worker.fetch(new Request(site),env);assert.equal(res.status,200);assert.equal(await res.text(),readFileSync(new URL('../public/index.html',import.meta.url),'utf8'));
 const img=await worker.fetch(new Request(site+'one-logo.webp'),env);assert.equal(img.headers.get('Content-Type'),'image/webp');assert((await img.arrayBuffer()).byteLength>0);
 assert.equal((await worker.fetch(new Request(site+'missing'),env)).status,404);
 const req=(path,method='GET',headers={},body)=>new Request(site+'api/room'+path,{method,headers:{Origin:site.slice(0,-1),...headers},...(body?{body:JSON.stringify(body)}:{})});
 const first=await worker.fetch(req('','POST',{'Content-Type':'application/json'},{target:0}),env);assert.equal(first.status,201);const a=await first.json();
 const second=await worker.fetch(req('/'+a.code+'/join','POST'),env);assert.equal(second.status,200);const b=await second.json();
 const started=await worker.fetch(req('/'+a.code+'/start','POST',{Authorization:'Bearer '+a.token,'X-One-Revision':String(b.revision)}),env);assert.equal(started.status,200);const c=await started.json();
 const guest=await (await worker.fetch(req('/'+a.code,'GET',{Authorization:'Bearer '+b.token}),env)).json();assert(c.game.hand.length>=7&&guest.game.hand.length>=7);assert(!('hands' in guest.game));assert(guest.game.hand.every(x=>!c.game.hand.some(y=>x.id===y.id)));
 console.log('PASS bundled Worker serves assets without ASSETS binding and creates/joins/starts a private room on local D1-compatible database');
}finally{db.close()}
