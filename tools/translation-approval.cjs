'use strict';
// R50: exact-match approval snapshots. Pure, no external services.
const LANG=['en','zh-Hans','ko','pt','fr','de'];
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=5000;
const validKey=x=>x&&text(x.source)&&x.source===x.source.trim()&&LANG.includes(x.language);
const key=x=>JSON.stringify([x.source,x.language]);
function index(data){
 if(!data||data.version!==1||!Array.isArray(data.items)||data.items.length>2000)throw Error('Invalid review/approval file');
 const map=new Map(),issues=[];
 for(const [i,x] of data.items.entries()){
  if(!validKey(x)){issues.push({index:i,reason:'invalid key'});continue;}
  const k=key(x);if(map.has(k)){map.set(k,null);issues.push({index:i,reason:'duplicate key'});}else map.set(k,x);
 }
 return {map,issues};
}
function compile(reviews,approvals){
 const a=index(reviews),b=index(approvals),entries=Object.create(null),states=new Map();
 const issues=[...a.issues.map(x=>({...x,file:'reviews'})),...b.issues.map(x=>({...x,file:'approvals'}))];
 for(const [k,r] of a.map){
  const s=b.map.get(k);
  let state='確認待ち';
  if(!r||(b.map.has(k)&&!s))state='重複・要修正';
  else if(r.status==='差し戻し'||s?.status==='取消')state='差し戻し';
  else if(r.status==='確認待ち')state='確認待ち';
  else if(r.status!=='承認済み'||!text(r.translation))state='不正・要修正';
  else if(!s)state='承認記録なし';
  else if(s.status!=='承認済み'||!text(s.translation))state='承認記録不正';
  else if(r.translation!==s.translation)state='変更・再承認必要';
  else {
   state='承認済み';if(!Object.hasOwn(entries,r.source))entries[r.source]=Object.create(null);
   entries[r.source][r.language]=r.translation;
  }
  states.set(k,state);
 }
 for(const k of b.map.keys())if(!a.map.has(k))issues.push({reason:'approval without current review',key:k});
 return {catalog:{version:1,entries},states,issues};
}
function pendingBatch(rows){
 const seen=new Set(),items=[];
 for(const r of rows){
  if(!validKey(r)||!['既存試作訳・未正式承認','候補あり・未承認','未翻訳'].includes(r.status))continue;
  const k=key(r);if(seen.has(k))continue;seen.add(k);
  items.push({source:r.source,language:r.language,translation:text(r.candidate)?r.candidate:'',status:'確認待ち'});
 }
 return {version:1,items};
}
module.exports={compile,pendingBatch,key};
