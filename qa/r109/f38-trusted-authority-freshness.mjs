// R109-F38 candidate only. Node 22+, no dependencies or network.
// Usage: node f38-trusted-authority-freshness.mjs PINNED_F36.mjs PINNED_WORKER.mjs NEW_REPORT.json
import fs from 'node:fs';
function digest(s){const a=Array.from(encodeURIComponent(s).match(/%[0-9A-F]{2}|./g)??[],c=>c[0]==="%"?parseInt(c.slice(1),16):c.charCodeAt(0)),len=a.length,n=len*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(n/2**(8*i))&255);const K=[],H=[];for(let x=2;K.length<64;x++){if(Array.from({length:Math.floor(Math.sqrt(x))-1},(_,i)=>i+2).some(i=>x%i===0))continue;if(H.length<8)H.push((Math.sqrt(x)%1*2**32)>>>0);K.push((Math.cbrt(x)%1*2**32)>>>0)}const r=(x,n)=>(x>>>n)|(x<<(32-n)),W=new Uint32Array(64);for(let i=0;i<a.length;i+=64){for(let j=0;j<16;j++)W[j]=(a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3];for(let j=16;j<64;j++){const x=W[j-15],y=W[j-2];W[j]=(W[j-16]+(r(x,7)^r(x,18)^(x>>>3))+W[j-7]+(r(y,17)^r(y,19)^(y>>>10)))>>>0}let [a0,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[j]+W[j])>>>0,t2=((r(a0,2)^r(a0,13)^r(a0,22))+((a0&b)^(a0&c)^(b&c)))>>>0;[a0,b,c,d,e,f,g,h]=[(t1+t2)>>>0,a0,b,c,(d+t1)>>>0,e,f,g]}[a0,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)>>>0)}return {bytes:len,sha256:H.map(x=>x.toString(16).padStart(8,"0")).join("")}}

