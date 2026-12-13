'use strict';
// Isolated candidate. Existing R85 remains the authority for guest beer and events.
const crypto=require('node:crypto'),legacy=require('./prior/plan-r85.cjs');
const categories={beer:'data/menu-beer.json',whiskey:'data/menu-whiskey.json',cocktails:'data/menu-cocktails.json',soft:'data/menu-soft.json',food:'data/menu-food.json'};
const P=[...legacy.P,...Object.values(categories).slice(1)];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),exact=(x,k)=>plain(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clone=x=>JSON.parse(JSON.stringify(x));
const text=(s,max,required=false)=>typeof s==='string'&&s===s.trim()&&s.length<=max&&(!required||s.length>0)&&!/[\x00-\x1f\x7f]/.test(s);
const price=x=>Number.isInteger(x)&&x>=0&&x<=1000000;
const key=s=>s.normalize('NFKC').toLowerCase();
const prefix='ゲストビール：';
function project(raw){
 if(!exact(raw,P))throw Error('Invalid document set');
 const docs={},sourceHashes={},rows=[];
 const previous=legacy.snapshot(Object.fromEntries(legacy.P.map(p=>[p,raw[p]])));
 for(const p of P){const b=raw[p];if(!Buffer.isBuffer(b)||b.length>2000000)throw Error('Invalid document');docs[p]=JSON.parse(b);sourceHashes[p]=sha(b);}
 rows.push(...previous.rows);
 for(const [type,p] of Object.entries(categories)){
  const d=docs[p];if(!plain(d)||!Array.isArray(d.items)||d.items.length>80)throw Error('Invalid menu');
  d.items.forEach((r,index)=>{
   if(!plain(r)||!plain(r.name)||!text(r.name.ja,100,true)||r.name.en!==undefined&&!text(r.name.en,160)||!price(r.price)||r.hidden!==undefined&&typeof r.hidden!=='boolean')throw Error('Invalid menu row');
   if(type==='beer'&&r.name.ja.startsWith(prefix))return;
   rows.push({id:sha(JSON.stringify([p,sourceHashes[p],index])),type,index,value:{name:r.name.ja,english:r.name.en??'',price:r.price,hidden:r.hidden??false}});
  });
 }
 return {docs,sourceHashes,rows};
}
function snapshot(raw){const p=project(raw);return {kind:'CURRAGH-R99-snapshot',sourceHashes:p.sourceHashes,rows:p.rows.map(({index,...r})=>r)};}
function plan(raw,batch){
 const p=project(raw);
 if(!exact(batch,['kind','sourceHashes','operations'])||batch.kind!=='CURRAGH-R99-review'||!exact(batch.sourceHashes,P)||P.some(k=>batch.sourceHashes[k]!==p.sourceHashes[k])||!Array.isArray(batch.operations)||batch.operations.length>450)throw Error('Invalid or stale review');
 const oldOps=batch.operations.filter(o=>o?.type==='guest'||o?.type==='event');
 const old=legacy.plan(Object.fromEntries(legacy.P.map(k=>[k,raw[k]])),{kind:'CURRAGH-R85-review',sourceHashes:Object.fromEntries(legacy.P.map(k=>[k,p.sourceHashes[k]])),operations:oldOps});
 const docs={...clone(p.docs),...old.values},ids=new Map(p.rows.map(r=>[r.id,r])),seen=new Set(),changedMenus=new Set();
 for(const o of batch.operations){
  if(o?.type==='guest'||o?.type==='event')continue;
  if(!plain(o)||!Object.hasOwn(categories,o.type)||!['add','edit'].includes(o.action)||!exact(o,o.action==='edit'?['action','type','id','value']:['action','type','value']))throw Error('Invalid menu operation');
  const v=o.value,pth=categories[o.type],items=docs[pth].items;
  if(!exact(v,['name','english','price','hidden'])||!text(v.name,100,true)||v.name.startsWith(prefix)||!text(v.english,160)||!price(v.price)||typeof v.hidden!=='boolean')throw Error('Invalid menu value');
  if(o.action==='add'){items.push({name:{ja:v.name,...(v.english?{en:v.english}:{})},price:v.price,hidden:v.hidden});changedMenus.add(pth);continue;}
  const r=ids.get(o.id);if(!r||r.type!==o.type||seen.has(o.id))throw Error('Unknown or duplicate row');seen.add(o.id);
  if(v.name!==r.value.name||v.english!==r.value.english)throw Error('Existing translations are protected; hide old row and add new');
  if(v.price!==r.value.price){items[r.index].price=v.price;changedMenus.add(pth);}
  if(v.hidden!==r.value.hidden){items[r.index].hidden=v.hidden;changedMenus.add(pth);}
 }
 for(const pth of Object.values(categories)){
  if(docs[pth].items.length>80)throw Error('Menu row limit');
  if(!changedMenus.has(pth))continue;
  const active=new Set();for(const r of docs[pth].items){if(r.hidden===true)continue;const k=key(r.name.ja);if(active.has(k))throw Error('Duplicate active menu name');active.add(k);}
 }
 return {sourceHashes:p.sourceHashes,changed:P.filter(k=>!same(p.docs[k],docs[k])),values:docs,applied:false,approvalRequired:true};
}
module.exports={P,categories,snapshot,plan};
