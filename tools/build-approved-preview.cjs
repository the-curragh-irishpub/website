'use strict';
// Explicit local preview staging only; no publication and no write to repository.
const {inventory}=require('./translation-review-report.cjs');
const {sanitize,JSON_FILES}=require('./sanitize-preview-data.cjs');
const {compile:compileUI}=require('./ui-approval.cjs');
const FILES=['.nojekyll','index.html','content.js','content.json','data/news.json','data/photos.json','data/menu-beer.json','data/menu-whiskey.json','data/menu-cocktails.json','data/menu-soft.json','data/menu-food.json','data/visit.json','data/events.json','data/links.json','data/store-fields.json','data/special-hours.json'];
function plan(read,approvedUI=false){
 const ui=compileUI(read('data/ui-preview.json'),read('data/ui-approvals.json'));
 const cleaned=sanitize(read);
 const result=inventory(p=>Object.hasOwn(cleaned,p)?cleaned[p]:read(p)),entries=Object.create(null);
 for(const row of result.rows){
  if(row.status!=='承認済み')continue;
  if(!Object.hasOwn(entries,row.source))entries[row.source]=Object.create(null);
  entries[row.source][row.language]=row.displayTranslation;
 }
 const catalog={version:1,entries};
 // Reconstruct candidate UI from validated fields; do not copy private metadata.
 const uiEntries=Object.create(null);
 for(const row of ui.rows){if(!Object.hasOwn(uiEntries,row.key))uiEntries[row.key]={source:row.source,kind:row.kind,translations:Object.create(null)};uiEntries[row.key].translations[row.language]=row.kind==='hero'?[row.translation,row.secondary]:row.translation;}
 const candidateUI={version:1,status:'preview-candidate',entries:uiEntries};
 const photos=cleaned['data/photos.json'],files=FILES.filter(p=>!JSON_FILES.includes(p)&&(!approvedUI||p!=='data/ui-preview.json'));
 for(const [slot,p] of Object.entries(photos)){
  if(p?.approved!==true)continue;
  if(!['interior','drinks','entrance'].includes(slot)||typeof p.path!=='string'||!/^\/assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(jpg|jpeg|png|webp)$/i.test(p.path)||p.path.includes('..')||!p.credit||!p.alt?.ja)throw Error('Invalid approved photo');
  files.push(p.path.slice(1));
 }
 return {files:[...new Set(files)],generated:{...cleaned,'data/i18n-public.json':catalog,'data/ui-preview.json':approvedUI?ui.catalog:candidateUI},issues:[...result.issues.filter(x=>!String(x.reason).startsWith('source not in current dynamic inventory')),...ui.issues],uiApproved:ui.counts['承認済み']??0,uiMode:approvedUI?'approved-only':'preview-candidate',approved:Object.values(catalog.entries).reduce((n,x)=>n+Object.keys(x).length,0)};
}
// R62: exact payload verification, no deployment or source modification.
function assertPreviewHTML(html){
 if(typeof html!=='string'||!/<head(?:\s[^>]*)?>[\s\S]*?<\/head>/i.test(html))throw Error('Missing HTML head');
 const head=html.match(/<head(?:\s[^>]*)?>([\s\S]*?)<\/head>/i)[1].replace(/<!--[\s\S]*?-->/g,'');
 const robots=[];
 for(const m of head.matchAll(/<meta\b[^>]*>/gi)){
  const attrs=Object.create(null);
  for(const a of m[0].matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)){
   const k=a[1].toLowerCase();if(Object.hasOwn(attrs,k))throw Error('Duplicate meta attribute');attrs[k]=a[2]??a[3]??a[4];
  }
  if((attrs.name??'').toLowerCase()==='robots')robots.push((attrs.content??'').toLowerCase().split(',').map(x=>x.trim()).sort().join(','));
 }
 if(robots.length!==1||robots[0]!=='noarchive,nofollow,noindex')throw Error('Preview requires exact robots directives');
}
function exactPaths(actual,expected){
 if(!Array.isArray(actual)||!Array.isArray(expected))throw Error('Invalid file inventory');
 const a=new Set(actual),b=new Set(expected);
 if(a.size!==actual.length||b.size!==expected.length||a.size!==b.size||[...a].some(p=>!b.has(p)))throw Error('Unexpected or missing preview files');
 return true;
}
function packageBytes(root,approvedUI=false){
 const fs=require('node:fs'),path=require('node:path');
 root=fs.realpathSync(root);const cache=new Map();
 const readBytes=p=>{if(cache.has(p))return cache.get(p);const f=path.join(root,p);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile())throw Error('Unsafe input '+p);const bytes=fs.readFileSync(f);if(bytes.length>25000000)throw Error('Oversized source '+p);cache.set(p,bytes);return bytes;};
 const result=plan(p=>JSON.parse(readBytes(p).toString('utf8')),approvedUI);
 if(result.issues.length)throw Error('Resolve review/approval issues before staging');
 const payload=new Map();
 for(const p of result.files)payload.set(p,readBytes(p));
 for(const [p,v] of Object.entries(result.generated)){if(payload.has(p))throw Error('Duplicate output path');payload.set(p,Buffer.from(JSON.stringify(v,null,2)+'\n','utf8'));}
 assertPreviewHTML(payload.get('index.html').toString('utf8'));
 function unchanged(){for(const [p,bytes] of cache){const f=path.join(root,p);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile()||!fs.readFileSync(f).equals(bytes))throw Error('Source changed '+p);}}
 unchanged();return {root,payload,result,unchanged};
}
function verifyTree(target,payload){
 const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
 const root=path.resolve(target);if(fs.realpathSync(root)!==root||!fs.lstatSync(root).isDirectory())throw Error('Unsafe preview root');
 const allowedDirs=new Set(['']);for(const name of payload.keys()){let p=path.posix.dirname(name);while(p!=='.'){allowedDirs.add(p);p=path.posix.dirname(p);}}
 const actual=[],sha256={};
 function walk(dir=''){for(const name of fs.readdirSync(path.join(root,dir))){const rel=dir?dir+'/'+name:name,f=path.join(root,rel),stat=fs.lstatSync(f);if(stat.isSymbolicLink())throw Error('Symlink in preview '+rel);if(stat.isDirectory()){if(!allowedDirs.has(rel))throw Error('Unexpected preview directory '+rel);walk(rel);}else if(stat.isFile()){if(!payload.has(rel))throw Error('Unexpected preview file '+rel);const expected=payload.get(rel);if(stat.size!==expected.length)throw Error('Preview bytes differ '+rel);const bytes=fs.readFileSync(f);if(!bytes.equals(expected))throw Error('Preview bytes differ '+rel);actual.push(rel);sha256[rel]=crypto.createHash('sha256').update(bytes).digest('hex');}else throw Error('Unsupported preview entry '+rel);}}
 walk();exactPaths(actual,[...payload.keys()]);return {files:actual.length,sha256};
}
function safeTarget(root,target){
 const fs=require('node:fs'),path=require('node:path');target=path.resolve(target);const parent=fs.realpathSync(path.dirname(target));target=path.join(parent,path.basename(target));const rel=path.relative(root,target);if(!(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel)))throw Error('Preview must be outside repository');return target;
}
function stage(root,target,approvedUI=false){
 const fs=require('node:fs'),path=require('node:path');const prepared=packageBytes(root,approvedUI);target=safeTarget(prepared.root,target);if(fs.existsSync(target))throw Error('Choose a new directory outside the repository');
 prepared.unchanged();fs.mkdirSync(target,{recursive:false});
 // Leave failed partial output untouched for inspection; never delete or overwrite.
 for(const [p,bytes] of prepared.payload){const out=path.join(target,p);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,bytes,{flag:'wx'});}
 const verified=verifyTree(target,prepared.payload);prepared.unchanged();
 return {target,...verified,approved:prepared.result.approved,uiApproved:prepared.result.uiApproved,uiMode:prepared.result.uiMode,previewOnly:true};
}
function audit(root,target,approvedUI=false){
 const prepared=packageBytes(root,approvedUI);target=safeTarget(prepared.root,target);const verified=verifyTree(target,prepared.payload);prepared.unchanged();return {target,...verified,uiMode:prepared.result.uiMode,previewOnly:true,readOnly:true};
}
module.exports={plan,stage,audit,assertPreviewHTML,exactPaths,verifyTree};
if(require.main===module){
 const path=require('node:path'),args=process.argv.slice(2),check=args[0]==='--audit';if(check)args.shift();
 if(args.length!==1&&!(args.length===2&&args[1]==='--approved-ui'))throw Error('Usage: node tools/build-approved-preview.cjs [--audit] DIRECTORY_OUTSIDE_REPO [--approved-ui]');
 console.log(JSON.stringify((check?audit:stage)(path.resolve(__dirname,'..'),args[0],args[1]==='--approved-ui'),null,2));
}
