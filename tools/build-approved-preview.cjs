'use strict';
// Explicit local preview staging only; no publication and no write to repository.
const {inventory}=require('./translation-review-report.cjs');
const {sanitize,JSON_FILES}=require('./sanitize-preview-data.cjs');
const {compile:compileUI}=require('./ui-approval.cjs');
const FILES=['.nojekyll','index.html','content.js','data/ui-preview.json','content.json','data/news.json','data/photos.json','data/menu-beer.json','data/menu-whiskey.json','data/menu-cocktails.json','data/menu-soft.json','data/menu-food.json','data/visit.json','data/events.json','data/links.json','data/store-fields.json','data/special-hours.json'];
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
 const photos=cleaned['data/photos.json'],files=FILES.filter(p=>!JSON_FILES.includes(p)&&(!approvedUI||p!=='data/ui-preview.json'));
 for(const [slot,p] of Object.entries(photos)){
  if(p?.approved!==true)continue;
  if(!['interior','drinks','entrance'].includes(slot)||typeof p.path!=='string'||!/^\/assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(jpg|jpeg|png|webp)$/i.test(p.path)||p.path.includes('..')||!p.credit||!p.alt?.ja)throw Error('Invalid approved photo');
  files.push(p.path.slice(1));
 }
 return {files:[...new Set(files)],generated:{...cleaned,'data/i18n-public.json':catalog,...(approvedUI?{'data/ui-preview.json':ui.catalog}:{})},issues:[...result.issues.filter(x=>!String(x.reason).startsWith('source not in current dynamic inventory')),...ui.issues],uiApproved:ui.counts['承認済み']??0,uiMode:approvedUI?'approved-only':'preview-candidate',approved:Object.values(catalog.entries).reduce((n,x)=>n+Object.keys(x).length,0)};
}
function stage(root,target,approvedUI=false){
 const fs=require('node:fs'),path=require('node:path');
 root=fs.realpathSync(root);target=path.resolve(target);
 const outside=(base,p)=>{const rel=path.relative(base,p);return rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel);};
 const parent=fs.realpathSync(path.dirname(target));target=path.join(parent,path.basename(target));
 if(!outside(root,target)||fs.existsSync(target))throw Error('Choose a new directory outside the repository');
 const input=p=>{const f=path.join(root,p);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile())throw Error('Unsafe input '+p);return f;};
 const result=plan(p=>JSON.parse(fs.readFileSync(input(p),'utf8')),approvedUI);
 if(result.issues.length)throw Error('Resolve review/approval issues before staging');
 for(const p of result.files)input(p);
 const html=fs.readFileSync(input('index.html'),'utf8');
 if(!/noindex/i.test(html))throw Error('Preview must retain noindex');
 fs.mkdirSync(target,{recursive:false});
 // If an I/O error occurs, leave the partial output for inspection; never delete or replace.
 for(const p of result.files){const out=path.join(target,p);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(input(p),out,fs.constants.COPYFILE_EXCL);}
 for(const [p,v] of Object.entries(result.generated)){const out=path.join(target,p);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(v,null,2)+'\n',{flag:'wx'});}
 return {target,files:result.files.length+Object.keys(result.generated).length,approved:result.approved,uiApproved:result.uiApproved,uiMode:result.uiMode,previewOnly:true};
}
module.exports={plan,stage};
if(require.main===module){if(process.argv.length!==3&&!(process.argv.length===4&&process.argv[3]==='--approved-ui'))throw Error('Usage: node tools/build-approved-preview.cjs NEW_DIRECTORY_OUTSIDE_REPO [--approved-ui]');const path=require('node:path');console.log(JSON.stringify(stage(path.resolve(__dirname,'..'),process.argv[2],process.argv[3]==='--approved-ui'),null,2));}
