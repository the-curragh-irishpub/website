'use strict';
// Read-only review inventory. No network, no translation generation, no file writes.
const {compile,pendingBatch,key}=require('./translation-approval.cjs');
const LANG=['en','zh-Hans','ko','pt','fr','de'];
function inventory(read){
 const base=read('data/i18n-reviewed.json'),candidate=read('data/i18n.json'),review=read('data/translation-reviews.json'),settings=read('data/store-fields.json');
 if(base.version!==1||candidate.version!==1||review.version!==1||!base.entries||!candidate.entries||!Array.isArray(review.items)||review.items.length>2000)throw Error('Invalid catalog');
 const compiled=compile(review,read('data/translation-approvals.json'));
 const sources=new Map(),keys=new Map(),issues=compiled.issues.slice();
 const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=5000;
 const add=(source,path)=>{if(!text(source))return;source=source.trim();if(!sources.has(source))sources.set(source,[]);sources.get(source).push(path);};
 const pair=(x,p)=>add(x?.ja,p);
 const store=read('content.json');pair(store.address,'content.json/address');for(const k of ['hours','holiday'])if(settings[k]?.mode==='原文表示')pair(store[k],'content.json/'+k);
 pair(read('data/news.json').notice,'data/news.json/notice');
 const visit=read('data/visit.json');for(const k of ['station','payment','groups','seating','admission'])if(!['seating','admission'].includes(k)||settings[k]?.mode==='原文表示')pair(visit[k],'data/visit.json/'+k);
 for(const name of ['beer','whiskey','cocktails','soft','food']){const path='data/menu-'+name+'.json';for(const [i,x] of (read(path).items??[]).entries())if(x?.hidden!==true)pair(x?.name,path+'/items/'+i+'/name');}
 for(const [name,fields] of [['events',['title','schedule','description']],['links',['title','description']]]){const path='data/'+name+'.json';for(const [i,x] of (read(path).items??[]).entries())if(x?.hidden!==true)for(const k of fields)add(x?.[k],path+'/items/'+i+'/'+k);}
 for(const [k,x] of Object.entries(read('data/photos.json')))if(x?.approved===true&&x.path)pair(x.alt,'data/photos.json/'+k+'/alt');
 for(const [i,x] of review.items.entries()){
  if(!text(x?.source)||x.source!==x.source.trim()||!LANG.includes(x.language)){issues.push({index:i,reason:'invalid key'});continue;}
  const key=JSON.stringify([x.source,x.language]);if(keys.has(key)){keys.set(key,null);issues.push({index:i,reason:'duplicate'});}else keys.set(key,x);
  if(!sources.has(x.source))issues.push({index:i,reason:'source not in current dynamic inventory (may be static or obsolete)'});
 }
 const rows=[];for(const [source,paths] of sources)for(const language of LANG){
  const k=JSON.stringify([source,language]),x=keys.get(k),old=Object.hasOwn(base.entries,source)?base.entries[source]?.[language]:null,gen=Object.hasOwn(candidate.entries,source)?candidate.entries[source]?.[language]:null;
  let status,translation=null;
  if(keys.has(k)){status=compiled.states.get(k)??'不正・要修正';if(status==='承認済み')translation=compiled.catalog.entries[source]?.[language]??null;}
  else if(text(old)){status='既存試作訳・未正式承認';}
  else status=text(gen)?'候補あり・未承認':'未翻訳';
  rows.push({source,language,paths,status,displayTranslation:translation,candidate:text(gen)?gen:text(old)?old:null,reviewText:text(x?.translation)?x.translation:null});
 }
 const counts={};for(const row of rows)counts[row.status]=(counts[row.status]??0)+1;
 return {scope:'current dynamic Japanese source inventory; exact-text comparison, not historical field diff; static UI and generated schedule/price labels excluded',sources:sources.size,counts,issues,rows};
}
module.exports={inventory,pendingBatch};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');const args=process.argv.slice(2);if(args.length>1||args.length===1&&args[0]!=='--pending')throw Error('Usage: node tools/translation-review-report.cjs [--pending]');const result=inventory(p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8')));console.log(JSON.stringify(args[0]==='--pending'?pendingBatch(result.rows):result,null,2));}
