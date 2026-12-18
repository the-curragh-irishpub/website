// R109-F18: isolated safety patch and executable regression. No deployment.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
export const receipt={
  "version": "R109-F18",
  "date": "2026-12-15",
  "parent": "163b7c482675087868f4bf2adf853abf6c1b471f",
  "decision": "PASS isolated patch regression; full browser and release HOLD",
  "sourcePins": {
    "qa/r109/f17-http-browser-qa-receipt.json": "0158af3e57870920bc2d469d04680e3ce38b27ca",
    "qa/r109/f16-offline-static-qa.mjs": "31cd8dfc29b721c0da6bf5f6d19d978c4615b923",
    "qa/r109/f12-residual-localization-candidate.mjs": "bfe66330b76c19542877f643732f725e2216ae23",
    "qa/r109/f09-localization-candidate.mjs": "fcd976b569b86e3663a662f9578f10da968a2b97",
    "qa/r109/f14-semantic-consistency-review.json": "eca76cb33ce78f2753c837c5aed3b9f66b0ffe9c",
    "data/ui-approvals.json": "189020e18bc9acace96439ae7cb707449522be03",
    "tools/r99/worker-r109-f01-qa.mjs": "bf98e5860b37367d6f235acacc5bebf8759f4cc8"
  },
  "workerRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
  "baseComposedJsSHA256": "00b45e60f921c3924d12fa95aa22d34a5c3b4901e1e023238ae37c0ebf827de9",
  "findings": [
    {
      "id": "F18-01",
      "severity": "P0",
      "state": "candidate fixed",
      "evidence": "Actual F16 composed code loadStaticUI accepts preview-candidate; staticUI returns matching text or hero regardless of uiMode. Reproduced using unapproved F14 catalog.",
      "change": "Require approved-only status at loader and static display function; own language key and supported locales."
    },
    {
      "id": "F18-02",
      "severity": "P1",
      "state": "candidate fixed",
      "evidence": "Dynamic loader accepts explicitly preview-marked object with otherwise valid source-keyed entries; canonical worker producer emits exactly version and entries.",
      "change": "Require exact canonical top-level keys; reject unexpected status or other fields. Does not prove cryptographic provenance."
    }
  ],
  "tests": {
    "pass": 40,
    "total": 40,
    "results": [
      {
        "name": "reproduced F16 preview accepted",
        "pass": true
      },
      {
        "name": "reproduced ordinary preview exposed",
        "pass": true
      },
      {
        "name": "reproduced hero preview exposed",
        "pass": true
      },
      {
        "name": "F16 fixed gate already denied",
        "pass": true
      },
      {
        "name": "reproduced explicitly marked dynamic preview accepted",
        "pass": true
      },
      {
        "name": "preview catalog rejected at load",
        "pass": true
      },
      {
        "name": "preview ordinary and hero absent",
        "pass": true
      },
      {
        "name": "preview fixed absent",
        "pass": true
      },
      {
        "name": "display gate denies directly injected preview",
        "pass": true
      },
      {
        "name": "explicit dynamic preview marker rejected",
        "pass": true
      },
      {
        "name": "synthetic compiler output accepted",
        "pass": true
      },
      {
        "name": "canonical dynamic schema accepted",
        "pass": true
      },
      {
        "name": "en ordinary exact",
        "pass": true
      },
      {
        "name": "en hero exact",
        "pass": true
      },
      {
        "name": "en fixed exact",
        "pass": true
      },
      {
        "name": "zh-Hans ordinary exact",
        "pass": true
      },
      {
        "name": "zh-Hans hero exact",
        "pass": true
      },
      {
        "name": "zh-Hans fixed exact",
        "pass": true
      },
      {
        "name": "ko ordinary exact",
        "pass": true
      },
      {
        "name": "ko hero exact",
        "pass": true
      },
      {
        "name": "ko fixed exact",
        "pass": true
      },
      {
        "name": "pt ordinary exact",
        "pass": true
      },
      {
        "name": "pt hero exact",
        "pass": true
      },
      {
        "name": "pt fixed exact",
        "pass": true
      },
      {
        "name": "fr ordinary exact",
        "pass": true
      },
      {
        "name": "fr hero exact",
        "pass": true
      },
      {
        "name": "fr fixed exact",
        "pass": true
      },
      {
        "name": "de ordinary exact",
        "pass": true
      },
      {
        "name": "de hero exact",
        "pass": true
      },
      {
        "name": "de fixed exact",
        "pass": true
      },
      {
        "name": "stale source rejected",
        "pass": true
      },
      {
        "name": "invalid language rejected",
        "pass": true
      },
      {
        "name": "inherited translation rejected",
        "pass": true
      },
      {
        "name": "empty approved catalog accepted",
        "pass": true
      },
      {
        "name": "empty has no translated content",
        "pass": true
      },
      {
        "name": "unknown UI status denied",
        "pass": true
      },
      {
        "name": "invalid dynamic row denied",
        "pass": true
      },
      {
        "name": "literal text sink",
        "pass": true
      },
      {
        "name": "hero text node sinks",
        "pass": true
      },
      {
        "name": "only approved endpoints requested",
        "pass": true
      }
    ]
  },
  "limitations": [
    "Same assistant review, not independent reviewer. Full composed JS functions executed with controlled fetch and minimal DOM, no actual Chromium, actual HTTP, live D1 or release-manifest test.",
    "F16 file and manifest left intact; F18 patch must be composed into a fresh QA manifest before further browser tests. Local Node CLI not executed. Existing F16 SHA reused from pinned receipt; CLI verifies before writing.",
    "An attacker controlling the trusted approved-only endpoint could forge a valid-looking catalog; true authorization remains server compiler/asset integrity and release controls. No approval, production change, main, permission, policy change or billing."
  ],
  "next": "R109-F19: rebuild isolated F18 static manifest from pinned F16 inputs, rerun composition and approval boundary tests, then use authorized browser environment if available. Keep all release gates HOLD."
};
export function patchSafety(js){
 const replace=(old,next)=>{if(js.split(old).length!==2)throw Error("anchor mismatch: "+old);js=js.replace(old,()=>next)};
 replace("function staticUI(catalog,key,source,lang){\n if(!Object.hasOwn(catalog,key??''))return null;","function staticUI(catalog,key,source,lang){\n if(uiMode!=='approved-only'||!catalog||!Object.hasOwn(catalog,key??'')||!['en','zh-Hans','ko','pt','fr','de'].includes(lang))return null;");
 replace("const t=e.translations?.[lang];","const t=e.translations&&Object.hasOwn(e.translations,lang)?e.translations[lang]:null;");
 replace("!['preview-candidate','approved-only'].includes(v.status)","v.status!=='approved-only'");
 replace("v.version!==1||!v.entries||typeof v.entries!=='object'||Array.isArray(v.entries)","v.version!==1||Object.keys(v).sort().join(',')!=='entries,version'||!v.entries||typeof v.entries!=='object'||Array.isArray(v.entries)");
 return js;
}
function compileFrom(worker){const start=worker.indexOf('modules["ui-approval.cjs"]'),end=worker.indexOf('modules["project-r102.cjs"]');const x=worker.slice(start,end),module={exports:{}};new Function("module","exports","require",x.slice(x.indexOf("=>{")+3,x.lastIndexOf("};")))(module,module.exports,()=>{throw Error("unexpected require")});return module.exports.compile;}
export async function runAudit(before,after,candidate,compile){
 const tests=[],test=(name,v)=>{tests.push({name,pass:!!v});if(!v)throw Error("FAIL "+name)};
 const languages=["en","zh-Hans","ko","pt","fr","de"],rows=Object.entries(candidate.entries).flatMap(([key,e])=>languages.map(language=>({key,source:e.source,kind:e.kind,language,translation:e.kind==="hero"?e.translations[language][0]:e.translations[language],...(e.kind==="hero"?{secondary:e.translations[language][1]}:{}),status:"承認済み"})));
 const full=compile(candidate,{version:1,items:rows}).catalog,empty=compile(candidate,{version:1,items:[]}).catalog;
 function runtime(js,ui,dynamic){
  const requests=[],warnings=[],node={addEventListener(){}},document={querySelector:()=>node,querySelectorAll:()=>[],createElement:tag=>({tag,textContent:""}),createTextNode:s=>({textContent:s})};
  const fetch=async p=>{requests.push(p);const data=p==="./data/ui-preview.json"?ui:dynamic;return {ok:true,text:async()=>JSON.stringify(data)}};
  class Abort{constructor(){this.signal={}}abort(){}}
  const src=js.replace("(()=>{","return (()=>{").replace("start();})();","return {loadStaticUI,loadTranslations,static:(k,s,l)=>staticUI(uiCatalog,k,s,l),fixed:(k,s,l)=>fixedValue(uiCatalog,uiMode,k,s,l),dynamic:(s,l)=>translated(translationCatalog,s,l),set:(c,m)=>{uiCatalog=c;uiMode=m;},setUI};})();");
  const api=new Function("document","localStorage","fetch","AbortController","setTimeout","clearTimeout","console",src)(document,{getItem:()=>null},fetch,Abort,()=>1,()=>{}, {warn:(...x)=>warnings.push(x.join(" "))});return {api,requests,warnings};
 }
 const ordinary=candidate.entries["ui-00"],hero=candidate.entries["ui-08"],fixed=candidate.entries["ui-76"],d={version:1,entries:{"架空情報":{en:"Synthetic information"}}},marked={...d,status:"preview-candidate"};
 const old=runtime(before,candidate,marked);test("reproduced F16 preview accepted",await old.api.loadStaticUI()===true);test("reproduced ordinary preview exposed",old.api.static("ui-00",ordinary.source,"en")===ordinary.translations.en);test("reproduced hero preview exposed",JSON.stringify(old.api.static("ui-08",hero.source,"en"))===JSON.stringify(hero.translations.en));test("F16 fixed gate already denied",old.api.fixed("ui-76",fixed.source,"en")===null);test("reproduced explicitly marked dynamic preview accepted",await old.api.loadTranslations()===true&&old.api.dynamic("架空情報","en")==="Synthetic information");
 const preview=runtime(after,candidate,marked);test("preview catalog rejected at load",await preview.api.loadStaticUI()===false);test("preview ordinary and hero absent",preview.api.static("ui-00",ordinary.source,"en")===null&&preview.api.static("ui-08",hero.source,"en")===null);test("preview fixed absent",preview.api.fixed("ui-76",fixed.source,"en")===null);
 preview.api.set(candidate.entries,"preview-candidate");test("display gate denies directly injected preview",preview.api.static("ui-00",ordinary.source,"en")===null&&preview.api.static("ui-08",hero.source,"en")===null);
 test("explicit dynamic preview marker rejected",await preview.api.loadTranslations()===false&&preview.api.dynamic("架空情報","en")===null);
 const live=runtime(after,full,d);test("synthetic compiler output accepted",await live.api.loadStaticUI()===true);test("canonical dynamic schema accepted",await live.api.loadTranslations()===true&&live.api.dynamic("架空情報","en")==="Synthetic information");
 for(const l of languages){test(l+" ordinary exact",live.api.static("ui-00",ordinary.source,l)===ordinary.translations[l]);test(l+" hero exact",JSON.stringify(live.api.static("ui-08",hero.source,l))===JSON.stringify(hero.translations[l]));test(l+" fixed exact",live.api.fixed("ui-76",fixed.source,l)===fixed.translations[l]);}
 test("stale source rejected",live.api.static("ui-00","changed","en")===null);
 test("invalid language rejected",live.api.static("ui-00",ordinary.source,"xx")===null);
 live.api.set({"ui-00":{...ordinary,translations:Object.create({en:"inherited"})}},"approved-only");test("inherited translation rejected",live.api.static("ui-00",ordinary.source,"en")===null);
 const none=runtime(after,empty,d);test("empty approved catalog accepted",await none.api.loadStaticUI()===true);test("empty has no translated content",none.api.static("ui-00",ordinary.source,"en")===null&&none.api.fixed("ui-76",fixed.source,"en")===null);
 const bad=runtime(after,{version:1,status:"unknown",entries:full.entries},{version:1,entries:{x:{en:123}}});test("unknown UI status denied",await bad.api.loadStaticUI()===false);test("invalid dynamic row denied",await bad.api.loadTranslations()===false&&bad.api.dynamic("x","en")===null);
 const sink={textContent:"",replaceChildren(...nodes){this.nodes=nodes}};live.api.setUI(sink,"<img src=x onerror=alert(1)>");test("literal text sink",sink.textContent==="<img src=x onerror=alert(1)>");live.api.setUI(sink,["<b>x</b>","<script>x</script>"]);test("hero text node sinks",sink.nodes[0].textContent==="<b>x</b>"&&sink.nodes[1].tag==="em"&&sink.nodes[1].textContent==="<script>x</script>");
 test("only approved endpoints requested",[...old.requests,...preview.requests,...live.requests,...none.requests,...bad.requests].every(p=>["./data/ui-preview.json","./data/i18n-public.json"].includes(p)));
 return tests;
}
if(process.argv[1]?.endsWith('f18-approval-runtime-safety.mjs')){const [basePath,candidatePath,workerPath,outDir]=process.argv.slice(2);if(!basePath||!candidatePath||!workerPath||!outDir)throw Error('Usage: node f18-approval-runtime-safety.mjs F16_CONTENT_JS F14_REVIEW_JSON PINNED_WORKER NEW_OUTPUT_DIR');const raw=readFileSync(basePath,'utf8'),c=readFileSync(candidatePath,'utf8'),w=readFileSync(workerPath,'utf8'),sha=s=>createHash('sha256').update(s,'utf8').digest('hex'),blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s,'utf8')+'\0').update(s,'utf8').digest('hex');if(sha(raw)!==receipt.baseComposedJsSHA256||blob(c)!==receipt.sourcePins['qa/r109/f14-semantic-consistency-review.json']||blob(w)!==receipt.sourcePins['tools/r99/worker-r109-f01-qa.mjs'])throw Error('source drift');const patched=patchSafety(raw),tests=await runAudit(raw,patched,JSON.parse(c).candidate,compileFrom(w));mkdirSync(outDir,{recursive:false});writeFileSync(resolve(outDir,'content.js'),patched,{flag:'wx'});writeFileSync(resolve(outDir,'test-results.json'),JSON.stringify({sha256:sha(patched),tests},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({pass:tests.length,total:tests.length,release:'HOLD'}));}
