'use strict';
// R56: append-only pending import plan. Never writes canonical records or approves.
const LANG=['en','zh-Hans','ko','pt','fr','de'];
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,n)=>typeof x==='string'&&x.length<=n;
const validSource=x=>str(x,5000)&&x.trim()!==''&&x===x.trim();
const key=(x,type)=>JSON.stringify([type==='ui'?x.key:x.source,x.language]);
const allowed=(x,keys)=>plain(x)&&Object.keys(x).every(k=>keys.includes(k));
function envelope(x,max){
 if(!allowed(x,['version','items'])||x.version!==1||!Array.isArray(x.items)||x.items.length>max)throw Error('Invalid envelope or row limit');
 return x.items;
}
function validRow(x,type){
 const fields=['source','language','translation','status'];
 if(type==='ui')fields.push('key','kind','secondary');
 if(!allowed(x,fields)||!validSource(x.source)||!LANG.includes(x.language)||!str(x.translation,5000)||x.status!=='確認待ち')return false;
 if(type==='ui')return typeof x.key==='string'&&/^(?:ui-\d{2,3}|menu-active|photo-error)$/.test(x.key)&&['hero','text'].includes(x.kind)&&str(x.secondary,500)&&(x.kind==='hero'?x.translation.trim()!==''&&x.translation.length<=500&&x.secondary.trim()!=='':x.translation.trim()!==''&&x.secondary==='');
 return true;
}
function plan({type,batch,current,protectedRecords,rows}){
 if(!['store','ui'].includes(type))throw Error('Choose store or ui');
 const max=type==='ui'?3000:2000;
 const existing=envelope(current,max),blocked=envelope(protectedRecords,max),incoming=envelope(batch,max);
 if(type==='ui'&&blocked.length)throw Error('Unexpected protected records for UI');
 if(!Array.isArray(rows)||rows.length>12000)throw Error('Invalid inventory');
 const own=new Map(),reserved=new Set(),inventory=new Map(),seen=new Set(),changes=[],issues=[];
 function existingKey(x){
  if(!plain(x)||!validSource(x.source)||!LANG.includes(x.language)||type==='ui'&&(typeof x.key!=='string'||!x.key.trim()))throw Error('Malformed existing key; no output');
  return key(x,type);
 }
 for(const x of existing){const k=existingKey(x);if(own.has(k))throw Error('Duplicate existing key; no output');own.set(k,x);}
 for(const x of blocked){const k=existingKey(x);if(reserved.has(k))throw Error('Duplicate approval key; no output');reserved.add(k);}
 for(const x of rows){if(x.type!==type)continue;const k=existingKey(x);if(inventory.has(k))throw Error('Duplicate inventory key');inventory.set(k,x);}
 for(const [index,x] of incoming.entries()){
  const fail=reason=>issues.push({index,reason});
  if(!validRow(x,type)){fail('invalid pending row');continue;}
  const k=key(x,type);
  if(seen.has(k)){fail('duplicate input key');continue;}seen.add(k);
  if(reserved.has(k)){fail('protected approval exists');continue;}
  if(own.has(k)){const old=own.get(k);if(old.status==='確認待ち'&&Object.keys(x).length===Object.keys(old).length&&Object.keys(x).every(f=>x[f]===old[f])){changes.push({index,action:'unchanged',key:k});continue;}fail('existing record differs or is not pending');continue;}
  const live=inventory.get(k);
  if(!live||live.source!==x.source){fail('source absent or changed');continue;}
  if(live.registered!==false){fail('inventory already registered');continue;}
  if(!['既存試作訳・未正式承認','候補あり・未承認','未翻訳','確認待ち'].includes(live.status)){fail('inventory status not importable');continue;}
  if(type==='ui'&&(live.kind!==x.kind||live.secondary!==x.secondary)||live.translation!==x.translation){fail('candidate changed; refresh worklist');continue;}
  changes.push({index,action:'append',key:k});
 }
 const additions=changes.filter(x=>x.action==='append');
 if(existing.length+additions.length>max)issues.push({reason:'merged row limit exceeded'});
 const ok=issues.length===0;
 return {ok,type,destination:type==='ui'?'data/ui-approvals.json':'data/translation-reviews.json',before:existing.length,after:ok?existing.length+additions.length:existing.length,added:ok?additions.length:0,unchanged:changes.filter(x=>x.action==='unchanged').length,changes,issues,merged:ok?{version:1,items:[...existing,...additions.map(x=>incoming[x.index])]}:null};
}
module.exports={plan};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
 const {buildRows}=require('./build-review-worklist.cjs');
 const {sanitize}=require('./sanitize-preview-data.cjs');
 const root=fs.realpathSync(path.resolve(__dirname,'..'));
 const [type,batchPath,out,...extra]=process.argv.slice(2);
 if(!['store','ui'].includes(type)||!batchPath||extra.length)throw Error('Usage: node tools/plan-pending-import.cjs store|ui INPUT_JSON [NEW_OUTPUT_DIRECTORY_OUTSIDE_REPO]');
 const hashes={},cache=new Map();const read=p=>{if(cache.has(p))return cache.get(p);const f=path.join(root,p);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile())throw Error('Unsafe input '+p);const b=fs.readFileSync(f);if(b.length>8000000)throw Error('Oversized input '+p);hashes[p]=crypto.createHash('sha256').update(b).digest('hex');const v=JSON.parse(b.toString('utf8'));cache.set(p,v);return v;};
 if(!fs.statSync(batchPath).isFile())throw Error('Batch must be a file');const raw=fs.readFileSync(batchPath);if(raw.length>8000000)throw Error('Oversized batch');
 const batch=JSON.parse(raw.toString('utf8')),clean=sanitize(read);
 const rows=buildRows(p=>Object.hasOwn(clean,p)?clean[p]:read(p));
 const current=read(type==='ui'?'data/ui-approvals.json':'data/translation-reviews.json');
 const protectedRecords=type==='ui'?{version:1,items:[]}:read('data/translation-approvals.json');
 const result=plan({type,batch,current,protectedRecords,rows});
 // Re-read all input bytes before output; abort on changes. This is not a write lease.
 for(const [p,h] of Object.entries(hashes))if(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')!==h)throw Error('Source changed during planning');
 const {merged,...summary}=result;
 const report={...summary,sourceSHA256:hashes,batchSHA256:crypto.createHash('sha256').update(raw).digest('hex'),canonicalWrite:false,approval:false};
 if(out&&result.ok){const parent=fs.realpathSync(path.dirname(path.resolve(out))),dest=path.join(parent,path.basename(out)),rel=path.relative(root,dest);if(!(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))||fs.existsSync(dest))throw Error('Choose a new directory outside the repository');fs.mkdirSync(dest,{recursive:false});fs.writeFileSync(path.join(dest,'merged-pending.json'),JSON.stringify(merged,null,2)+'\n',{flag:'wx'});fs.writeFileSync(path.join(dest,'report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});}
 console.log(JSON.stringify(report,null,2));if(!result.ok)process.exitCode=2;
}
