'use strict';
const crypto=require('node:crypto'),base=require('./plan-r99.cjs');
const files={hours:'data/store-fields.json',holiday:'data/store-fields.json',special:'data/special-hours.json',notice:'data/news.json',link:'data/links.json'};
const P=[...base.P,...new Set(Object.values(files))],singleton=['hours','holiday','notice'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),exact=(x,k)=>plain(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y));
const clone=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const text=(s,n,required=false,multiline=false)=>typeof s==='string'&&s===s.trim()&&s.length<=n&&(!required||!!s.length)&&!(multiline?/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/:/[\x00-\x1f\x7f]/).test(s);
const days='月火水木金土日',day=s=>typeof s==='string'&&s.length===1&&days.includes(s),time=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s),mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='2000-01-01'&&s<='2100-12-31'&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const next=s=>new Date(Date.parse(s+'T00:00:00Z')+86400000).toISOString().slice(0,10);
const range=(a,b,n)=>time(a)&&time(b)&&typeof n==='boolean'&&mins(b)-mins(a)+(n?1440:0)>0&&mins(b)-mins(a)+(n?1440:0)<=1440;
const https=s=>text(s,1000,true)&&!/[\s\\]/.test(s)&&/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?:[/?#][^\s\\]*)?$/i.test(s);
const fields={hours:['mode','first','last','open','close','nextDay'],holiday:['mode','day'],special:['date','kind','startTime','endTime','nextDay','hidden'],notice:['ja'],link:['title','url','description','hidden']};
const defaults={first:'',last:'',open:'',close:'',day:'',startTime:'',endTime:'',nextDay:false,description:'',hidden:false};
function valid(t,v){
 if(!exact(v,fields[t]))throw Error('Invalid '+t+' fields');
 const mode=['定型表示','原文表示','非表示'].includes(v.mode);
 if(t==='hours'&&(!mode||!(v.mode==='定型表示'?day(v.first)&&day(v.last)&&range(v.open,v.close,v.nextDay):['first','last','open','close'].every(k=>v[k]===''||(k==='first'||k==='last'?day(v[k]):time(v[k])))&&typeof v.nextDay==='boolean')))throw Error('Invalid regular hours');
 if(t==='holiday'&&(!mode||!(day(v.day)||v.mode!=='定型表示'&&v.day==='')))throw Error('Invalid holiday');
 if(t==='special'&&(!date(v.date)||typeof v.hidden!=='boolean'||!(v.kind==='臨時休業'?v.startTime===''&&v.endTime===''&&v.nextDay===false:v.kind==='特別営業'&&range(v.startTime,v.endTime,v.nextDay))))throw Error('Invalid special date or time');
 if(t==='notice'&&!text(v.ja,1000,false,true))throw Error('Invalid notice');
 if(t==='link'&&(!text(v.title,100,true)||!https(v.url)||!text(v.description,240)||typeof v.hidden!=='boolean'))throw Error('Invalid external link');
 return v;
}
function project(raw){
 if(!exact(raw,P))throw Error('Invalid document set');
 const old=base.snapshot(Object.fromEntries(base.P.map(k=>[k,raw[k]]))),docs={},sourceHashes={},rows=old.rows.map(r=>({...r}));
 for(const k of P){if(!Buffer.isBuffer(raw[k])||raw[k].length>2000000)throw Error('Invalid source');docs[k]=JSON.parse(raw[k]);if(!plain(docs[k]))throw Error('Invalid source');sourceHashes[k]=sha(raw[k]);}
 if(docs[files.hours].schema!==1)throw Error('Invalid store schema');
 for(const [t,p] of Object.entries(files)){
  const d=docs[p],items=t==='hours'||t==='holiday'?[d[t]]:t==='notice'?[d.notice]:d.items;
  if(!Array.isArray(items)||items.length>50)throw Error('Invalid rows');
  items.forEach((r,index)=>{if(!plain(r))throw Error('Invalid row');const v=Object.fromEntries(fields[t].map(k=>[k,Object.hasOwn(r,k)?r[k]:defaults[k]]));valid(t,v);rows.push({id:sha(JSON.stringify([p,sourceHashes[p],t,index])),type:t,index,value:v});});
 }
 return {docs,sourceHashes,rows};
}
function calendar(d){
 const h=d[files.hours].hours,c=d[files.holiday].holiday;
 if(h.mode==='定型表示'&&c.mode==='定型表示'&&(days.indexOf(c.day)-days.indexOf(h.first)+7)%7<=(days.indexOf(h.last)-days.indexOf(h.first)+7)%7)throw Error('通常営業日と定休日が重複しています');
 const rows=d[files.special].items;if(rows.length>50||d[files.link].items.length>50)throw Error('Row limit');
 const by=new Map();for(const r of rows){if(r.hidden===true)continue;if(by.has(r.date))throw Error('臨時営業の日付が重複しています');by.set(r.date,r);}
 for(const [date,r] of by){if(r.kind!=='特別営業'||!r.nextDay||r.endTime==='00:00')continue;const b=by.get(next(date));if(b&&(b.kind==='臨時休業'||b.startTime<r.endTime))throw Error('日跨ぎ営業と翌日の臨時営業が矛盾しています');}
}
function snapshot(raw){const p=project(raw);return {kind:'CURRAGH-R101-snapshot',sourceHashes:p.sourceHashes,rows:p.rows.map(({index,...r})=>r)};}
function plan(raw,batch){
 const p=project(raw);if(!exact(batch,['kind','sourceHashes','operations'])||batch.kind!=='CURRAGH-R101-review'||!exact(batch.sourceHashes,P)||P.some(k=>batch.sourceHashes[k]!==p.sourceHashes[k])||!Array.isArray(batch.operations)||batch.operations.length>550)throw Error('Invalid or stale review');
 const old=base.plan(Object.fromEntries(base.P.map(k=>[k,raw[k]])),{kind:'CURRAGH-R99-review',sourceHashes:Object.fromEntries(base.P.map(k=>[k,p.sourceHashes[k]])),operations:batch.operations.filter(o=>!Object.hasOwn(files,o?.type))});
 const docs={...clone(p.docs),...old.values},ids=new Map(p.rows.map(r=>[r.id,r])),seen=new Set();
 for(const o of batch.operations){if(!Object.hasOwn(files,o?.type))continue;const t=o.type,pth=files[t],v=o.value;
  if(!['add','edit'].includes(o.action)||!exact(o,o.action==='edit'?['action','type','id','value']:['action','type','value']))throw Error('Invalid operation');valid(t,v);
  if(o.action==='add'){if(singleton.includes(t))throw Error('Singleton cannot be added');docs[pth].items.push(clone(v));continue;}
  const r=ids.get(o.id);if(!r||r.type!==t||seen.has(o.id))throw Error('Unknown or duplicate row');seen.add(o.id);
  const dest=t==='hours'||t==='holiday'?docs[pth][t]:t==='notice'?docs[pth].notice:docs[pth].items[r.index];
  for(const k of fields[t])if(!same(v[k],r.value[k]))dest[k]=v[k];
 }
 calendar(docs);
 return {sourceHashes:p.sourceHashes,changed:P.filter(k=>!same(p.docs[k],docs[k])),values:docs,applied:false,approvalRequired:true};
}
module.exports={P,files,snapshot,plan};
