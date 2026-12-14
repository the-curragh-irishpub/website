'use strict';
// R103 isolated delivery candidate; no production publishing or live storage.
const crypto=require('node:crypto');
const {JSON_FILES}=require('./sanitize-preview-data.cjs');
const {compile}=require('./ui-approval.cjs');
const PUBLIC=[...JSON_FILES,'data/i18n-public.json'];
const STATIC=['index.html','content.js','data/ui-preview.json','data/ui-approvals.json'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const exact=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const json=b=>JSON.parse(b.toString('utf8'));
const bytes=v=>Buffer.from(JSON.stringify(v,null,2)+'\n');
const photo=/^assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:jpg|jpeg|png|webp)$/i;
function verified(map,hashes,keys){
 if(!exact(map,keys)||!exact(hashes,keys))throw Error('Exact pinned inventory required');
 for(const p of keys)if(!Buffer.isBuffer(map[p])||!hex(hashes[p])||sha(map[p])!==hashes[p])throw Error('Input hash mismatch: '+p);
}
function build({projection,staticFiles,staticHashes,assets,assetHashes,expectedRevision}){
 const {files,receipt}=projection;
 if(!hex(expectedRevision)||receipt?.revision!==expectedRevision||receipt.previewOnly!==true||receipt.published!==false)throw Error('Expected committed revision required');
 verified(files,receipt.outputHashes,PUBLIC);verified(staticFiles,staticHashes,STATIC);
 const html=staticFiles['index.html'].toString('utf8'),script=staticFiles['content.js'].toString('utf8');
 if(!/<meta content="noindex,nofollow,noarchive" name="robots"\/>/.test(html)||/<base\b/i.test(html)||[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map(x=>x[1]).join()!=='content.js')throw Error('Unsupported preview HTML');
 const old='img.src=p.src;',next="img.src='./'+p.src.slice(1);";
 if(script.split(old).length!==2)throw Error('Photo path anchor changed');
 const ui=compile(json(staticFiles['data/ui-preview.json']),json(staticFiles['data/ui-approvals.json']));if(ui.issues.length)throw Error('Static UI approval integrity');
 const slots=json(files['data/photos.json']),paths=[];
 for(const [k,p] of Object.entries(slots)){if(!['interior','drinks','entrance'].includes(k)||p?.approved!==true||typeof p.path!=='string'||!p.path.startsWith('/')||!photo.test(p.path.slice(1))||p.path.includes('..'))throw Error('Invalid photo inventory');paths.push(p.path.slice(1));}
 const unique=[...new Set(paths)];verified(assets,assetHashes,unique);
 for(const p of unique){const b=assets[p];if(!b.length||b.length>10000000||(/\.jpe?g$/i.test(p)?!(b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217):/\.png$/i.test(p)?b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a':b.subarray(0,4).toString()!=='RIFF'||b.subarray(8,12).toString()!=='WEBP'))throw Error('Photo signature mismatch: '+p);}
 const payload={...files,'index.html':Buffer.from(html),'content.js':Buffer.from(script.replace(old,next)),'data/ui-preview.json':bytes(ui.catalog),...assets};
 const hashes=Object.fromEntries(Object.keys(payload).sort().map(p=>[p,sha(payload[p])]));
 const id=sha(bytes({revision:expectedRevision,hashes}));
 return {id,revision:expectedRevision,files:payload,hashes,approvedUI:ui.counts['承認済み']??0};
}
function contentType(p){return p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.json')?'application/json; charset=utf-8':/\.jpe?g$/i.test(p)?'image/jpeg':/\.png$/i.test(p)?'image/png':'image/webp';}
// In-memory rehearsal of immutable generations and compare-and-swap pointer.
// A production implementation must supply durable atomic pointer/storage and auth.
function registry(origin){
 if(new URL(origin).origin!==origin||!/^https?:\/\//.test(origin))throw Error('Explicit origin required');
 const versions=new Map(),servable=new Set();let active=null;
 function stage(r){
  if(!hex(r.id)||!hex(r.revision))throw Error('Bad release');const keys=Object.keys(r.hashes).sort(),required=[...PUBLIC,'index.html','content.js','data/ui-preview.json'];
  if(!required.every(k=>keys.includes(k))||keys.some(k=>!required.includes(k)&&(!photo.test(k)||k.includes('..'))))throw Error('Bad release inventory');
  verified(r.files,r.hashes,keys);const hashes=Object.fromEntries(keys.map(k=>[k,r.hashes[k]]));if(sha(bytes({revision:r.revision,hashes}))!==r.id)throw Error('Release identity mismatch');
  if(!versions.has(r.id))versions.set(r.id,{files:Object.fromEntries(keys.map(k=>[k,Buffer.from(r.files[k])])),hashes});return r.id;
 }
 function activate(id,expected,{retainPrevious=false}={}){if(active!==expected||!versions.has(id)||typeof retainPrevious!=='boolean')return false;const old=active;if(!retainPrevious)servable.clear();else if(old)servable.add(old);servable.add(id);active=id;return true;}
 const base={'X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 const fail=(status,headers={})=>new Response(null,{status,headers:{...base,'Cache-Control':'no-store',...headers}});
 function serve(req){
  const u=new URL(req.url);if(u.origin!==origin||u.search||u.hash)return fail(404);
  if(!['GET','HEAD'].includes(req.method))return fail(405,{Allow:'GET, HEAD'});
  if(u.pathname==='/')return active?fail(302,{Location:'/releases/'+active+'/'}):fail(503);
  const m=/^\/releases\/([a-f0-9]{64})\/(.*)$/.exec(u.pathname);if(!m||!versions.has(m[1]))return fail(404);
  if(!servable.has(m[1]))return fail(410);
  const r=versions.get(m[1]),p=m[2]||'index.html';if(!Object.hasOwn(r.files,p))return fail(404);
  const etag='"'+r.hashes[p]+'"',headers={...base,'Content-Type':contentType(p),'Cache-Control':'private, no-cache, must-revalidate',ETag:etag,'X-Curragh-Release':m[1]};
  if(req.headers.get('If-None-Match')?.split(',').some(x=>['*',etag,'W/'+etag].includes(x.trim())))return new Response(null,{status:304,headers});
  return new Response(req.method==='HEAD'?null:Buffer.from(r.files[p]),{status:200,headers:{...headers,'Content-Length':String(r.files[p].length)}});
 }
 return {stage,activate,serve,current:()=>active};
}
module.exports={build,registry,PUBLIC,STATIC,sha};
