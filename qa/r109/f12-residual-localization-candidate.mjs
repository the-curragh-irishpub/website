// R109-F12 isolated residual localization patch and tests; no network/deployment.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {receipt as f09,candidateExtension,extract,patchAssets} from './f09-localization-candidate.mjs';
export const receipt={
  "version": "R109-F12",
  "date": "2026-12-15",
  "parent": "c88fd5ab1e4a0615a6ea0dc0ffb5cb01a40a282a",
  "decision": "Candidate implementation PASS; full canonical Chromium/release gate HOLD.",
  "source": {
    "f09Blob": "fcd976b569b86e3663a662f9578f10da968a2b97",
    "f11Blob": "b766af24eff30211533de76eed7f8184756e7c26",
    "f08Blob": "92e0de585dcf9919b4d7c9349adc427c86c6adf7",
    "originalCandidateBlob": "8f292efacd1be7a5ef216ce13ac4462a3635f951",
    "workerBlob": "bf98e5860b37367d6f235acacc5bebf8759f4cc8",
    "workerRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
    "htmlAsset": "/__r107_static/5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb/index.html",
    "jsAsset": "/__r107_static/a43261222e9dec4fd0e8f2bc86100af866bd901d0e21ea4da1c9f6a953843042/content.js",
    "hashScope": "Git blob pins checked; F10 exact asset hashes reused; offline CLI recomputes hashes."
  },
  "changes": [
    {
      "key": "ui-82",
      "id": "F08-06",
      "source": "店舗確認後に掲載",
      "approval": "確認待ち"
    },
    {
      "key": "ui-83",
      "id": "F08-09",
      "source": "アイリッシュパブ",
      "approval": "確認待ち"
    },
    {
      "key": "ui-84",
      "id": "F08-10",
      "source": "一部の内容は翻訳が利用できないため、日本語で表示しています。",
      "approval": "確認待ち"
    },
    {
      "key": "ui-85",
      "id": "F08-11",
      "source": "THE CURRAGH | 非公開開発・店舗確認用",
      "approval": "確認待ち"
    },
    {
      "key": "ui-86",
      "id": "F08-12",
      "source": "カーラの非公開開発版。公開前の店舗確認用です。",
      "approval": "確認待ち"
    }
  ],
  "counts": {
    "newKeys": 5,
    "newRows": 30,
    "priorRows": 426,
    "totalCandidateRows": 456,
    "approved": 0
  },
  "tests": {
    "pass": 56,
    "total": 56,
    "results": [
      {
        "name": "new keys unique and disjoint",
        "pass": true
      },
      {
        "name": "456 pending and empty approved catalog",
        "pass": true
      },
      {
        "name": "only thirty synthetic approvals",
        "pass": true
      },
      {
        "name": "patched full JavaScript parses",
        "pass": true
      },
      {
        "name": "initial pending distinguished",
        "pass": true
      },
      {
        "name": "initial contact distinguished",
        "pass": true
      },
      {
        "name": "both initial address markers",
        "pass": true
      },
      {
        "name": "no duplicate accessible label id",
        "pass": true
      },
      {
        "name": "English decorative labels explicitly tagged",
        "pass": true
      },
      {
        "name": "robots unchanged",
        "pass": true
      },
      {
        "name": "initial private title and description unchanged",
        "pass": true
      },
      {
        "name": "noscript unchanged",
        "pass": true
      },
      {
        "name": "new foreign text not embedded",
        "pass": true
      },
      {
        "name": "ja initial pending exact",
        "pass": true
      },
      {
        "name": "ja accessible name and language",
        "pass": true
      },
      {
        "name": "ja private title",
        "pass": true
      },
      {
        "name": "ja private description",
        "pass": true
      },
      {
        "name": "ja fallback note",
        "pass": true
      },
      {
        "name": "en initial pending exact",
        "pass": true
      },
      {
        "name": "en accessible name and language",
        "pass": true
      },
      {
        "name": "en private title",
        "pass": true
      },
      {
        "name": "en private description",
        "pass": true
      },
      {
        "name": "en fallback note",
        "pass": true
      },
      {
        "name": "zh-Hans initial pending exact",
        "pass": true
      },
      {
        "name": "zh-Hans accessible name and language",
        "pass": true
      },
      {
        "name": "zh-Hans private title",
        "pass": true
      },
      {
        "name": "zh-Hans private description",
        "pass": true
      },
      {
        "name": "zh-Hans fallback note",
        "pass": true
      },
      {
        "name": "ko initial pending exact",
        "pass": true
      },
      {
        "name": "ko accessible name and language",
        "pass": true
      },
      {
        "name": "ko private title",
        "pass": true
      },
      {
        "name": "ko private description",
        "pass": true
      },
      {
        "name": "ko fallback note",
        "pass": true
      },
      {
        "name": "pt initial pending exact",
        "pass": true
      },
      {
        "name": "pt accessible name and language",
        "pass": true
      },
      {
        "name": "pt private title",
        "pass": true
      },
      {
        "name": "pt private description",
        "pass": true
      },
      {
        "name": "pt fallback note",
        "pass": true
      },
      {
        "name": "fr initial pending exact",
        "pass": true
      },
      {
        "name": "fr accessible name and language",
        "pass": true
      },
      {
        "name": "fr private title",
        "pass": true
      },
      {
        "name": "fr private description",
        "pass": true
      },
      {
        "name": "fr fallback note",
        "pass": true
      },
      {
        "name": "de initial pending exact",
        "pass": true
      },
      {
        "name": "de accessible name and language",
        "pass": true
      },
      {
        "name": "de private title",
        "pass": true
      },
      {
        "name": "de private description",
        "pass": true
      },
      {
        "name": "de fallback note",
        "pass": true
      },
      {
        "name": "preview denied pending",
        "pass": true
      },
      {
        "name": "preview denied aside title description",
        "pass": true
      },
      {
        "name": "legacy note retained until approval",
        "pass": true
      },
      {
        "name": "empty approvals deny new title and pending",
        "pass": true
      },
      {
        "name": "stale title denied",
        "pass": true
      },
      {
        "name": "note hides when no untranslated content",
        "pass": true
      },
      {
        "name": "failed load replaces pending marker",
        "pass": true
      },
      {
        "name": "valid hours remove pending or fallback provenance",
        "pass": true
      }
    ]
  },
  "failedAttempts": [
    "Initial regression failed 'note hides when no untranslated content': mock status elements were visible by default while their unapproved strings correctly marked incomplete. Corrected test setup to match loaded-state hidden attributes; production candidate patch unchanged. Rerun passed."
  ],
  "decisions": [
    "Five keys reuse exact approved-only compiler; no new schema or live catalog write.",
    "Before load, mark pending hours independently of contact fallback; preserve F09 reset on success/failure.",
    "Aside accessible name via sr-only language-tagged text; English decorative labels tagged en.",
    "Existing localized fallback indicator retained until new neutral wording approved; Japanese note hidden by design.",
    "Private metadata only; preserve robots noindex and Japanese fallback."
  ],
  "limitations": [
    "Direct GitHub DNS resolution unavailable (getent hosts returned no result); full asset transfer to Chromium not completed.",
    "Actual patched renderer and pinned compiler executed in connector JS with minimal DOM doubles and synthetic approvals. No actual browser, real HTTP, timeout, assistive technology, owner/native-language or independent QA.",
    "Legacy missing translation note remains until new wording is approved. Initial HTML remains Japanese default; no-JS inherited from F09.",
    "No production/source replacement, main, publication, approval, permission or additional charges."
  ],
  "next": "R109-F13: assemble candidate catalog and reconcile 142 prior revisions plus 66 new translations against exact source, then separate independent QA and full Chromium/manifest integration when exact asset transfer is available. No release or approval."
};
export const residualExtension={
  "version": 1,
  "status": "preview-candidate",
  "entries": {
    "ui-82": {
      "source": "店舗確認後に掲載",
      "kind": "text",
      "translations": {
        "en": "To be listed after confirmation by the pub",
        "zh-Hans": "经店方确认后公布",
        "ko": "매장 확인 후 게시 예정",
        "pt": "A publicar após confirmação pelo pub",
        "fr": "À publier après confirmation par le pub",
        "de": "Veröffentlichung nach Bestätigung durch den Pub"
      }
    },
    "ui-83": {
      "source": "アイリッシュパブ",
      "kind": "text",
      "translations": {
        "en": "Irish pub",
        "zh-Hans": "爱尔兰酒吧",
        "ko": "아이리시 펍",
        "pt": "Pub irlandês",
        "fr": "Pub irlandais",
        "de": "Irish Pub"
      }
    },
    "ui-84": {
      "source": "一部の内容は翻訳が利用できないため、日本語で表示しています。",
      "kind": "text",
      "translations": {
        "en": "Some content is displayed in Japanese because translations are not available.",
        "zh-Hans": "部分内容暂无译文，因此以日文显示。",
        "ko": "일부 내용은 번역을 이용할 수 없어 일본어로 표시됩니다.",
        "pt": "Alguns conteúdos são exibidos em japonês porque as traduções não estão disponíveis.",
        "fr": "Certains contenus sont affichés en japonais, car les traductions ne sont pas disponibles.",
        "de": "Einige Inhalte werden auf Japanisch angezeigt, da keine Übersetzungen verfügbar sind."
      }
    },
    "ui-85": {
      "source": "THE CURRAGH | 非公開開発・店舗確認用",
      "kind": "text",
      "translations": {
        "en": "THE CURRAGH | Private development · owner review",
        "zh-Hans": "THE CURRAGH | 非公开开发版 · 店方审核用",
        "ko": "THE CURRAGH | 비공개 개발판 · 매장 확인용",
        "pt": "THE CURRAGH | Desenvolvimento privado · revisão do proprietário",
        "fr": "THE CURRAGH | Développement privé · validation par le propriétaire",
        "de": "THE CURRAGH | Private Entwicklung · Prüfung durch den Inhaber"
      }
    },
    "ui-86": {
      "source": "カーラの非公開開発版。公開前の店舗確認用です。",
      "kind": "text",
      "translations": {
        "en": "Private development version of THE CURRAGH. For owner review before publication.",
        "zh-Hans": "THE CURRAGH 的非公开开发版，供店方在发布前审核。",
        "ko": "THE CURRAGH의 비공개 개발판입니다. 공개 전 매장 확인용입니다.",
        "pt": "Versão privada de desenvolvimento do THE CURRAGH, para revisão do proprietário antes da publicação.",
        "fr": "Version privée de développement du THE CURRAGH, destinée à la validation par le propriétaire avant publication.",
        "de": "Private Entwicklungsversion von THE CURRAGH zur Prüfung durch den Inhaber vor der Veröffentlichung."
      }
    }
  }
};
export function patchResidual(html,js){
 const replace=(s,a,b,n=1)=>{if(s.split(a).length!==n+1)throw Error("anchor missing/ambiguous: "+a.slice(0,100));return s.split(a).join(b)};
 for(const [field,source,key,count] of [["hours","店舗確認後に掲載","ui-82",1],["hours","店舗にご確認ください","ui-80",1],["address","所在地は店舗にご確認ください","ui-79",2]])html=replace(html,`<span data-field="${field}" data-lang="ja">${source}</span>`,`<span data-field="${field}" data-lang="ja" data-fixed-ui="${key}">${source}</span>`,count);
 html=replace(html,'<aside aria-label="Irish pub" class="pub-type-panel">','<aside aria-labelledby="pub-type-accessible" class="pub-type-panel"><span id="pub-type-accessible" class="sr-only" lang="ja">アイリッシュパブ</span>');
 for(const [tag,cls] of [["p","pub-type-overline"],["p","pub-type-since"],["div","pub-type-lines"]])html=replace(html,`<${tag} class="${cls}">`,`<${tag} class="${cls}" lang="en">`);
 js=replace(js,'["ui-76","ui-77","ui-78","ui-79","ui-80","ui-81"].includes(key)','["ui-76","ui-77","ui-78","ui-79","ui-80","ui-81","ui-82","ui-83","ui-84","ui-85","ui-86"].includes(key)');
 js=replace(js," const note=$('#translation-note');if(note){note.textContent=missingNotes[lang];note.hidden=!incomplete||lang==='ja';}",` const note=$('#translation-note');if(note){const source='一部の内容は翻訳が利用できないため、日本語で表示しています。';const t=fixedValue(uiCatalog,uiMode,'ui-84',source,lang);note.textContent=lang==='ja'?'':t??missingNotes[lang];note.lang=lang;note.hidden=!incomplete||lang==='ja';}
 const aside=$('#pub-type-accessible');if(aside){const source='アイリッシュパブ',t=fixedValue(uiCatalog,uiMode,'ui-83',source,lang);aside.textContent=t??source;aside.lang=t===null?'ja':lang;}
 const title=$('title');if(title){const source='THE CURRAGH | 非公開開発・店舗確認用',t=fixedValue(uiCatalog,uiMode,'ui-85',source,lang);title.textContent=t??source;title.lang=t===null?'ja':lang;}
 const description=$('meta[name="description"]');if(description){const source='カーラの非公開開発版。公開前の店舗確認用です。',t=fixedValue(uiCatalog,uiMode,'ui-86',source,lang);description.setAttribute('content',t??source);description.lang=t===null?'ja':lang;}`);
 return {html,js};
}
function extractCompiler(worker){
 const start=worker.indexOf('modules["ui-approval.cjs"]'),end=worker.indexOf('modules["project-r102.cjs"]');if(start<0||end<start)throw Error("compiler anchors");const x=worker.slice(start,end),module={exports:{}};new Function("module","exports","require",x.slice(x.indexOf("=>{")+3,x.lastIndexOf("};")))(module,module.exports,()=>{throw Error("unexpected require")});return module.exports.compile;
}
export function runTests(html,js,original,oldExtension,residual,compile){
 const tests=[];const test=(name,p)=>{tests.push({name,pass:!!p});if(!p)throw Error("FAIL "+name)};
 const l=["en","zh-Hans","ko","pt","fr","de"],keys=Object.keys(residual.entries);
 test("new keys unique and disjoint",keys.length===5&&keys.every(k=>!Object.hasOwn(original.entries,k)&&!Object.hasOwn(oldExtension.entries,k)));
 const merged={...original,entries:{...original.entries,...oldExtension.entries,...residual.entries}};
 const approvalRows=Object.entries(residual.entries).flatMap(([key,e])=>l.map(language=>({key,source:e.source,kind:e.kind,language,translation:e.translations[language],status:"承認済み"})));
 const pending=compile(merged,{version:1,items:[]}),approved=compile(merged,{version:1,items:approvalRows});
 test("456 pending and empty approved catalog",pending.counts["確認待ち"]===456&&Object.keys(pending.catalog.entries).length===0);
 test("only thirty synthetic approvals",approved.counts["承認済み"]===30&&approved.counts["確認待ち"]===426&&Object.keys(approved.catalog.entries).length===5);
 const patched=patchResidual(html,js);
 test("patched full JavaScript parses",typeof new Function(patched.js)==="function");
 test("initial pending distinguished",patched.html.includes('data-fixed-ui="ui-82">店舗確認後に掲載'));
 test("initial contact distinguished",patched.html.includes('data-fixed-ui="ui-80">店舗にご確認ください'));
 test("both initial address markers",patched.html.split('data-fixed-ui="ui-79">所在地は店舗にご確認ください').length===3);
 test("no duplicate accessible label id",patched.html.split('id="pub-type-accessible"').length===2&&patched.html.includes('aria-labelledby="pub-type-accessible"')&&!patched.html.includes('aria-label="Irish pub"'));
 test("English decorative labels explicitly tagged",["pub-type-overline","pub-type-since","pub-type-lines"].every(c=>patched.html.includes('class="'+c+'" lang="en"')));
 test("robots unchanged",patched.html.match(/<meta[^>]*name="robots"[^>]*>/)?.[0]===html.match(/<meta[^>]*name="robots"[^>]*>/)?.[0]);
 test("initial private title and description unchanged",["<title>THE CURRAGH | 非公開開発・店舗確認用</title>",'<meta content="カーラの非公開開発版。公開前の店舗確認用です。" name="description"/>'].every(x=>patched.html.includes(x)));
 test("noscript unchanged",patched.html.match(/<noscript>[\s\S]*?<\/noscript>/)?.[0]===html.match(/<noscript>[\s\S]*?<\/noscript>/)?.[0]);
 test("new foreign text not embedded",Object.values(residual.entries).every(e=>Object.values(e.translations).every(t=>(!patched.html.includes(t)||html.includes(t))&&(!patched.js.includes(t)||js.includes(t)))));
 const nodes={};function node(text=""){return {textContent:text,lang:"",hidden:false,dataset:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(){},closest(){return null},hasAttribute(k){return k==="data-field"&&Object.hasOwn(this.dataset,"field")},after(n){this.generated=n;n.parentElement=this.parentElement},replaceChildren(...n){this.children=n},remove(){},classList:{remove(){}}}}
 for(const k of ["#translation-note","#content-partial","#content-failure","#pub-type-accessible","title",'meta[name="description"]',"nav.links","#language",'label[for="language"]',".asset-slots","#phone-value","#map-link","#hours-note","#overnight-note","#holiday-row","#notices","#events","#events-nav","#external-links","#special-hours","#visit-review-note","#event-list","#external-list","#special-hours-list"])nodes[k]=node();
 nodes["#content-partial"].hidden=true;nodes["#content-failure"].hidden=true;
 const ja=node("店舗確認後に掲載"),en=node("To be confirmed"),parent=node();ja.dataset={lang:"ja",field:"hours",fixedUi:"ui-82"};en.dataset={lang:"en",field:"hours"};ja.nextElementSibling=en;ja.parentElement=parent;en.parentElement=parent;
 const missing=node("未翻訳の架空情報"),missingEn=node();missing.dataset={lang:"ja",dynamic:"1"};missingEn.dataset.lang="en";missing.nextElementSibling=missingEn;missing.parentElement=parent;missingEn.parentElement=parent;
 let pairs=[ja,missing];
 const doc={documentElement:node(),querySelector:s=>nodes[s]??null,querySelectorAll:s=>s==='span[data-lang="ja"]'?pairs:s==="[data-field]"?[ja,en]:[],createElement:()=>node(),createTextNode:t=>node(t)};
 const instrumented=patched.js.replace("(()=>{","return (()=>{").replace("start();})();","return {renderLanguage,clearFailedContent,apply,setCatalog:(c,m,d={})=>{uiCatalog=c;uiMode=m;translationCatalog=d;}};})();");
 const api=new Function("document","localStorage",instrumented)(doc,{getItem:()=>null,setItem(){}});
 const get=(k,l)=>residual.entries[k].translations[l]??residual.entries[k].source;
 api.setCatalog(approved.catalog.entries,"approved-only",{"店舗確認後に掲載":{en:"WRONG DYNAMIC"}});
 for(const language of ["ja",...l]){
  api.renderLanguage(language);
  test(language+" initial pending exact",language==="ja"?ja.textContent===get("ui-82","ja"):(language==="en"?en:en.generated).textContent===get("ui-82",language));
  test(language+" accessible name and language",nodes["#pub-type-accessible"].textContent===get("ui-83",language)&&nodes["#pub-type-accessible"].lang===language);
  test(language+" private title",nodes.title.textContent===get("ui-85",language)&&nodes.title.lang===language&&nodes.title.textContent.startsWith("THE CURRAGH |"));
  test(language+" private description",nodes['meta[name="description"]'].attrs.content===get("ui-86",language)&&nodes['meta[name="description"]'].lang===language);
  test(language+" fallback note",language==="ja"?nodes["#translation-note"].hidden&&nodes["#translation-note"].textContent==="":!nodes["#translation-note"].hidden&&nodes["#translation-note"].textContent===get("ui-84",language)&&nodes["#translation-note"].lang===language);
 }
 api.setCatalog(residual.entries,"preview-candidate",{"店舗確認後に掲載":{en:"WRONG DYNAMIC"}});api.renderLanguage("en");
 test("preview denied pending",en.textContent===get("ui-82","ja")&&en.lang==="ja");
 test("preview denied aside title description",nodes["#pub-type-accessible"].lang==="ja"&&nodes.title.textContent===get("ui-85","ja")&&nodes['meta[name="description"]'].attrs.content===get("ui-86","ja"));
 test("legacy note retained until approval",nodes["#translation-note"].textContent==="Some recently updated content is shown in Japanese until translations are available.");
 api.setCatalog(pending.catalog.entries,"approved-only");api.renderLanguage("de");test("empty approvals deny new title and pending",nodes.title.lang==="ja"&&en.generated.textContent===get("ui-82","ja"));
 const stale={...approved.catalog.entries,"ui-85":{...approved.catalog.entries["ui-85"],source:"OLD"}};api.setCatalog(stale,"approved-only");api.renderLanguage("fr");test("stale title denied",nodes.title.textContent===get("ui-85","ja")&&nodes.title.lang==="ja");
 api.setCatalog(approved.catalog.entries,"approved-only");pairs=[ja];api.renderLanguage("en");test("note hides when no untranslated content",nodes["#translation-note"].hidden);
 api.clearFailedContent();test("failed load replaces pending marker",ja.dataset.fixedUi==="ui-80"&&ja.textContent==="店舗にご確認ください");
 const d={hours:{ja:"架空営業時間",en:"Synthetic hours"},address:{ja:"架空住所"},structuredFields:[],menu:[],photos:{},phone:"",holiday:{ja:""},notice:{ja:""},overnightNote:false};for(const k of ["station","seating","payment","admission","groups"])d[k]={ja:"",en:""};
 api.apply(d);test("valid hours remove pending or fallback provenance",!Object.hasOwn(ja.dataset,"fixedUi")&&ja.textContent==="架空営業時間");
 return tests;
}
if(process.argv[1]?.endsWith('f12-residual-localization-candidate.mjs')){const [workerPath,originalPath,outDir]=process.argv.slice(2);if(!workerPath||!originalPath||!outDir)throw Error('Usage: node f12-residual-localization-candidate.mjs PINNED_WORKER ORIGINAL_UI_CANDIDATE NEW_OUTPUT_DIR');const worker=readFileSync(workerPath,'utf8'),raw=readFileSync(originalPath,'utf8'),sha=s=>createHash('sha256').update(s,'utf8').digest('hex'),gitBlob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s,'utf8')+'\0').update(s,'utf8').digest('hex');if(sha(worker)!=='3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362'||gitBlob(raw)!==receipt.source.originalCandidateBlob)throw Error('source drift');const {html,js}=extract(worker,f09.source.htmlAsset,f09.source.jsAsset),base=patchAssets(html,js);if(sha(html)!==f09.source.htmlAsset.split('/')[2]||sha(js)!==f09.source.jsAsset.split('/')[2]||sha(base.js)!=='6a861d898fc970db68a632228d62826a402d97be864b151553eaf0f15ef941f0')throw Error('asset drift');const tests=runTests(base.html,base.js,JSON.parse(raw),candidateExtension,residualExtension,extractCompiler(worker)),out=patchResidual(base.html,base.js);mkdirSync(outDir,{recursive:false});for(const [name,content] of [['index.html',out.html],['content.js',out.js],['ui-residual-candidate.json',JSON.stringify(residualExtension,null,2)+'\n'],['test-results.json',JSON.stringify({pass:tests.length,total:tests.length,tests},null,2)+'\n']])writeFileSync(resolve(outDir,name),content,{flag:'wx'});console.log(JSON.stringify({pass:tests.length,total:tests.length,approved:0}));}
