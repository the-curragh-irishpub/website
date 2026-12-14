// R109-F10 offline verification receipt and compiler regression reproduction. No deployment.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {receipt as f09,candidateExtension,extract,fixedValue,patchAssets,runTests} from './f09-localization-candidate.mjs';
export const receipt={
  "version": "R109-F10",
  "date": "2026-12-14",
  "parent": "9c2985b6d73e5d00e06dd11dd09922d969614dfc",
  "decision": "PARTIAL PASS: completed hash checks, exact compiler unit integration and reduced Chromium QA; full visitor runtime/network and independent QA HOLD.",
  "source": {
    "f09Blob": "fcd976b569b86e3663a662f9578f10da968a2b97",
    "f09SHA256": "682fbd22183a7d79de63911352845f3ddeca33c407e24cf9643e1f16a6966628",
    "originalCandidateBlob": "8f292efacd1be7a5ef216ce13ac4462a3635f951",
    "f08Blob": "92e0de585dcf9919b4d7c9349adc427c86c6adf7",
    "workerRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
    "workerBlob": "bf98e5860b37367d6f235acacc5bebf8759f4cc8",
    "workerSHA256": "3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362",
    "htmlSHA256": "5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb",
    "jsSHA256": "a43261222e9dec4fd0e8f2bc86100af866bd901d0e21ea4da1c9f6a953843042",
    "patchedJsSHA256": "6a861d898fc970db68a632228d62826a402d97be864b151553eaf0f15ef941f0",
    "f03OriginalFragmentSHA256": "601734ea0da127ea3897c57781889fd6ead498399d3009fd48d551ff5a427a26",
    "patchedFragmentSHA256": "c60d005ac7e93ced2076b4d184bd713a00af775a9298e10e3272aec738290cad",
    "extraFunctionsSHA256": "79ff98d4b7987381d4b03c2fff9f20cc2edd5e505276dc8caa1eba8209eaf554",
    "candidateCompactJSONSHA256": "c29fb8ed04c70aa065dfeff01d6a9b9b6a3abf1a52f8d07112ff54c8e8d7d17f",
    "hashMethod": "SHA256 of exact decoded GitHub embedded UTF-8 asset text via JS implementation self-checked with standard abc vector; independently compare local Node/Python SHA256 of recovered fragment and exact patched fragment/extra functions/candidate text. Full Node CLI generator NOT_RUN."
  },
  "tests": {
    "f09Rerun": {
      "pass": 217,
      "total": 217,
      "scope": "Same F09 executable JS suite, exact pinned source in connector JS runtime; no browser; not new unique tests."
    },
    "compiler": {
      "pass": 49,
      "total": 49,
      "scope": "Exact ui-approval.cjs extracted from pinned worker; merged 65 original +6 extension keys in memory; empty approvals=426 pending, 0 approved; synthetic exact approvals=36 approved/390 pending; revoked, stale source/translation, wrong kind, secondary, duplicate and unknown keys denied; noscript gating.",
      "realApproved": 0
    },
    "browserPlaceholder": {
      "pass": 185,
      "total": 185,
      "reportSHA256": "ca883e9eb5066a5e29f67d8b0a771a5a24729827192a637735b33e2a2e627e08"
    },
    "browserCandidate": {
      "pass": 185,
      "total": 185,
      "reportSHA256": "14987ef10465ab3578dc6c8527d4588dd9eb8f0052560432104712408d8a3e58"
    },
    "browserScope": {
      "chromium": "144.0.7559.96",
      "viewports": [
        390,
        1440
      ],
      "localeSwitch": "Actual select change events, seven locales plus return to Japanese; F03 reduced synthetic DOM, exact F09-derived renderer fragment and setContentStatus, clearFailedContent, renderExtras byte hash matched against pinned source; synthetic fixtures including actual 36 unapproved candidate texts; status, fallback, event link, associated label, stale map/phone/event cleanup, reduced fixture overflow, no-JS static fixture.",
      "pageErrors": 0,
      "notFullPage": true,
      "notNetwork": true,
      "notNativeLayout": true
    }
  },
  "package": {
    "name": "CURRAGH-R109-F10-browser-qa.zip",
    "bytes": 188423,
    "sha256": "1ff5f8874778ddf7b42bccfffc96e5cdd902758fce72b33e702f1dc410d5f2b1",
    "library": "libfile_333541669c7081918408340302aa2510",
    "file": "file_0000000030a08206a6f236bfd8dcc92a",
    "manifestEntries": 18,
    "restore": "cmp byte-identical, SHA256, CRC, all 18 manifest hashes PASS"
  },
  "blockers": [
    {
      "step": "Direct GitHub git ls-remote",
      "result": "Could not resolve host: github.com (DNS)",
      "recovery": "GitHub connector retrieved exact pinned source; old F03 archive and R109 core transfer restored from Library. Complete exact HTML and JS not transferred to local browser."
    }
  ],
  "notRun": [
    "Full canonical visitor page in Chromium, complete CSS and native layout, actual network/timeout/partial failure through start/loadContent, apply provenance in browser, real no-JS canonical HTML, accessibility tree and screen reader, full release packaging/worker/D1/Access/OTP/live HTTP, owner and native-language review, independent QA",
    "No Cloudflare writes, publication, actual approval, permissions, main merge or additional billing."
  ],
  "next": "R109-F11: transfer the exact full pinned HTML/JS and F09 generator into authorized local test environment (compare asset SHA before running). Run complete visitor DOM with controlled response fixtures through start/loadContent/apply and real failure paths; validate no-JS full HTML and release compiler/asset manifest integration. If transfer remains blocked, preserve evidence and use independently executable F08-06/09/10/11/12 candidate work, without claiming full browser PASS. Keep candidate-only."
};
export function compilerTests(worker,original,extension,html,js,fixedValue,patchAssets){
 const start=worker.indexOf('modules["ui-approval.cjs"]'),end=worker.indexOf('modules["project-r102.cjs"]');if(start<0||end<start)throw Error("compiler anchors");
 const x=worker.slice(start,end),module={exports:{}};
 new Function("module","exports","require",x.slice(x.indexOf("=>{")+3,x.lastIndexOf("};")))(module,module.exports,()=>{throw Error("unexpected require")});
 const compile=module.exports.compile,merged={...original,entries:{...original.entries,...extension.entries}},langs=["en","zh-Hans","ko","pt","fr","de"];
 const rows=Object.entries(extension.entries).flatMap(([key,e])=>langs.map(language=>({key,source:e.source,kind:e.kind,language,translation:e.translations[language],status:"承認済み"})));
 const checks=[];const test=(name,c)=>{checks.push({name,pass:!!c});if(!c)throw Error(name)};
 const empty=compile(merged,{version:1,items:[]});test("426 pending",empty.rows.length===426&&empty.counts["確認待ち"]===426);test("empty catalog",Object.keys(empty.catalog.entries).length===0);
 const full=compile(merged,{version:1,items:rows});test("36 synthetic approvals, original 390 pending",full.counts["承認済み"]===36&&full.counts["確認待ち"]===390);test("six fixed keys only",Object.keys(full.catalog.entries).length===6);
 for(const r of rows)test(r.key+"/"+r.language+" exact compiler result",fixedValue(full.catalog.entries,full.catalog.status,r.key,r.source,r.language)===r.translation);
 for(const variant of [{status:"取消"},{translation:"STALE"},{source:"OLD"},{kind:"hero"},{secondary:"EXTRA"}]){const row={...rows[0],...variant},c=compile(merged,{version:1,items:[row]});test("reject "+Object.keys(variant)[0],!Object.hasOwn(c.catalog.entries,row.key))}
 const dup=compile(merged,{version:1,items:[rows[0],rows[0]]});test("duplicate rejected",Object.keys(dup.catalog.entries).length===0&&dup.issues.length===1);
 const bad=compile(merged,{version:1,items:[{...rows[0],key:"ui-999"}]});test("unknown key rejected",bad.issues.length===1&&Object.keys(bad.catalog.entries).length===0);
 test("unapproved HTML identical",patchAssets(html,js,empty.catalog).html===html);
 const testHTML=patchAssets(html,js,full.catalog).html;test("synthetic noscript 7 languages",langs.every(l=>testHTML.includes('class="content-noscript" lang="'+l+'"')));
 return checks;
}
if(process.argv[1]&&process.argv[1].endsWith('f10-localization-qa.mjs')){
 const [workerPath,originalPath]=process.argv.slice(2);if(!workerPath||!originalPath)throw Error('Usage: node f10-localization-qa.mjs PINNED_WORKER PINNED_UI_CANDIDATE');
 const worker=readFileSync(workerPath,'utf8'),originalRaw=readFileSync(originalPath,'utf8'),sha=s=>createHash('sha256').update(s,'utf8').digest('hex');if(sha(worker)!==receipt.source.workerSHA256)throw Error('worker SHA drift');const gitBlob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s,'utf8')+'\0').update(s,'utf8').digest('hex');if(gitBlob(originalRaw)!==receipt.source.originalCandidateBlob)throw Error('candidate blob drift');const {html,js}=extract(worker,f09.source.htmlAsset,f09.source.jsAsset);if(sha(html)!==receipt.source.htmlSHA256||sha(js)!==receipt.source.jsSHA256||sha(patchAssets(html,js).js)!==receipt.source.patchedJsSHA256)throw Error('asset SHA drift');const tests=compilerTests(worker,JSON.parse(originalRaw),candidateExtension,html,js,fixedValue,patchAssets),rerun=runTests(html,js,candidateExtension);console.log(JSON.stringify({compiler:{pass:tests.filter(x=>x.pass).length,total:tests.length,tests},f09:{pass:rerun.filter(x=>x.pass).length,total:rerun.length},realApproved:0},null,2));
}
