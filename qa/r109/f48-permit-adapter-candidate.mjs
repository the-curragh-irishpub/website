import fs from 'node:fs';
import crypto from 'node:crypto';
function run(worker,Buffer,crypto){
 const sha=s=>crypto.createHash("sha256").update(s).digest("hex"), J=JSON.stringify, clone=x=>JSON.parse(J(x)), hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x), exact=(o,k)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
 const pins={"project-r102.cjs":"62f93e198a8803beb7a03790de0b97fd640cfa62e46255e1aac16428fceea8b5","sanitize-preview-data.cjs":"458a09a401a2ffe49e1c134b4635c583abba3ea3534ae56d33b92b13210d207f","plan-r101.cjs":"df42d5294488dc2586cd5f077abd8069db7976a35ae48c6cd920109ce5afd209","plan-r99.cjs":"0d55fe2799a55dc3c67924539c6c6f183b3dfaa8112af50509396a49abf28c08","prior/plan-r85.cjs":"4170f32b1c38661a071e3d389a6d6054e043d13d2b32d84164730d16ba8ccd8e","translation-approval.cjs":"e8a82a26ef1a775a273d0a0b15c3d7409ab0a8c196dd961c053c6d6ee8eb7186"};
 if(sha(worker)!=="3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362")throw Error("worker pin");
 const src={},modules={},cache={};
 for(const [name,pin] of Object.entries(pins)){const i=worker.indexOf('modules["'+name+'"]='),e=worker.indexOf('\nmodules["',i+1);if(i<0||e<0||sha(worker.slice(i,e))!==pin)throw Error("module pin "+name);src[name]=worker.slice(i,e);}
 const load=name=>{if(cache[name])return cache[name];const m={exports:{}};modules[name](m,m.exports,p=>p==="node:crypto"?crypto:load(p.replace(/^\.\//,"")));return cache[name]=m.exports;};
 for(const [name,s] of Object.entries(src))new Function("modules","Buffer","crypto",s)(modules,Buffer,crypto);
 const original=load("project-r102.cjs"), admin=load("plan-r101.cjs");
 // Exact, single-anchor in-memory patch. Full existing validation runs first.
 const anchor="const current=sources(clean),entries=Object.create(null);";
 if(src["project-r102.cjs"].split(anchor).length!==2)throw Error("patch anchor");
 const patched=src["project-r102.cjs"].replace("function project({revision,raw,expectedHashes})","function project({revision,raw,expectedHashes,permitContext})").replace(anchor,"const permitResult=permitFilter(clean,docs,expectedHashes,revision,permitContext); checkCalendar(clean); const current=sources(clean),entries=Object.create(null);").replace("if(!Object.hasOwn(compiled.catalog.entries,source))continue;","if(!permitResult.unique.has(source)||!Object.hasOwn(compiled.catalog.entries,source))continue;").replace("for(const lang of LANG)if(Object.hasOwn(row,lang))","for(const lang of LANG)if(permitResult.locales.includes(lang)&&Object.hasOwn(row,lang))").replace("previewOnly:true,published:false","permit:permitResult.receipt,previewOnly:true,published:false");
 const fixedSha="b73fab868262629208142123e7dd52d37945ef83cf264243c67fc8d80f0b1a9c"; // F30 HTML pin only; production composite fixed identity NOT_RUN.
 const policy={id:"F48-synthetic-only",locales:["ja","en"],required:["content.json#address"]}, policySha=sha(J(policy));
 function inventory(clean,docs,hashes){
  const fields=new Map(),sources=new Map();
  function add(id,value,context,visible,erase,texts=[]){if(fields.has(id))throw Error("duplicate field");const f={id,value,context,visible,erase};fields.set(id,f);if(visible)for(const t of texts)if(typeof t==="string"&&t.trim()){if(!sources.has(t))sources.set(t,[]);sources.get(t).push(id);}}
  const c=clean["content.json"],v=clean["data/visit.json"],cfg=clean["data/store-fields.json"],news=clean["data/news.json"];
  for(const k of ["address","phone"])add("content.json#"+k,c[k],k,!!(k==="phone"?c[k]:c[k].ja),()=>{c[k]=k==="phone"?"":{ja:""}},k==="address"?[c[k].ja]:[]);
  for(const k of ["hours","holiday","seating","admission"]){const p=["hours","holiday"].includes(k)?c:v;const x=cfg[k];add("data/store-fields.json#"+k,{config:x,raw:p[k]},k,x.mode!=="非表示",()=>{cfg[k]={mode:"非表示"};p[k]={ja:""}},[p[k].ja]);}
  for(const k of ["station","payment","groups"])add("data/visit.json#"+k,v[k],k,!!v[k].ja,()=>{v[k]={ja:""}},[v[k].ja]);
  add("data/news.json#notice",news.notice,"notice",!!news.notice.ja,()=>{news.notice={ja:""}},[news.notice.ja]);
  for(const p of Object.keys(clean).filter(p=>p.startsWith("data/menu-")||["data/events.json","data/links.json","data/special-hours.json"].includes(p))){
   const rawRows=docs[p].items,visible=rawRows.map((r,i)=>({r,i})).filter(x=>x.r.hidden!==true),out=clean[p].items;
   if(visible.length!==out.length)throw Error("row alignment");
   const remove=new Set(),kind=p==="data/events.json"?"event":p==="data/links.json"?"link":p==="data/special-hours.json"?"special":p.slice(10,-5);
   for(let n=0;n<out.length;n++){const {i}=visible[n],row=out[n],id=sha(J(["link","special"].includes(kind)?[p,hashes[p],kind,i]:[p,hashes[p],i]));
    add(p+"#"+id,row,kind,true,()=>remove.add(n),row.name?[row.name.ja]:[row.title,row.schedule,row.description]);}
   // Mutation is deferred until all permits evaluated.
   fields.set(p+"#@flush",{flush:()=>{clean[p].items=out.filter((_,i)=>!remove.has(i))}});
  }
  for(const [slot,row] of Object.entries(clean["data/photos.json"]))add("data/photos.json#"+slot,row,"media",true,()=>delete clean["data/photos.json"][slot],[row.alt.ja]);
  return {fields,sources};
 }
 function fingerprint(f){return sha(J({id:f.id,value:f.value,context:f.context,visible:f.visible}));}
 function permitFilter(clean,docs,hashes,revision,ctx){
  if(!exact(ctx,["fixedSha","policy","now","permits"])||ctx.fixedSha!==fixedSha||J(ctx.policy)!==J(policy)||!Number.isSafeInteger(ctx.now)||!Array.isArray(ctx.permits))throw Error("HOLD context");
  const {fields,sources}=inventory(clean,docs,hashes),by=new Map(),allowed=new Set(),omitted={},expiry=[];
  for(const p of ctx.permits){if(!exact(p,["id","revision","fixedSha","policySha","valueSha","confirmed","publicationAllowed","revoked","confirmedAt","expiresAt","evidenceRef"])||!fields.has(p.id)||fields.get(p.id).flush||by.has(p.id)||!hex(p.valueSha)||!hex(p.revision)||!hex(p.fixedSha)||!hex(p.policySha)||typeof p.confirmed!=="boolean"||typeof p.publicationAllowed!=="boolean"||typeof p.revoked!=="boolean"||!Number.isSafeInteger(p.confirmedAt)||!Number.isSafeInteger(p.expiresAt)||p.confirmedAt>=p.expiresAt||typeof p.evidenceRef!=="string"||!p.evidenceRef.startsWith("SYNTHETIC_ONLY:"))throw Error("BLOCKED invalid/duplicate evidence");by.set(p.id,p);}
  for(const [id,f] of fields){if(f.flush)continue;const p=by.get(id);let reason=!f.visible?"hidden":!p||!p.confirmed||!p.publicationAllowed||p.revoked?"not permitted":p.revision!==revision||p.fixedSha!==ctx.fixedSha||p.policySha!==policySha||p.valueSha!==fingerprint(f)?"binding mismatch":ctx.now<p.confirmedAt||ctx.now>=p.expiresAt?"outside validity":f.context==="media"?"media rights/bytes not implemented":null;
   if(reason){omitted[id]=reason;f.erase();}else{allowed.add(id);expiry.push(p.expiresAt);}}
  if(policy.required.some(id=>!allowed.has(id)))throw Error("HOLD required fact");
  if([...fields].some(([id,f])=>f.context==="special"&&!allowed.has(id)))throw Error("HOLD unpermitted calendar exception");
  if([...fields].some(([id,f])=>f.context==="special"&&allowed.has(id))&&!allowed.has("data/store-fields.json#hours"))throw Error("HOLD calendar dependency");
  for(const f of fields.values())if(f.flush)f.flush();
  const unique=new Set([...sources].filter(([,ids])=>ids.length===1&&allowed.has(ids[0])).map(([s])=>s));
  return {unique,locales:policy.locales,receipt:{version:"F48",fixedSha,policySha,permitSha:sha(J(ctx.permits)),allowed:[...allowed],omitted,expiresAt:Math.min(...expiry),syntheticOnly:true}};
 }
 const pm={};new Function("modules","Buffer","crypto","permitFilter",patched)(pm,Buffer,crypto,permitFilter);const mod={exports:{}};pm["project-r102.cjs"](mod,mod.exports,p=>p==="node:crypto"?crypto:load(p.replace(/^\.\//,"")));
 const project=mod.exports.project;
 const rev="a".repeat(64), now=1000, empty={version:1,items:[]};
 const docs={"content.json":{schema:1,address:{ja:"QA address"},phone:"000",hours:{ja:"QA hours"},holiday:{ja:"QA holiday"}},"data/news.json":{notice:{ja:"QA notice"}},"data/photos.json":{interior:{approved:true,path:"/assets/photos/qa.jpg",credit:"QA credit",alt:{ja:"QA photo"}}},"data/visit.json":{station:{ja:"QA station"},seating:{ja:"QA seats"},payment:{ja:"QA payment"},admission:{ja:"QA admission"},groups:{ja:"QA groups"}},"data/store-fields.json":{schema:1,hours:{mode:"原文表示"},holiday:{mode:"原文表示"},seating:{mode:"原文表示"},admission:{mode:"原文表示"}},"data/events.json":{items:[{title:"QA event",date:"",startTime:"",endTime:"",nextDay:false,schedule:"",description:"",url:"",hidden:false}]},"data/links.json":{items:[{title:"QA link",url:"https://example.invalid/",description:"",hidden:false}]},"data/special-hours.json":{items:[]},"data/translation-reviews.json":{version:1,items:[{source:"QA drink",language:"en",translation:"QA English",status:"承認済み"},{source:"QA drink",language:"ko",translation:"QA Korean",status:"承認済み"}]},"data/translation-approvals.json":{version:1,items:[{source:"QA drink",language:"en",translation:"QA English",status:"承認済み"},{source:"QA drink",language:"ko",translation:"QA Korean",status:"承認済み"}]}};
 for(const cat of ["beer","whiskey","cocktails","soft","food"])docs["data/menu-"+cat+".json"]={items:cat==="beer"?[{name:{ja:"QA drink"},price:100,hidden:false},{name:{ja:"QA hidden"},price:200,hidden:true}]:[]};
 function setup(d=docs){const raw=Object.fromEntries(Object.entries(d).map(([k,v])=>[k,Buffer.from(J(v))])),expectedHashes=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,sha(v)]));const originalResult=original.project({revision:rev,raw,expectedHashes});const clean=Object.fromEntries(Object.entries(originalResult.files).filter(([k])=>k!=="data/i18n-public.json").map(([k,v])=>[k,JSON.parse(v.toString("utf8"))]));const inv=inventory(clean,d,expectedHashes);const permits=[...inv.fields.values()].filter(f=>!f.flush&&f.visible).map(f=>({id:f.id,revision:rev,fixedSha,policySha,valueSha:fingerprint(f),confirmed:true,publicationAllowed:true,revoked:false,confirmedAt:900,expiresAt:2000,evidenceRef:"SYNTHETIC_ONLY:"+f.id}));return {raw,expectedHashes,revision:rev,permitContext:{fixedSha,policy:clone(policy),now,permits}};}
 const get=(r,p)=>JSON.parse(r.files[p].toString("utf8")), beer="data/menu-beer.json",addr="content.json#address", tests=[];
 const test=(name,fn)=>{try{tests.push({name,pass:fn()===true});}catch(e){tests.push({name,pass:false,error:String(e.message)})}};
 const reject=(fn,pattern)=>{try{fn();return false}catch(e){return pattern.test(e.message)}};
 const input=setup(), run=x=>project(x), alter=fn=>{const x=setup();fn(x);return x}, menuPermit=x=>x.permitContext.permits.find(p=>p.id.startsWith(beer+"#"));
 test("actual original projector executed and contains unpermitted phone",()=>get(original.project(input),"content.json").phone==="000");
 test("permitted menu and English, hidden and Korean excluded",()=>{const o=run(input);return get(o,beer).items.length===1&&get(o,"data/i18n-public.json").entries["QA drink"].en==="QA English"&&!Object.hasOwn(get(o,"data/i18n-public.json").entries["QA drink"],"ko")});
 test("missing optional permit omitted and translation removed",()=>{const x=alter(x=>x.permitContext.permits=x.permitContext.permits.filter(p=>!p.id.startsWith(beer+"#")));const o=run(x);return get(o,beer).items.length===0&&!Object.hasOwn(get(o,"data/i18n-public.json").entries,"QA drink")});
 for(const [name,change] of [["unconfirmed",p=>p.confirmed=false],["publication denied",p=>p.publicationAllowed=false],["revoked",p=>p.revoked=true],["expired",p=>p.expiresAt=1000],["not yet valid",p=>p.confirmedAt=1001],["revision mismatch",p=>p.revision="c".repeat(64)],["fixed mismatch",p=>p.fixedSha="c".repeat(64)],["policy mismatch",p=>p.policySha="c".repeat(64)],["value/context mismatch",p=>p.valueSha="c".repeat(64)]])test(name,()=>get(run(alter(x=>change(menuPermit(x)))),beer).items.length===0);
 test("missing required address holds",()=>reject(()=>run(alter(x=>x.permitContext.permits=x.permitContext.permits.filter(p=>p.id!==addr))),/HOLD required/));
 test("duplicate permit blocked",()=>reject(()=>run(alter(x=>x.permitContext.permits.push(clone(menuPermit(x))))),/duplicate/));
 test("unknown permit blocked",()=>reject(()=>run(alter(x=>menuPermit(x).id="unknown")),/invalid/));
 test("wrong context fixed pin holds",()=>reject(()=>run(alter(x=>x.permitContext.fixedSha="c".repeat(64))),/HOLD context/));
 test("raw hash mismatch blocked by original",()=>reject(()=>run(alter(x=>x.expectedHashes[beer]="c".repeat(64))),/Source mismatch/));
 test("media excluded even with synthetic permit",()=>Object.keys(get(run(input),"data/photos.json")).length===0);
 test("duplicate source purposes excluded",()=>{const d=clone(docs);d["data/news.json"].notice.ja="QA drink";return !Object.hasOwn(get(run(setup(d)),"data/i18n-public.json").entries,"QA drink")});
 test("changed menu document cannot reuse old row id",()=>{const d=clone(docs);d[beer].items[0].price=101;const x=setup(d);x.permitContext.permits=input.permitContext.permits;return reject(()=>run(x),/invalid/);});
 test("unpermitted calendar exception holds",()=>{const d=clone(docs);d["data/store-fields.json"].hours={mode:"定型表示",first:"月",last:"金",open:"12:00",close:"20:00",nextDay:false};d["data/special-hours.json"].items=[{date:"2026-12-21",kind:"臨時休業",startTime:"",endTime:"",nextDay:false,hidden:false}];const x=setup(d);x.permitContext.permits=x.permitContext.permits.filter(p=>!p.id.startsWith("data/special-hours.json#"));return reject(()=>run(x),/HOLD unpermitted calendar/);});
 test("input bytes and permits unchanged",()=>{const before=J({h:input.expectedHashes,p:input.permitContext});run(input);return before===J({h:Object.fromEntries(Object.entries(input.raw).map(([k,v])=>[k,sha(v)])),p:input.permitContext})});
 return {version:"F48",pins,tests,pass:tests.filter(x=>x.pass).length,total:tests.length,scope:"actual pinned project-r102 in-memory patch, synthetic data only; no HTTP/D1/DOM, media excluded; F30 HTML pin only, not full generation identity; fixture permits not owner proof"};
}

const report=run(fs.readFileSync(process.argv[2],'utf8'),Buffer,crypto); console.log(JSON.stringify(report,null,2)); if(report.pass!==report.total)process.exitCode=1;
