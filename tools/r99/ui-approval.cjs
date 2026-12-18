'use strict';
// R53: separate static UI approvals; exact key, source, kind and text snapshot.
const LANG=['en','zh-Hans','ko','pt','fr','de'];
const text=(x,n=5000)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
function valid(kind,value){return kind==='hero'?Array.isArray(value)&&value.length===2&&value.every(x=>text(x,500)):kind==='text'&&text(value);}
function snapshot(kind,value){return valid(kind,value)?JSON.stringify(value):null;}
function compile(candidate,approvals){
 if(candidate?.version!==1||candidate.status!=='preview-candidate'||!candidate.entries||typeof candidate.entries!=='object'||Array.isArray(candidate.entries)||Object.keys(candidate.entries).length>500||approvals?.version!==1||!Array.isArray(approvals.items)||approvals.items.length>3000)throw Error('Invalid UI review data');
 const map=new Map(),issues=[],entries=Object.create(null),rows=[];
 for(const [i,a] of approvals.items.entries()){
  if(!a||typeof a.key!=='string'||!Object.hasOwn(candidate.entries,a.key)||!LANG.includes(a.language)){issues.push({index:i,reason:'unknown key or language'});continue;}
  const k=JSON.stringify([a.key,a.language]);if(map.has(k)){map.set(k,null);issues.push({index:i,reason:'duplicate approval'});}else map.set(k,a);
 }
 for(const [key,e] of Object.entries(candidate.entries)){
  if(!/^(?:ui-\d{2,3}|menu-active|photo-error)$/.test(key)||!text(e?.source)||!['text','hero'].includes(e.kind)||!e.translations||typeof e.translations!=='object'||Array.isArray(e.translations))throw Error('Invalid UI key '+key);
  for(const language of LANG){
   const value=e.translations[language],k=JSON.stringify([key,language]),a=map.get(k);
   const candidateValue=snapshot(e.kind,value);if(candidateValue===null)throw Error('Invalid UI translation '+key+'/'+language);
   let state='確認待ち';
   if(map.has(k)&&!a)state='重複・要修正';
   else if(a?.status==='取消')state='取消';
   else if(a?.status==='承認済み'){
    const confirmed=e.kind==='hero'?[a.translation,a.secondary]:a.translation;
    if(a.source!==e.source||a.kind!==e.kind||snapshot(e.kind,confirmed)!==candidateValue||e.kind==='text'&&a.secondary)state='変更・再承認必要';
    else {state='承認済み';if(!Object.hasOwn(entries,key))entries[key]={source:e.source,kind:e.kind,translations:Object.create(null)};entries[key].translations[language]=value;}
   }else if(a&&a.status!=='確認待ち')state='不正・要修正';
   rows.push({key,source:e.source,kind:e.kind,language,translation:Array.isArray(value)?value[0]:value,secondary:Array.isArray(value)?value[1]:'',status:state});
  }
 }
 const counts={};for(const r of rows)counts[r.status]=(counts[r.status]??0)+1;
 return {catalog:{version:1,status:'approved-only',entries},rows,counts,issues};
}
module.exports={compile};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8'));console.log(JSON.stringify(compile(read('data/ui-preview.json'),read('data/ui-approvals.json')),null,2));}
