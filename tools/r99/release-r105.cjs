'use strict';
const {build,sha,STATIC}=require('./release-r103.cjs');
const {projectSavedHead,INPUTS}=require('./project-r102.cjs');
const {P,raw}=require('./store-interface-r105.cjs');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exact=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const fail=(status,message)=>Object.assign(Error(message),{status});
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
const hashMap=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,sha(v)]));
const CAP=750000;
function configFixed(pinned){
 const text=pinned.text;if(typeof text!=='string'||Buffer.byteLength(text)>CAP||!hex(pinned.sha)||sha(text)!==pinned.sha)throw fail(503,'Pinned preview inputs unavailable');
 const j=JSON.parse(text);if(!exact(j,['fixed','staticFiles','assets']))throw fail(503,'Invalid fixed inputs');
 const unpack=o=>{if(!o||typeof o!=='object'||Array.isArray(o))throw fail(503,'Invalid fixed inputs');return Object.fromEntries(Object.entries(o).map(([k,v])=>{if(typeof v!=='string')throw fail(503,'Invalid fixed bytes');const b=Buffer.from(v,'base64');if(b.toString('base64')!==v)throw fail(503,'Invalid fixed bytes');return [k,b];}));};
 const fixed=unpack(j.fixed),staticFiles=unpack(j.staticFiles),assets=unpack(j.assets);
 if(!exact(fixed,INPUTS.filter(k=>!P.includes(k)))||!exact(staticFiles,STATIC))throw fail(503,'Invalid fixed inventory');return {fixed,staticFiles,assets};
}
function releaseAPI(db,{origin,pinned,principal,csrfSecret,now=Date.now,crypto}){
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const active=()=>q('SELECT id,revision,fixed_sha FROM qa_publications ORDER BY seq DESC LIMIT 1').first();
 const head=()=>q('SELECT revision,documents FROM revisions ORDER BY seq DESC LIMIT 1').first();
 async function candidate(revision){
  const row=await head();if(!row||row.revision!==revision)throw fail(409,'Revision changed');
  const {fixed,staticFiles,assets}=configFixed(pinned);let p,r;
  try{p=await projectSavedHead(db,{expectedRevision:revision,expectedHashes:hashMap({...fixed,...raw(row)}),fixed});r=build({projection:p,expectedRevision:revision,staticFiles,staticHashes:hashMap(staticFiles),assets,assetHashes:hashMap(assets)});}catch{throw fail(422,'Preview validation failed; check calendar and approved data');}
  const payload=JSON.stringify({hashes:r.hashes,files:Object.fromEntries(Object.entries(r.files).map(([k,v])=>[k,v.toString('base64')]))});
  if(Buffer.byteLength(payload)>CAP)throw fail(413,'Preview exceeds isolated QA size limit');
  return {id:sha(Buffer.from(JSON.stringify({revision,hashes:r.hashes,fixedSha:pinned.sha},null,2)+'\n')),revision,payload,files:Object.keys(r.files).length,approvedUI:r.approvedUI};
 }
 const result=(r,a)=>({id:r.id,revision:r.revision,expectedActive:a?.id??null,files:r.files,approvedUI:r.approvedUI,qaOnly:true});
 async function body(req){if(req.headers.get('content-type')!=='application/json')throw fail(415,'JSON required');const reader=req.body?.getReader();if(!reader)throw fail(400,'Body required');let n=0,parts=[];for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>4096){await reader.cancel();throw fail(413,'Body too large');}parts.push(Buffer.from(value));}try{return JSON.parse(Buffer.concat(parts));}catch{throw fail(400,'Invalid JSON');}}
 return async req=>{try{
  const u=new URL(req.url);if(u.origin!==origin||u.search||u.hash)throw fail(400,'Invalid URL');if(principal?.role!=='owner')throw fail(403,'Owner only');
  const path=u.pathname,m=req.method;
  if(m==='POST'){
   const expected=crypto.createHmac('sha256',csrfSecret).update('owner-csrf\0'+principal.token).digest('hex'),actual=req.headers.get('x-csrf-token');
   if(req.headers.get('origin')!==origin||typeof actual!=='string'||Buffer.byteLength(actual)!==64||!crypto.timingSafeEqual(Buffer.from(actual),Buffer.from(expected)))throw fail(403,'CSRF rejected');
   const b=await body(req);
   if(path==='/v1/release/prepare'){if(!exact(b,['revision'])||!hex(b.revision))throw fail(400,'Revision required');const r=await candidate(b.revision);return json(200,result(r,await active()));}
   if(path!=='/v1/release/activate')throw fail(404,'Unknown route');
   if(!exact(b,['revision','id','expectedActive','confirm'])||!hex(b.revision)||!hex(b.id)||!(b.expectedActive===null||hex(b.expectedActive))||b.confirm!==true)throw fail(400,'Explicit preview confirmation required');
   const r=await candidate(b.revision);if(r.id!==b.id)throw fail(409,'Preview changed');
   // One SQL statement: verify current revision and pointer, then append; no BEGIN/COMMIT in D1.
   const write=await q("INSERT INTO qa_publications(seq,id,revision,prior,payload,fixed_sha,created_at) SELECT COALESCE((SELECT max(seq) FROM qa_publications),0)+1,?,?,?,?,?,? WHERE (SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1)=? AND (SELECT id FROM qa_publications ORDER BY seq DESC LIMIT 1) IS ? AND NOT EXISTS(SELECT 1 FROM qa_publications WHERE id=?)",r.id,r.revision,b.expectedActive,r.payload,pinned.sha,new Date(now()).toISOString(),r.revision,b.expectedActive,r.id).run();
   const a=await active(),h=await head();if(a?.id!==r.id||a.fixed_sha!==pinned.sha||h?.revision!==r.revision)throw fail(409,'Preview changed or activation superseded');
   return json(200,{...result(r,a),activated:true,replayed:write.meta.changes===0});
  }
  if(!['GET','HEAD'].includes(m))throw fail(405,'GET or HEAD required');
  // Read the pointer and committed head in one statement; stale releases are unavailable.
  const a=await q('SELECT id,revision,fixed_sha,(SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1) AS current_revision FROM qa_publications ORDER BY seq DESC LIMIT 1').first();
  if(path==='/v1/release/status'&&m==='GET')return json(200,{id:a?.id??null,revision:a?.revision??null,current:!!a&&a.revision===a.current_revision&&a.fixed_sha===pinned.sha,qaOnly:true});
  if(path==='/preview/')return a&&a.revision===a.current_revision&&a.fixed_sha===pinned.sha?new Response(null,{status:302,headers:{...headers,Location:'/releases/'+a.id+'/'}}):json(503,{error:'No current confirmed preview'});
  const match=/^\/releases\/([a-f0-9]{64})\/(.*)$/.exec(path);if(!match)throw fail(404,'Unknown route');if(!a||a.id!==match[1]||a.revision!==a.current_revision||a.fixed_sha!==pinned.sha)throw fail(410,'Preview retired; return to management screen');
  const pathKey=match[2]||'index.html';
  if(!/^(?:index\.html|content\.js|data\/[a-z-]+\.json|assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:jpg|jpeg|png|webp))$/i.test(pathKey)||pathKey.includes('..'))throw fail(404,'Unknown route');
  // One statement pins file bytes, manifest, pointer and current head together.
  const row=await q("SELECT id,revision,fixed_sha,json_extract(payload,'$.hashes') hashes,json_extract(payload,?) content FROM qa_publications WHERE id=? AND fixed_sha=? AND seq=(SELECT max(seq) FROM qa_publications) AND revision=(SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1)",'$.files."'+pathKey+'"',a.id,pinned.sha).first();
  if(!row)throw fail(410,'Preview retired; return to management screen');if(typeof row.content!=='string')throw fail(404,'Unknown route');
  const hashes=JSON.parse(row.hashes),b=Buffer.from(row.content,'base64');if(!Object.hasOwn(hashes,pathKey)||sha(b)!==hashes[pathKey]||sha(Buffer.from(JSON.stringify({revision:row.revision,hashes,fixedSha:row.fixed_sha},null,2)+'\n'))!==row.id)throw fail(503,'Preview integrity failed');
  const mime=pathKey.endsWith('.html')?'text/html; charset=utf-8':pathKey.endsWith('.js')?'text/javascript; charset=utf-8':pathKey.endsWith('.json')?'application/json; charset=utf-8':/\.jpe?g$/i.test(pathKey)?'image/jpeg':/\.png$/i.test(pathKey)?'image/png':'image/webp';
  return new Response(m==='HEAD'?null:b,{headers:{...headers,'Content-Type':mime,'Content-Length':String(b.length),'X-Curragh-Release':row.id}});
 }catch(e){return json(e.status||503,{error:e.status?e.message:'Preview unavailable; reconcile before retry'});}};
}
module.exports={releaseAPI};
