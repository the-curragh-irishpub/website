'use strict';
// R84: one-revision, read-only review planner. No CMS write or publication.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const REV='ad56401dd52fed1ffd31871db4a6405f235e046d';
const BASE={'data/menu-beer.json':'b72a60875caeed2cee4141ba150e4c63d26e6d43','data/events.json':'be7d8d5c21d9f4d09160abbaf9aaf3abd4b1ba2d'};
const PREFIX='ゲストビール：';
const own=(x,k)=>Object.hasOwn(x,k),plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const str=(s,n,required=false)=>typeof s==='string'&&s===s.trim()&&s.length<=n&&(!required||s.length>0)&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s);
const clone=x=>JSON.parse(JSON.stringify(x));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const bytes=x=>Buffer.from(JSON.stringify(x,null,2)+'\n');
const time=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);
const min=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
function date(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='2000-01-01'&&s<='2100-12-31'&&!isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function url(s){return s===''||str(s,1000)&&!/[\s\\]/.test(s)&&/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?:[/?#][^\s\\]*)?$/i.test(s)}
function guest(r){if(!exact(r,['name','price','hidden'])||!exact(r.name,['ja'])||!str(r.name.ja,100,true)||!r.name.ja.startsWith(PREFIX)||!str(r.name.ja.slice(PREFIX.length),91,true)||r.name.ja.slice(PREFIX.length).startsWith(PREFIX)||!Number.isInteger(r.price)||r.price<0||r.price>1000000||typeof r.hidden!=='boolean')throw Error('Invalid guest beer');return clone(r)}
const E=['title','date','startTime','endTime','nextDay','schedule','description','url','hidden'];
function event(r){if(!exact(r,E)||!str(r.title,120,true)||!(r.date===''||date(r.date))||!str(r.schedule,120)||!str(r.description,1000)||!url(r.url)||typeof r.nextDay!=='boolean'||typeof r.hidden!=='boolean')throw Error('Invalid event');const a=r.startTime,b=r.endTime;if(!(a===''||time(a))||!(b===''||time(b))||b&&!a||r.nextDay&&!b)throw Error('Invalid event time');if(b){const d=min(b)-min(a)+(r.nextDay?1440:0);if(d<=0||d>1440)throw Error('Invalid event duration')}return clone(r)}
function plan(raw,batch){
 for(const [p,h] of Object.entries(BASE)){if(!Buffer.isBuffer(raw[p])||blob(raw[p])!==h)throw Error('Source changed; regenerate review: '+p)}
 if(!exact(batch,['kind','sourceRevision','guestBeerConvention','guestBeerRows','eventRows','warning'])||batch.kind!=='CURRAGH-R83-review-delta'||batch.sourceRevision!==REV||batch.guestBeerConvention!==PREFIX||typeof batch.warning!=='string'||!Array.isArray(batch.guestBeerRows)||!Array.isArray(batch.eventRows))throw Error('Invalid or stale review envelope');
 const beer=JSON.parse(raw['data/menu-beer.json']),events=JSON.parse(raw['data/events.json']);
 if(beer.items.some(x=>x.name.ja.startsWith(PREFIX)||x.hidden===true)||events.items.length!==1||events.items[0].hidden!==false)throw Error('Unexpected baseline; use fresh review');
 if(beer.items.length+batch.guestBeerRows.length>80||batch.eventRows.length<events.items.length||batch.eventRows.length>50)throw Error('Row limit or deletion');
 const g=batch.guestBeerRows.map(guest),e=batch.eventRows.map(event),names=new Set();
 for(const r of g){if(names.has(r.name.ja))throw Error('Duplicate guest');names.add(r.name.ja)}
 const nextBeer={...beer,items:[...beer.items,...g]},nextEvents={...events,items:[{...events.items[0],...e[0]},...e.slice(1)]};
 // Omit optional empty time keys if they did not exist; exact unchanged review remains no-op.
 for(const k of ['startTime','endTime','nextDay'])if(!own(events.items[0],k)&&(nextEvents.items[0][k]===''||nextEvents.items[0][k]===false))delete nextEvents.items[0][k];
 const values={'data/menu-beer.json':nextBeer,'data/events.json':nextEvents},changed=Object.keys(values).filter(p=>JSON.stringify(JSON.parse(raw[p]))!==JSON.stringify(values[p]));
 return {sourceRevision:REV,sourceBlobs:{...BASE},changed,values,summary:{guestAdded:g.length,eventEdited:JSON.stringify(events.items[0])!==JSON.stringify(nextEvents.items[0]),eventAdded:e.length-1,regularBeerPreserved:beer.items.length,approvalRequired:true,applied:false}};
}
function run(root,input,out){root=fs.realpathSync(root);input=fs.realpathSync(input);out=path.resolve(out);const parent=fs.realpathSync(path.dirname(out));out=path.join(parent,path.basename(out));const rel=path.relative(root,out);if(rel===''||!(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))||fs.existsSync(out))throw Error('Choose new output directory outside checkout');const read=p=>{const f=path.join(root,p);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile())throw Error('Unsafe source');return fs.readFileSync(f)};const raw=Object.fromEntries(Object.keys(BASE).map(p=>[p,read(p)]));if(!fs.statSync(input).isFile()||fs.statSync(input).size>1000000)throw Error('Invalid input file');const batch=fs.readFileSync(input),p=plan(raw,JSON.parse(batch));for(const k of Object.keys(BASE))if(!raw[k].equals(read(k)))throw Error('Source changed during review');fs.mkdirSync(out);const report={sourceRevision:p.sourceRevision,sourceBlobs:p.sourceBlobs,inputSHA256:sha(batch),changed:p.changed,summary:p.summary,files:{}};for(const k of p.changed){const b=bytes(p.values[k]),f=path.join(out,'candidate',k);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});report.files[k]={beforeSHA256:sha(raw[k]),afterSHA256:sha(b)};}fs.writeFileSync(path.join(out,'review.json'),bytes(report),{flag:'wx'});return report}
module.exports={plan,run,REV,BASE};
if(require.main===module){if(process.argv.length!==5)throw Error('Usage: node plan-r83-update.cjs CMS_ROOT REVIEW_JSON NEW_OUTPUT_DIRECTORY');console.log(JSON.stringify(run(...process.argv.slice(2)),null,2))}
