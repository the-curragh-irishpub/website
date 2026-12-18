'use strict';
// Local integration candidate. No production credential or remote repository access.
const http=require('node:http'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {P,snapshot,plan}=require('./plan-r85.cjs');
const fail=(status,message)=>Object.assign(Error(message),{status});
const bytes=x=>Buffer.from(JSON.stringify(x,null,2)+'\n');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function gitStore(dir){
 dir=fs.realpathSync(dir);if(!fs.existsSync(path.join(dir,'R90-QA-ONLY'))||fs.readFileSync(path.join(dir,'R90-QA-ONLY'),'utf8')!=='R90 isolated test\n')throw Error('QA repository required');
 const ref='refs/heads/r90-qa';
 const git=(args,input,env={})=>execFileSync('git',['--git-dir='+dir,...args],{input,env:{...process.env,...env},maxBuffer:8*1024*1024,stdio:['pipe','pipe','pipe']});
 if(git(['rev-parse','--is-bare-repository']).toString().trim()!=='true'||git(['remote']).toString().trim())throw Error('Bare repository without remotes required');
 function read(){const head=git(['rev-parse',ref]).toString().trim();return {head,raw:Object.fromEntries(P.map(p=>[p,git(['show',head+':'+p])]))};}
 function save(expected,values,changed){const cur=read();if(cur.head!==expected)throw fail(409,'Revision changed');if(!changed.length||changed.some(p=>!P.includes(p)))throw fail(400,'Invalid paths');const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r90-index-')),env={GIT_INDEX_FILE:path.join(tmp,'index')};try{git(['read-tree',expected],undefined,env);for(const p of changed){const blob=git(['hash-object','-w','--stdin'],bytes(values[p])).toString().trim();git(['update-index','--add','--cacheinfo','100644',blob,p],undefined,env);}const tree=git(['write-tree'],undefined,env).toString().trim();const commit=git(['-c','user.name=R90 QA','-c','user.email=qa@example.invalid','commit-tree',tree,'-p',expected,'-m','R90 QA isolated owner update']).toString().trim();try{git(['update-ref',ref,commit,expected]);}catch{throw fail(409,'Revision changed');}const after=read();if(after.head!==commit||P.some(p=>!after.raw[p].equals(changed.includes(p)?bytes(values[p]):cur.raw[p])))throw fail(503,'Saved result needs reconciliation');return after;}finally{fs.rmSync(tmp,{recursive:true,force:true});}}
 return {read,save};
}
function service(store,{ownerToken,aiToken,ttl=300000,now=Date.now}={}){
 if(![ownerToken,aiToken].every(t=>typeof t==='string'&&t.length>=32)||ownerToken===aiToken)throw Error('Distinct high entropy tokens required');const drafts=new Map();
 function role(req){const v=req.headers.authorization||'';for(const [r,t] of [['owner',ownerToken],['ai',aiToken]]){const x=Buffer.from(v),y=Buffer.from('Bearer '+t);if(x.length===y.length&&crypto.timingSafeEqual(x,y))return r;}throw fail(401,'Authentication required');}
 function clean(){for(const [k,v] of drafts)if(v.expires<=now())drafts.delete(k);}
 async function body(req){if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw fail(415,'JSON required');let n=0,parts=[];for await(const c of req){n+=c.length;if(n>256000)throw fail(413,'Too large');parts.push(c);}try{return JSON.parse(Buffer.concat(parts));}catch{throw fail(400,'Invalid JSON');}}
 function publicSnapshot(cur){return {revision:cur.head,snapshot:snapshot(cur.raw)};}
 function review(d){return {draftId:d.id,revision:d.head,expires:d.expires,changed:d.candidate.changed,operations:d.batch.operations,digest:d.digest,requiresOwnerConfirmation:true};}
 function getDraft(id){const d=drafts.get(id);if(!d||d.expires<=now())throw fail(404,'Draft unavailable');return d;}
 return http.createServer(async(req,res)=>{const send=(s,o)=>{res.writeHead(s,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'});res.end(JSON.stringify(o));};try{const r=role(req);clean();const u=req.url,m=req.method;
 if(m==='GET'&&u==='/v1/snapshot')return send(200,publicSnapshot(store.read()));
 if(m==='POST'&&u==='/v1/prepare'){const b=await body(req),cur=store.read();if(!b||Object.keys(b).length!==2||b.revision!==cur.head||!b.review)throw fail(409,'Current revision required');let candidate;try{candidate=plan(cur.raw,b.review);}catch(e){throw fail(422,e.message);}if(!candidate.changed.length)throw fail(422,'No changes');if(drafts.size>=64)throw fail(429,'Too many pending drafts');const id=crypto.randomUUID(),d={id,head:cur.head,batch:b.review,candidate,expires:now()+ttl,digest:sha(bytes(b.review))};drafts.set(id,d);return send(201,review(d));}
 if(m==='GET'&&u==='/v1/drafts'){if(r!=='owner')throw fail(403,'Owner only');return send(200,{drafts:[...drafts.values()].map(review)});}
 if(m==='POST'&&u==='/v1/commit'){if(r!=='owner')throw fail(403,'Owner confirmation required');const b=await body(req);if(!b||Object.keys(b).length!==3||b.confirm!==true||typeof b.draftId!=='string'||typeof b.digest!=='string')throw fail(400,'Explicit confirmation required');const d=getDraft(b.draftId);if(b.digest!==d.digest)throw fail(409,'Review mismatch');const cur=store.read();if(cur.head!==d.head)throw fail(409,'Revision changed; prepare again');const p=plan(cur.raw,d.batch);const out=store.save(d.head,p.values,p.changed);drafts.delete(d.id);return send(200,{saved:true,...publicSnapshot(out)});}
 throw fail(404,'Unknown route');}catch(e){send(e.status||500,{error:e.status?e.message:'Internal error'});}});
}
module.exports={gitStore,service};
