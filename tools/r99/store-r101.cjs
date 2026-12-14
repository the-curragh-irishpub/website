'use strict';
// D1-shaped storage candidate; authentication must be established by the caller.
const crypto=require('node:crypto');
const {P,snapshot,plan}=require('./plan-r101.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const enc=x=>Buffer.from(JSON.stringify(x,null,2)+'\n');
const err=(status,message)=>Object.assign(Error(message),{status});
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{16,100}$/.test(x);
const digest=x=>sha(Buffer.from(JSON.stringify(x)));
const pack=b=>JSON.stringify(Object.fromEntries(P.map(k=>[k,b[k].toString('utf8')])));
const raw=r=>Object.fromEntries(Object.entries(JSON.parse(r.documents)).map(([k,v])=>[k,Buffer.from(v)]));
function checked(b){snapshot(b);if(P.reduce((n,k)=>n+b[k].length,0)>524288)throw err(413,'Storage candidate too large');return b;}
function actor(p){if(!p||p.role!=='owner'||typeof p.subject!=='string'||!p.subject||p.subject.length>200||/[\x00-\x1f\x7f]/.test(p.subject))throw err(403,'Verified owner required');return p.subject;}
function store(db,{now=()=>new Date().toISOString()}={}){
 const q=(s,...args)=>db.prepare(s).bind(...args);
 const head=()=>q('SELECT * FROM revisions ORDER BY seq DESC LIMIT 1').first();
 const byId=k=>q('SELECT * FROM revisions WHERE request_id=?',k).first();
 const byRev=k=>q('SELECT * FROM revisions WHERE revision=?',k).first();
 function view(r){if(!r)throw err(503,'Store not initialized');return {revision:r.revision,snapshot:snapshot(raw(r))};}
 function result(r,replayed=false){return {saved:true,revision:r.revision,replayed};}
 async function replay(key,h,subject){const r=await byId(key);if(!r)return null;if(r.request_hash!==h||r.actor!==subject)throw err(409,'Request id already used');return result(r,true);}
 async function seed(b,subject='migration'){
  checked(b);const h=digest(P.map(k=>sha(b[k]))),revision=digest(['seed',h]);
  const r=await q("INSERT INTO revisions(seq,revision,parent,request_id,request_hash,actor,action,documents,created_at) SELECT 1,?,NULL,'initial-migration',?,?,'seed',?,? WHERE NOT EXISTS(SELECT 1 FROM revisions)",revision,h,subject,pack(b),now()).run();
  if(r.meta.changes!==1)throw err(409,'Already initialized');return view(await head());
 }
 async function append(expected,key,h,subject,action,b){checked(b);const revision=digest([expected,key,h,subject,action,...P.map(k=>sha(b[k]))]);
  let r;try{r=await q('INSERT INTO revisions(seq,revision,parent,request_id,request_hash,actor,action,documents,created_at) SELECT seq+1,?,?,?,?,?,?,?,? FROM revisions WHERE revision=? AND seq=(SELECT max(seq) FROM revisions)',revision,expected,key,h,subject,action,pack(b),now(),expected).run();}catch(e){const seen=await replay(key,h,subject);if(seen)return seen;throw e;}
  if(r.meta.changes!==1){const seen=await replay(key,h,subject);if(seen)return seen;throw err(409,'Revision changed');}
  const v=await byRev(revision);if(!v||v.parent!==expected||v.request_hash!==h||P.some(k=>!raw(v)[k].equals(b[k])))throw err(503,'Write outcome requires reconciliation');return result(v);
 }
 async function save({expected,requestId,review,confirm},principal){const subject=actor(principal);if(confirm!==true||!hex(expected)||!id(requestId))throw err(400,'Confirmation, revision and request id required');const h=digest(['save',expected,review]);const seen=await replay(requestId,h,subject);if(seen)return seen;const cur=await head();if(!cur||cur.revision!==expected)throw err(409,'Revision changed');let p;try{p=plan(raw(cur),review);}catch(e){throw err(422,e.message);}if(!p.changed.length)throw err(422,'No changes');const next=raw(cur);for(const k of p.changed)next[k]=enc(p.values[k]);return append(expected,requestId,h,subject,'save',next);}
 async function restore({expected,target,requestId,confirm},principal){const subject=actor(principal);if(confirm!==true||!hex(expected)||!hex(target)||!id(requestId)||expected===target)throw err(400,'Explicit restore confirmation required');const h=digest(['restore',expected,target]);const seen=await replay(requestId,h,subject);if(seen)return seen;const cur=await head();if(!cur||cur.revision!==expected)throw err(409,'Revision changed');const old=await byRev(target);if(!old)throw err(404,'Revision not found');return append(expected,requestId,h,subject,'restore',raw(old));}
 async function history(principal,limit=20){actor(principal);if(!Number.isInteger(limit)||limit<1||limit>100)throw err(400,'Invalid limit');return (await q('SELECT seq,revision,parent,request_id,actor,action,created_at FROM revisions ORDER BY seq DESC LIMIT ?',limit).all()).results;}
 return {seed,read:async()=>view(await head()),save,restore,history};
}
module.exports={store,raw};
