'use strict';
const {sha,PUBLIC}=require('./release-r103.cjs');
const {project,INPUTS}=require('./project-r102.cjs');
const {P,raw}=require('./store-interface-r105.cjs');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exact=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const fail=(status,message)=>Object.assign(Error(message),{status});
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
const hashMap=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,sha(v)]));
const CAP=750000;
// Pinned static manifest is generated once from the approved build inputs. No static bytes in D1.
const photo=/^assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:jpg|jpeg|png|webp)$/i;
const video=/^assets\/video\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.mp4$/i;
let configCache=null;
function configFixed(pinned){
 if(configCache?.pinned===pinned)return configCache.value;
 const text=pinned.text;if(typeof text!=='string'||Buffer.byteLength(text)>CAP||!hex(pinned.sha)||sha(text)!==pinned.sha)throw fail(503,'Pinned preview inputs unavailable');
 const j=JSON.parse(text);if(!exact(j,['fixed','manifest','approvedUI'])||!Number.isSafeInteger(j.approvedUI)||j.approvedUI<0)throw fail(503,'Invalid fixed inputs');
 const fixed=Object.fromEntries(Object.entries(j.fixed).map(([k,v])=>{if(typeof v!=='string')throw fail(503,'Invalid fixed bytes');const b=Buffer.from(v,'base64');if(b.toString('base64')!==v)throw fail(503,'Invalid fixed bytes');return [k,b];}));
 if(!exact(fixed,INPUTS.filter(k=>!P.includes(k)))||!j.manifest||typeof j.manifest!=='object'||Array.isArray(j.manifest))throw fail(503,'Invalid fixed inventory');
 const required=['index.html','content.js','data/ui-preview.json'];
 for(const k of required)if(!Object.hasOwn(j.manifest,k))throw fail(503,'Missing static file');
 for(const [k,v] of Object.entries(j.manifest)){if((!required.includes(k)&&!photo.test(k)&&!video.test(k))||k.includes('..')||!exact(v,['sha256','bytes'])||!hex(v.sha256)||!Number.isSafeInteger(v.bytes)||v.bytes<1||v.bytes>25*1024*1024)throw fail(503,'Invalid static manifest');}
 const value={fixed,manifest:j.manifest,approvedUI:j.approvedUI};configCache={pinned,value};return value;
}
let candidateCache=null;
function releaseAPI(db,{origin,pinned,principal,csrfSecret,now=Date.now,crypto,staticBinding}){
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const active=()=>q('SELECT id,revision,fixed_sha FROM qa_publications ORDER BY seq DESC LIMIT 1').first();
 const head=()=>q('SELECT revision,documents FROM revisions ORDER BY seq DESC LIMIT 1').first();
 async function candidate(revision){
  if(!staticBinding?.fetch)throw fail(503,'Static binding unavailable');
  const row=await head();if(!row||row.revision!==revision)throw fail(409,'Revision changed');
  // Cache only one exact committed document string, pinned build identity and DB object.
  // Every activation still uses authoritative SQL CAS; a stale warm cache cannot activate.
  if(candidateCache?.db===db&&candidateCache.pinned===pinned&&candidateCache.revision===revision&&candidateCache.documents===row.documents)return candidateCache.value;
  const {fixed,manifest,approvedUI}=configFixed(pinned);let p;
  try{const input={...fixed,...raw(row)};p=project({revision,raw:input,expectedHashes:hashMap(input)});
   const slots=JSON.parse(p.files['data/photos.json'].toString('utf8'));
   const photos=[...new Set(Object.values(slots).map(v=>v.path.slice(1)))].sort();
   if(JSON.stringify(photos)!==JSON.stringify(Object.keys(manifest).filter(k=>photo.test(k)).sort()))throw Error('Photo manifest mismatch');
  }catch{throw fail(422,'Preview validation failed; check calendar and approved data');}
  const hashes=Object.fromEntries(Object.keys({...p.files,...manifest}).sort().map(k=>[k,Object.hasOwn(manifest,k)?manifest[k].sha256:sha(p.files[k])]));
  const payload=JSON.stringify({hashes,files:Object.fromEntries(Object.entries(p.files).map(([k,v])=>[k,v.toString('base64')]))});
  if(Buffer.byteLength(payload)>CAP)throw fail(413,'Preview exceeds isolated QA size limit');
  const value={id:sha(Buffer.from(JSON.stringify({revision,hashes,fixedSha:pinned.sha},null,2)+'\n')),revision,payload,files:Object.keys(hashes).length,approvedUI};
  candidateCache={db,pinned,revision,documents:row.documents,value};return value;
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
   if(path==='/v1/release/prepare'){if(!exact(b,['revision'])||!hex(b.revision))throw fail(400,'Revision required');const r=await candidate(b.revision);const a=await q('SELECT (SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1) AS current_revision,(SELECT id FROM qa_publications ORDER BY seq DESC LIMIT 1) AS id').first();if(a?.current_revision!==r.revision)throw fail(409,'Revision changed');return json(200,result(r,a));}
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
  if(!/^(?:index\.html|content\.js|data\/[a-z-]+\.json|assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:jpg|jpeg|png|webp)|assets\/video\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.mp4)$/i.test(pathKey)||pathKey.includes('..'))throw fail(404,'Unknown route');
  // One statement pins file bytes, manifest, pointer and current head together.
  const row=await q("SELECT id,revision,fixed_sha,json_extract(payload,'$.hashes') hashes,json_extract(payload,?) content FROM qa_publications WHERE id=? AND fixed_sha=? AND seq=(SELECT max(seq) FROM qa_publications) AND revision=(SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1)",'$.files."'+pathKey+'"',a.id,pinned.sha).first();
  if(!row)throw fail(410,'Preview retired; return to management screen');
  const hashes=JSON.parse(row.hashes);if(sha(Buffer.from(JSON.stringify({revision:row.revision,hashes,fixedSha:row.fixed_sha},null,2)+'\n'))!==row.id)throw fail(503,'Preview integrity failed');
  if(!Object.hasOwn(hashes,pathKey))throw fail(404,'Unknown route');
  const {manifest}=configFixed(pinned);let b;
  if(Object.hasOwn(manifest,pathKey)){
   const v=manifest[pathKey];if(row.content!==null&&row.content!==undefined||hashes[pathKey]!==v.sha256||!staticBinding?.fetch)throw fail(503,'Static binding unavailable');
   const resp=await staticBinding.fetch(new Request(origin+'/__r107_static/'+v.sha256+'/'+pathKey,{method:'GET',headers:{'Accept-Encoding':'identity'}}));
   if(resp.status!==200||resp.headers.get('content-length')!==String(v.bytes))throw fail(503,'Static file unavailable');
   // Fail closed on mismatched bytes, including a misconfigured asset binding.
   // Full-body verification is deliberately conservative for QA; large video CPU is unmeasured.
   const reader=resp.body?.getReader();if(!reader)throw fail(503,'Static file unavailable');let n=0,parts=[];
   for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>v.bytes){await reader.cancel();throw fail(503,'Static file size mismatch');}parts.push(Buffer.from(value));}
   b=Buffer.concat(parts);if(n!==v.bytes||sha(b)!==v.sha256)throw fail(503,'Static file integrity failed');
  }else{if(typeof row.content!=='string')throw fail(503,'Dynamic file missing');b=Buffer.from(row.content,'base64');if(sha(b)!==hashes[pathKey])throw fail(503,'Preview integrity failed');}
  const mime=pathKey.endsWith('.html')?'text/html; charset=utf-8':pathKey.endsWith('.js')?'text/javascript; charset=utf-8':pathKey.endsWith('.json')?'application/json; charset=utf-8':video.test(pathKey)?'video/mp4':/\.jpe?g$/i.test(pathKey)?'image/jpeg':/\.png$/i.test(pathKey)?'image/png':'image/webp';
  const common={...headers,'Content-Type':mime,'X-Curragh-Release':row.id};
  if(video.test(pathKey)){
   const range=req.headers.get('range');const h={...common,'Accept-Ranges':'bytes'};
   if(range&&m==='GET'){
    const r=/^bytes=(\d*)-(\d*)$/.exec(range);let start,end;
    if(r&&(r[1]||r[2])){if(r[1]){start=Number(r[1]);end=r[2]?Math.min(Number(r[2]),b.length-1):b.length-1;}else{const suffix=Number(r[2]);start=Math.max(0,b.length-suffix);end=b.length-1;}}
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=b.length||end<start)return new Response(null,{status:416,headers:{...h,'Content-Range':'bytes */'+b.length}});
    return new Response(b.subarray(start,end+1),{status:206,headers:{...h,'Content-Length':String(end-start+1),'Content-Range':`bytes ${start}-${end}/${b.length}`}});
   }
   return new Response(m==='HEAD'?null:b,{headers:{...h,'Content-Length':String(b.length)}});
  }
  return new Response(m==='HEAD'?null:b,{headers:{...common,'Content-Length':String(b.length)}});
 }catch(e){return json(e.status||503,{error:e.status?e.message:'Preview unavailable; reconcile before retry'});}};
}
module.exports={releaseAPI};
