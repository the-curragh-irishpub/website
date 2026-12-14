'use strict';
// Local projection candidate only. No deployment, writes, credentials or network.
const crypto=require('node:crypto');
const admin=require('./plan-r101.cjs');
const {sanitize,JSON_FILES}=require('./sanitize-preview-data.cjs');
const {compile}=require('./translation-approval.cjs');
const REVIEWS='data/translation-reviews.json',APPROVALS='data/translation-approvals.json';
const INPUTS=[...new Set([...JSON_FILES,REVIEWS,APPROVALS])];
const LANG=['en','zh-Hans','ko','pt','fr','de'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(o,ks)=>plain(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const days='日月火水木金土';
const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
function checkCalendar(clean){
 const h=clean['data/store-fields.json'].hours;
 const rows=clean['data/special-hours.json'].items;
 if(!rows.length)return;
 // Unknown operating hours cannot establish whether carryover conflicts exist.
 if(h.mode!=='定型表示')throw Error('通常営業時間と臨時営業の整合性を判定できません');
 const opens=d=>{const i=new Date(d+'T00:00:00Z').getUTCDay(),f=days.indexOf(h.first),l=days.indexOf(h.last);return (i-f+7)%7<=(l-f+7)%7;};
 const map=new Map(rows.map(r=>[r.date,r]));
 for(const r of rows){
  const previous=shift(r.date,-1),next=shift(r.date,1);
  // Existing regular-holiday policy uses opening weekday. Special closures on the
  // next civil date are unresolved: hold instead of inventing a business rule.
  if(h.nextDay&&h.close!=='00:00'&&opens(previous)&&!map.has(previous)&&(r.kind==='臨時休業'||r.startTime<h.close))throw Error('通常営業の日跨ぎと臨時営業の優先関係は要確認: '+r.date);
  if(r.kind==='特別営業'&&r.nextDay&&r.endTime!=='00:00'&&!map.has(next)&&opens(next)&&h.open<r.endTime)throw Error('特別営業の日跨ぎと翌日の通常営業が重複: '+r.date);
 }
}
function sources(clean){
 const s=new Set(),add=v=>{if(typeof v==='string'&&v.trim())s.add(v.trim());},pair=x=>add(x?.ja);
 const c=clean['content.json'];for(const k of ['address','hours','holiday'])pair(c[k]);
 pair(clean['data/news.json'].notice);for(const v of Object.values(clean['data/visit.json']))pair(v);
 for(const p of JSON_FILES.filter(x=>x.startsWith('data/menu-')))for(const r of clean[p].items)pair(r.name);
 for(const [p,fields] of [['data/events.json',['title','schedule','description']],['data/links.json',['title','description']]])for(const r of clean[p].items)for(const k of fields)add(r[k]);
 for(const r of Object.values(clean['data/photos.json']))pair(r.alt);
 return s;
}
function project({revision,raw,expectedHashes}){
 if(!hex(revision)||!exact(raw,INPUTS)||!exact(expectedHashes,INPUTS))throw Error('Expected revision and exact input inventory required');
 const docs=Object.create(null);let total=0;
 for(const p of INPUTS){const b=raw[p];if(!Buffer.isBuffer(b)||b.length>2000000||!hex(expectedHashes[p])||sha(b)!==expectedHashes[p])throw Error('Source mismatch: '+p);total+=b.length;docs[p]=JSON.parse(b);if(!plain(docs[p]))throw Error('Invalid document');}
 if(total>4000000)throw Error('Source size limit');
 const a=Object.fromEntries(admin.P.map(p=>[p,raw[p]]));
 const snap=admin.snapshot(a);admin.plan(a,{kind:'CURRAGH-R101-review',sourceHashes:snap.sourceHashes,operations:[]});
 const clean=sanitize(p=>docs[p]);checkCalendar(clean);
 // Never silently drop a visible row; the sanitizer must retain its count.
 for(const p of JSON_FILES.filter(p=>p.startsWith('data/menu-')||['data/events.json','data/links.json','data/special-hours.json'].includes(p))){
  const rows=docs[p].items;if(rows.some(r=>!plain(r)||Object.hasOwn(r,'hidden')&&typeof r.hidden!=='boolean'))throw Error('Invalid visibility: '+p);
  if(rows.filter(r=>r.hidden!==true).length!==clean[p].items.length)throw Error('Visible row could not be projected: '+p);
 }
 const compiled=compile(docs[REVIEWS],docs[APPROVALS]);if(compiled.issues.length)throw Error('Translation review integrity requires attention');
 const current=sources(clean),entries=Object.create(null);
 for(const source of current){if(!Object.hasOwn(compiled.catalog.entries,source))continue;const row=compiled.catalog.entries[source],out=Object.create(null);for(const lang of LANG)if(Object.hasOwn(row,lang))out[lang]=row[lang];if(Object.keys(out).length)entries[source]=out;}
 const publicFiles={...clean,'data/i18n-public.json':{version:1,entries}};
 const files=Object.fromEntries(Object.entries(publicFiles).map(([p,v])=>[p,Buffer.from(JSON.stringify(v,null,2)+'\n')]));
 for(const p of Object.keys(files))if(files[p].length>(p==='data/i18n-public.json'?1500000:150000))throw Error('Renderer input size limit: '+p);
 // Receipt is private and not part of the public file map. Caller must pin the
 // authoritative revision and hash manifest independently; no publication authority.
 return {files,receipt:{revision,inputHashes:{...expectedHashes},outputHashes:Object.fromEntries(Object.entries(files).map(([p,b])=>[p,sha(b)])),approvedTranslations:Object.values(entries).reduce((n,row)=>n+Object.keys(row).length,0),visibleSources:current.size,previewOnly:true,published:false}};
}
// Read the current committed generation from the trusted storage adapter. Never
// read drafts, never mutate storage. The second read is a stale-candidate guard,
// not a publication transaction; a future publisher must recheck under its lock.
async function projectSavedHead(db,{expectedRevision,expectedHashes,fixed}){
 const fixedKeys=INPUTS.filter(p=>!admin.P.includes(p));
 if(!hex(expectedRevision)||!exact(fixed,fixedKeys))throw Error('Exact fixed sources and expected head required');
 const read=()=>db.prepare('SELECT revision,documents FROM revisions ORDER BY seq DESC LIMIT 1').bind().first();
 const row=await read();if(!row||row.revision!==expectedRevision)throw Error('Committed revision changed');
 const d=JSON.parse(row.documents);if(!exact(d,admin.P)||admin.P.some(p=>typeof d[p]!=='string'))throw Error('Invalid committed document set');
 const raw={...fixed,...Object.fromEntries(admin.P.map(p=>[p,Buffer.from(d[p])]))};
 const out=project({revision:row.revision,raw,expectedHashes});
 const again=await read();if(!again||again.revision!==row.revision||again.documents!==row.documents)throw Error('Committed revision changed');
 return out;
}
module.exports={INPUTS,project,projectSavedHead};