function runF38(f36Source,workerText){
 const exactF36={bytes:21925,sha256:"bdaa3842cfca00c46f8a7f518a22752f8bd0c87befebe076f5640a264cc7ba06"};
 const exactWorker={bytes:202787,sha256:"3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362"};
 const enc=JSON.stringify,clone=o=>JSON.parse(enc(o)),same=(a,b)=>enc(a)===enc(b),sha=o=>digest(enc(o)).sha256;
 if(!same(digest(f36Source),exactF36)||!same(digest(workerText),exactWorker))throw Error("pinned input mismatch");
 const start=f36Source.indexOf("function runF36("),end=f36Source.indexOf("\nconst [worker,out]=",start),marker='return {version:"R109-F36"';
 const core=f36Source.slice(start,end);
 if(start<0||end<0||core.split(marker).length!==2)throw Error("instrumentation anchor mismatch");
 // Only add a return hook to the in-memory copy. F36 core and original suite remain unchanged.
 const instrumented=core.replace(marker,'capture({input:clone(input),build,issueTrusted,verify,serve,display,gen,fact,uiRow,now,later,baseline:clone(baseline),anchor:clone(anchor)});'+marker);
 let k;const original=new Function("digest","capture",instrumented+"\nreturn runF36")(digest,v=>{k=v})(workerText);
 if(!k||original.passed!==12||original.checksPassed!==63||original.failed!==0)throw Error("F36 regression failed");
 const stop=(code,msg)=>{throw Object.assign(Error(msg),{code})};
 const verdict=f=>{try{f();return "PASS"}catch(e){return e.code??"UNEXPECTED:"+e.message}};
 // Independent synthetic authority record: exact semantic field, type, value, context,
 // and exact approval tuples, authored separately from the mutable candidate.
 const provenance=Object.freeze({
  facts:Object.freeze({
   address:sha({kind:"text",value:"架空QA所在地",visible:true,context:"QA住所"}),
   menu:sha({kind:"text",value:"架空QA品",visible:true,context:"QAメニュー"}),
   sports:sha({kind:"event",value:{sport:"QA_RUGBY",title:"架空QA試合",state:"confirmed",rightsUntil:2000},visible:true,context:"QAスポーツ"}),
   photo:sha({kind:"media",value:{label:"架空QA素材",rightsUntil:2000},visible:true,context:"QA写真"})
  }),
  ui:Object.freeze([
   sha({key:"ui-01",source:"架空QA見出し",kind:"text",language:"en",translation:"QA_LABEL_en",status:"承認済み"}),
   sha({key:"ui-01",source:"架空QA見出し",kind:"text",language:"ko",translation:"QA_LABEL_ko",status:"承認済み"})
  ]),
  dynamic:Object.freeze([
   sha({source:"架空QA品",language:"en",translation:"QA_MENU_EN",status:"承認済み"}),
   sha({source:"架空QA品",language:"ko",translation:"QA_MENU_KO",status:"承認済み"})
  ])
 });
 // Existing fixture has approvals even for unconfirmed/hidden rows. F36 discards them.
 // Provenance checks target emitted values/approved outputs, not every dormant ledger row.
 function checkProvenance(i,b){
  const f=JSON.parse(b.files["data/facts.json"]),u=JSON.parse(b.files["data/ui-approved.json"]).entries,d=JSON.parse(b.files["data/i18n-public.json"]).entries;
  for(const id of Object.keys(f)){
   if(!Object.hasOwn(provenance.facts,id)||sha(i.fields[id])!==provenance.facts[id]||!same(f[id],i.fields[id].value))stop("PROVENANCE_DENIED","unrecognised field origin: "+id);
  }
  for(const [key,e] of Object.entries(u))for(const [language,translation] of Object.entries(e.translations)){
   if(typeof translation!=="string"||!provenance.ui.includes(sha({key,source:e.source,kind:e.kind,language,translation,status:"承認済み"})))stop("PROVENANCE_DENIED","unrecognised UI translation origin: "+key);
  }
  for(const [source,row] of Object.entries(d))for(const [language,translation] of Object.entries(row)){
   if(!provenance.dynamic.includes(sha({source,language,translation,status:"承認済み"})))stop("PROVENANCE_DENIED","unrecognised dynamic translation origin");
  }
 }
 // Privileged operator capability is a closure, not exported on public verifier.
 // This is a simulated independent process/registry, not real signing, key storage or IAM.
 function createAuthority(){
  let current=null,available=true,lastEpoch=0;const history=[];
  function install(i,epoch,t,expectedInputSha){
   if(!Number.isSafeInteger(epoch)||epoch<=lastEpoch)stop("ROLLBACK_DENIED","epoch must increase");
   const b=k.build(i,t);checkProvenance(i,b);
   if(sha(i)!==expectedInputSha)stop("AUTHORITY_DENIED","input not authorised by operator record");
   const a=k.issueTrusted(i,t),r={epoch,inputSha:sha(i),generationSha:sha(k.gen(i)),manifestSha:sha(b.manifest),releaseId:b.releaseId,expiresAt:a.expiresAt,anchor:a};
   current=clone(r);lastEpoch=epoch;history.push({epoch,releaseId:r.releaseId,inputSha:r.inputSha});return clone(r);
  }
  return {operator:{install,withdraw(epoch){if(!Number.isSafeInteger(epoch)||epoch<=lastEpoch)stop("ROLLBACK_DENIED","withdrawal epoch must increase");lastEpoch=epoch;current={epoch,withdrawn:true};history.push(clone(current));},setAvailable(v){available=v;},history:()=>clone(history)},read:()=>{if(!available)stop("BLOCKED","fresh authority unavailable");if(!current)stop("BLOCKED","no authority record");return clone(current);}};
 }
 function createVerifier(read){
  let watermark=0,lastDigest=null;
  const observe=()=>{
   const r=read();if(!r||!Number.isSafeInteger(r.epoch)||r.epoch<1)stop("BLOCKED","invalid authority record");
   if(r.epoch<watermark)stop("ROLLBACK_DENIED","older authority epoch");
   const d=sha(r);if(r.epoch===watermark&&lastDigest!==d)stop("INVALID","same-epoch authority equivocation");
   watermark=r.epoch;lastDigest=d;return r;
  };
  function verify(i,b,t){
   if(!Number.isSafeInteger(t))stop("BLOCKED","invalid time");
   const a=observe();if(a.withdrawn)stop("HOLD","authority withdrawn");
   if(t>=a.expiresAt)stop("HOLD","authority expired");
   if(sha(i)!==a.inputSha||sha(k.gen(i))!==a.generationSha)stop("HOLD","not current authorised generation");
   // Recompile; validate independent provenance before release bytes can escape.
   const expected=k.build(i,t);checkProvenance(i,expected);
   if(sha(b.manifest)!==a.manifestSha||b.releaseId!==a.releaseId)stop("FAIL","bundle differs from current authority");
   k.verify(i,b,a.anchor,k.gen(i),k.gen(i),t);
   const z=observe();if(!same(a,z))stop("INVALID","authority changed during verification");return a;
  }
  function serve(i,b,t,method,path){
   if(!["GET","HEAD"].includes(method))return {status:405};
   try{const a=verify(i,b,t);return k.serve(i,b,a.anchor,k.gen(i),k.gen(i),t,method,path);}catch(e){return {status:503,reason:e.code??"BLOCKED"};}
  }
  function display(i,b,t,id,requested){const a=verify(i,b,t);return k.display(i,b,a.anchor,t,id,requested);}
  return Object.freeze({verify,serve,display}); // no mint, install, epoch selection, or caller-supplied anchor
 }
 const i0=clone(k.input),b0=clone(k.baseline),before=sha(i0),now=k.now;
 const service=createAuthority();const a0=service.operator.install(i0,1,now,before);const v=createVerifier(service.read);
 const results=[];function test(id,fn){const checks=[];const ck=(name,x,detail)=>checks.push({name,pass:!!x,...(detail===undefined?{}:{detail})});try{fn(ck)}catch(e){ck("unexpected exception",false,e.message)}results.push({id,pass:checks.length>0&&checks.every(c=>c.pass),checks});}
 const route=(b,p)=>"/releases/"+b.releaseId+"/"+p;
 const attackField=()=>{const i=clone(i0);i.fields.menu.value=i.fields.phone.value;i.facts=i.facts.map(a=>a.id==="menu"?k.fact(i,"menu"):a);return i;};
 const attackTranslation=()=>{const i=clone(i0);i.candidate.entries["ui-01"].translations.en=i.fields.phone.value;i.uiApprovals.items=i.uiApprovals.items.map(a=>a.key==="ui-01"&&a.language==="en"?k.uiRow(i,"ui-01","en"):a);return i;};
 test("A06",(ck)=>{
  const i=clone(i0);i.revision="c".repeat(64);i.facts=i.facts.map(a=>k.fact(i,a.id));const b=k.build(i,now),forged=k.issueTrusted(i,now);
  ck("F36 local mint succeeds (original limitation reproduced)",k.verify(i,b,forged,k.gen(i),k.gen(i),now));
  ck("public interface cannot issue or install",!Object.hasOwn(v,"issue")&&!Object.hasOwn(v,"install")&&!Object.hasOwn(v,"operator"));
  ck("attacker's local anchor not accepted",verdict(()=>v.verify(i,b,now))==="HOLD");
  ck("operator requires independently expected input digest",verdict(()=>service.operator.install(i,2,now,before))==="AUTHORITY_DENIED");
  ck("failed issue leaves epoch and release unchanged",same(service.read(),a0));
 });
 test("A07",(ck)=>{
  const s=createAuthority(),old=s.operator.install(i0,1,now,before),view=createVerifier(s.read);
  ck("initial authorised bundle accepted",verdict(()=>view.verify(i0,b0,now))==="PASS");
  const i=clone(i0);i.facts.find(a=>a.id==="menu").revoked=true;i.uiApprovals.items=[];const b=k.build(i,now);
  s.operator.install(i,2,now,sha(i)); // synthetic authorised update only
  ck("latest epoch observed, old complete snapshot denied",verdict(()=>view.verify(i0,b0,now))==="HOLD");
  ck("new authorised restricted release accepted",verdict(()=>view.verify(i,b,now))==="PASS"&&!Object.hasOwn(JSON.parse(b.files["data/facts.json"]),"menu"));
  ck("operator cannot roll back epoch",verdict(()=>s.operator.install(i0,1,now,before))==="ROLLBACK_DENIED");
  s.operator.withdraw(3);ck("withdrawn authority blocks previous complete state",verdict(()=>view.verify(i,b,now))==="HOLD");
  ck("old read replay after watermark observed",verdict(()=>{let n=0;const r=createVerifier(()=>++n<=2?s.read():old);try{r.verify(i,b,now)}catch{};r.verify(i0,b0,now);})!=="PASS");
  s.operator.setAvailable(false);ck("unavailable fresh state fails closed",verdict(()=>view.verify(i0,b0,now))==="BLOCKED");
 });
 test("A08",(ck)=>{
  const i=attackField(),b=k.build(i,now),a=k.issueTrusted(i,now);
  ck("F36 original limitation reproduced",k.verify(i,b,a,k.gen(i),k.gen(i),now)&&JSON.parse(b.files["data/facts.json"]).menu===i.fields.phone.value);
  ck("even reissued local fact evidence fails independent field origin",verdict(()=>checkProvenance(i,b))==="PROVENANCE_DENIED");
  ck("privileged install cannot substitute candidate digest for provenance",verdict(()=>service.operator.install(i,2,now,sha(i)))==="PROVENANCE_DENIED");
  ck("public verification denies changed field",verdict(()=>v.verify(i,b,now))==="HOLD");
  ck("current release unchanged",same(service.read(),a0));
 });
 test("A10",(ck)=>{
  const i=attackTranslation(),b=k.build(i,now),a=k.issueTrusted(i,now);
  ck("F36 original limitation reproduced",k.verify(i,b,a,k.gen(i),k.gen(i),now)&&JSON.parse(b.files["data/ui-approved.json"]).entries["ui-01"].translations.en===i.fields.phone.value);
  ck("updated ledger does not satisfy independent translation origin",verdict(()=>checkProvenance(i,b))==="PROVENANCE_DENIED");
  ck("operator cannot approve unknown exact translation",verdict(()=>service.operator.install(i,2,now,sha(i)))==="PROVENANCE_DENIED");
  ck("public verification denies changed translation",verdict(()=>v.verify(i,b,now))==="HOLD");
  ck("dynamic translated value substitution also denied",(()=>{const j=clone(i0);for(const ledger of [j.reviews,j.approvals])ledger.items=ledger.items.map(r=>r.source===j.fields.menu.value&&r.language==="en"?{...r,translation:j.fields.phone.value}:r);const x=k.build(j,now);return verdict(()=>checkProvenance(j,x))==="PROVENANCE_DENIED";})());
 });
 // New public boundary checks: not extra F36 cases or claims of HTTP/browser execution.
 test("B01",(ck)=>{
  ck("normal release with separate authority",verdict(()=>v.verify(i0,b0,now))==="PASS");
  for(const p of Object.keys(b0.files))ck("GET/HEAD "+p,v.serve(i0,b0,now,"GET",route(b0,p)).body===b0.files[p]&&v.serve(i0,b0,now,"HEAD",route(b0,p)).body===null);
  ck("unconfirmed ja/en/ko omitted",["ja","en","ko"].every(l=>v.display(i0,b0,now,"phone",l).value===null));
  ck("language fallback notice",v.display(i0,b0,now,"menu","ko").notice===true);
  ck("no unapproved locale",!Object.values(b0.files).some(x=>x.includes("QA_MENU_KO")));
  const bad=clone(b0);bad.files["data/ui-approved.json"]+=" ";bad.manifest.files["data/ui-approved.json"]=digest(bad.files["data/ui-approved.json"]);bad.releaseId=sha(bad.manifest);
  ck("combined manifest and catalog forgery denied",verdict(()=>v.verify(i0,bad,now))==="FAIL");
  ck("unknown route",v.serve(i0,b0,now,"GET",route(b0,"data/ui-approvals.json")).status===404);
  ck("write denied",v.serve(i0,b0,now,"POST","/v1/commit").status===405);
  ck("expiry boundary denied",verdict(()=>v.verify(i0,b0,k.later))==="HOLD");
 });
 test("B02",(ck)=>{
  const s=createAuthority(),r1=s.operator.install(i0,1,now,before),i=clone(i0);i.uiApprovals.items=[];const b=k.build(i,now),r2=s.operator.install(i,2,now,sha(i));
  let n=0;const mid=createVerifier(()=>++n===1?r1:r2);ck("authority changes during verification",verdict(()=>mid.verify(i0,b0,now))==="INVALID");
  let next=r2;const cache=createVerifier(()=>clone(next));ck("new epoch accepted",verdict(()=>cache.verify(i,b,now))==="PASS");next=r1;ck("replayed lower authority epoch",verdict(()=>cache.verify(i0,b0,now))==="ROLLBACK_DENIED");
  next={...r2,releaseId:"0".repeat(64)};ck("same epoch equivocation",verdict(()=>cache.verify(i,b,now))==="INVALID");
  const staleFreshProcess=createVerifier(()=>clone(r1));const stale=verdict(()=>staleFreshProcess.verify(i0,b0,now));
  ck("known residual: a newly started verifier with compromised stale authority channel can accept old full state",stale==="PASS",stale);
 });
 return {version:"R109-F38-TRUSTED-AUTHORITY-FRESHNESS-CANDIDATE",original:{passed:original.passed,failed:original.failed,checks:original.checks,checksPassed:original.checksPassed,results:original.results,fixture:original.fixture},additional:results,additionalPassed:results.filter(r=>r.pass).length,additionalChecks:results.reduce((n,r)=>n+r.checks.length,0),additionalChecksPassed:results.reduce((n,r)=>n+r.checks.filter(c=>c.pass).length,0),provenance,fixture:{inputBefore:before,inputAfter:sha(i0),initialAuthority:a0,authorityAfter:service.read()},limitations:["Capability-separated in-memory simulated authority only. Not an actual independent administrator, process, key, signing service, authenticated transport or persistent monotonic register. Public verifier cannot mint, but a caller with privileged closure, source, runtime or authority channel compromise can bypass. SHA does not prove truth or identity.","A07 protection assumes live authentic current authority; in-process watermark detects observed rollback. Fresh process with stale/compromised authority channel accepts stale complete state, as explicitly reproduced in B02. Persistent monotonic checkpoint and authenticated fresh read/revocation required before integration. No guarantee against TOCTOU after final read or clock rollback; real atomicity and trusted time NOT_RUN.","Per-field and exact translation provenance allowlist uses independently authored synthetic records, not semantic detection of arbitrary misinformation. If legitimate authority records approve wrong facts/translations, this cannot determine truth; owner/rights/translation review still required. Closed fixture only; full F30 inventory, hero arrays, real HTML, Worker/D1/CDN and HTTP NOT_RUN.","F36 original 12 executed unchanged inside instrumented in-memory copy; wrapper has targeted additional tests only. Node CLI wrapper NOT_RUN in this environment; independent QA pending."]};
}
const [f36,worker,out]=process.argv.slice(2);if(!f36||!worker||!out)throw Error('three arguments required');const report=runF38(fs.readFileSync(f36,'utf8'),fs.readFileSync(worker,'utf8'));fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({original:report.original.passed,additional:report.additionalPassed,checks:report.additionalChecksPassed,total:report.additionalChecks}));if(report.original.failed||report.additionalPassed!==report.additional.length)process.exitCode=1;
