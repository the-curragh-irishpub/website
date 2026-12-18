'use strict';
// Integration candidate. No live issuer, credentials, deployment or migration.
const c=require('node:crypto');
const {P,plan}=require('./plan-r101.cjs');
const {store,raw}=require('./store-r101.cjs');
const fail=(status,message)=>Object.assign(Error(message),{status});
const hash=s=>c.createHash('sha256').update(s).digest('hex');
const exact=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&c.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const decode=s=>{if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('encoding');const b=Buffer.from(s,'base64url');if(b.toString('base64url')!==s)throw Error('encoding');return b;};
function verifier(cfg){
 const key=c.createPublicKey(cfg.publicKey);
 if(key.asymmetricKeyType!=='rsa'||key.asymmetricKeyDetails.modulusLength<2048||!cfg.issuer||!cfg.audience||!Array.isArray(cfg.subjects)||!cfg.subjects.length||cfg.subjects.some(s=>typeof s!=='string'||!s||s.length>180||/[\x00-\x1f\x7f]/.test(s)))throw Error('Invalid identity configuration');
 return (token,now)=>{try{if(typeof token!=='string'||token.length>8192)throw Error();const parts=token.split('.');if(parts.length!==3)throw Error();const [a,b,s]=parts,h=JSON.parse(decode(a)),p=JSON.parse(decode(b));if(h.alg!=='RS256'||h.crit!==undefined||!c.verify('RSA-SHA256',Buffer.from(a+'.'+b),key,decode(s)))throw Error();const aud=Array.isArray(p.aud)?p.aud:[p.aud];if(p.iss!==cfg.issuer||!aud.includes(cfg.audience)||!cfg.subjects.includes(p.sub)||!Number.isInteger(p.exp)||p.exp<=now||!Number.isInteger(p.iat)||p.iat>now||p.exp-p.iat>3600||p.nbf!==undefined&&(!Number.isInteger(p.nbf)||p.nbf>now))throw Error();return p.sub;}catch{throw fail(401,'Invalid identity');}};
}
function api(db,{origin,owner,ai,csrfSecret,now=Date.now,ttl=300000}={}){
 const u=new URL(origin);if(u.origin!==origin||u.protocol!=='https:'||typeof csrfSecret!=='string'||csrfSecret.length<32||!Number.isInteger(ttl)||ttl<1000||ttl>3600000||owner.issuer===ai.issuer||owner.audience===ai.audience||owner.publicKey===ai.publicKey)throw Error('Separate identity boundaries required');
 const verifyOwner=verifier(owner),verifyAI=verifier(ai),s=store(db,{now:()=>new Date(now()).toISOString()}),q=(sql,...args)=>db.prepare(sql).bind(...args);
 const csrf=t=>c.createHmac('sha256',csrfSecret).update('owner-csrf\0'+t).digest('hex');
 const auth=req=>{const o=req.headers.get('cf-access-jwt-assertion'),a=req.headers.get('authorization');if(o&&a)throw fail(401,'Ambiguous identity');const t=Math.floor(now()/1000);if(o)return {role:'owner',subject:verifyOwner(o,t),token:o};if(a?.startsWith('Bearer '))return {role:'ai',subject:verifyAI(a.slice(7),t)};throw fail(401,'Authentication required');};
 const body=async req=>{if(req.headers.get('content-type')!=='application/json')throw fail(415,'JSON required');const reader=req.body?.getReader();if(!reader)throw fail(400,'Body required');let n=0,parts=[];for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>256000){await reader.cancel();throw fail(413,'Body too large');}parts.push(Buffer.from(value));}try{return JSON.parse(Buffer.concat(parts));}catch{throw fail(400,'Invalid JSON');}};
 const view=d=>({draftId:d.id,revision:d.revision,creator:d.creator,role:d.role,expires:d.expires,digest:d.digest,operations:JSON.parse(d.review).operations,requiresOwnerConfirmation:true});
 return async req=>{const send=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});try{
 const url=new URL(req.url);if(url.origin!==origin||url.search)throw fail(400,'Invalid URL');const p=auth(req),m=req.method,r=url.pathname;
 if(m==='POST'&&p.role==='owner'&&(req.headers.get('origin')!==origin||!equal(req.headers.get('x-csrf-token'),csrf(p.token))))throw fail(403,'CSRF rejected');
 if(m==='GET'&&r==='/session'){if(p.role!=='owner')throw fail(403,'Owner only');return send(200,{csrf:csrf(p.token)});}
 if(m==='GET'&&r==='/v1/snapshot')return send(200,await s.read());
 if(m==='POST'&&r==='/v1/prepare'){
 const b=await body(req);if(!exact(b,['revision','review']))throw fail(400,'Invalid request');const cur=await q('SELECT * FROM revisions ORDER BY seq DESC LIMIT 1').first();if(!cur||b.revision!==cur.revision)throw fail(409,'Revision changed');
 let candidate;try{candidate=plan(raw(cur),b.review);}catch(e){throw fail(422,e.message);}if(!candidate.changed.length)throw fail(422,'No changes');
 const id=c.randomUUID(),review=JSON.stringify(b.review),digest=hash(review),t=now();
 const out=await q('INSERT INTO drafts(id,revision,creator,role,review,digest,created,expires) SELECT ?,?,?,?,?,?,?,? WHERE ?=(SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1) AND (SELECT count(*) FROM drafts WHERE created>=?)<200',id,b.revision,p.subject,p.role,review,digest,t,t+ttl,b.revision,t-86400000).run();if(out.meta.changes!==1)throw fail(409,'Revision changed or draft limit reached');return send(201,view({id,revision:b.revision,creator:p.subject,role:p.role,review,digest,expires:t+ttl}));}
 if(m==='GET'&&r==='/v1/drafts'){if(p.role!=='owner')throw fail(403,'Owner only');const out=await q('SELECT d.* FROM drafts d WHERE d.expires>? AND NOT EXISTS(SELECT 1 FROM revisions r WHERE r.request_id=d.id) ORDER BY d.created DESC,d.id LIMIT 200',now()).all();return send(200,{drafts:out.results.map(view)});}
 if(m==='POST'&&r==='/v1/commit'){
 if(p.role!=='owner')throw fail(403,'Owner confirmation required');const b=await body(req);if(!exact(b,['draftId','digest','confirm'])||b.confirm!==true||typeof b.draftId!=='string'||!(/^[a-f0-9-]{36}$/).test(b.draftId)||typeof b.digest!=='string')throw fail(400,'Confirmation required');const d=await q('SELECT * FROM drafts WHERE id=?',b.draftId).first();if(!d)throw fail(404,'Draft unavailable');if(!equal(d.digest,b.digest)||!equal(d.digest,hash(d.review)))throw fail(409,'Review mismatch');
 const prior=await q('SELECT revision FROM revisions WHERE request_id=?',d.id).first();if(!prior&&d.expires<=now())throw fail(410,'Draft expired');const out=await s.save({expected:d.revision,requestId:d.id,review:JSON.parse(d.review),confirm:true},p);return send(200,{saved:true,savedRevision:out.revision,replayed:out.replayed,...await s.read()});}
 if(m==='GET'&&r.startsWith('/v1/legacy-history/')){
 if(p.role!=='owner')throw fail(403,'Owner only');
 const match=/^\/v1\/legacy-history\/([1-9]\d{0,5})$/.exec(r);if(!match)throw fail(400,'Invalid page');
 const page=Number(match[1]),size=20;
 const record=await q('SELECT receipt FROM migration_receipt WHERE id=1').first();if(!record)throw fail(503,'Legacy archive unavailable');
 const receipt=JSON.parse(record.receipt),count=(await q('SELECT count(*) n FROM legacy_revisions').first()).n;
 if(count!==receipt.sourceRevisionCount||!Number.isSafeInteger(count)||count<1||page>Math.ceil(count/size))throw fail(409,'Archive count or page mismatch');
 const latest=await q('SELECT revision FROM legacy_revisions ORDER BY seq DESC LIMIT 1').first();if(latest?.revision!==receipt.sourceHead)throw fail(503,'Legacy archive mismatch');
 const rows=(await q('SELECT seq,revision,parent,action,created_at FROM legacy_revisions ORDER BY seq DESC LIMIT ? OFFSET ?',size,(page-1)*size).all()).results;
 return send(200,{history:rows,page,pages:Math.ceil(count/size),count,sourceHead:receipt.sourceHead,seedRevision:receipt.seedRevision,readOnly:true});}
 if(m==='GET'&&r==='/v1/history')return send(200,{history:await s.history(p)});
 throw fail(404,'Unknown route');
 }catch(e){return send(e.status||503,{error:e.status?e.message:'Service unavailable; check current state before retry'});}};
}
module.exports={api};
