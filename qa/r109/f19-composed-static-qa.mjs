// R109-F19 isolated static composition, no deployment.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {receipt as f09,extract,patchAssets,candidateExtension} from './f09-localization-candidate.mjs';
import {patchResidual} from './f12-residual-localization-candidate.mjs';
import {receipt as f16,buildQA,verifyManifest} from './f16-offline-static-qa.mjs';
import {patchSafety,runAudit} from './f18-approval-runtime-safety.mjs';
import {run as runPipeline} from './f11-start-pipeline-qa.mjs';
export const receipt={
  "version": "R109-F19",
  "date": "2026-12-15",
  "parent": "33740c5db047a4acb5768038053811209215d4a5",
  "decision": "PASS isolated composition and regression; all release gates HOLD",
  "sourcePins": {
    "qa/r109/f15-owner-review.md": "f0b6c40b757451c088d316834e18a54806a1524e",
    "qa/r109/f14-semantic-consistency-review.json": "eca76cb33ce78f2753c837c5aed3b9f66b0ffe9c",
    "qa/r109/f12-residual-localization-candidate.mjs": "bfe66330b76c19542877f643732f725e2216ae23",
    "qa/r109/f09-localization-candidate.mjs": "fcd976b569b86e3663a662f9578f10da968a2b97",
    "data/ui-preview.json": "8f292efacd1be7a5ef216ce13ac4462a3635f951",
    "data/ui-approvals.json": "189020e18bc9acace96439ae7cb707449522be03",
    "qa/r109/f10-localization-qa.mjs": "fca4cb23837ca0c2eaf3636c9a3534ced183eaad",
    "qa/r109/f11-start-pipeline-qa.mjs": "b766af24eff30211533de76eed7f8184756e7c26",
    "tools/r99/worker-r109-f01-qa.mjs": "bf98e5860b37367d6f235acacc5bebf8759f4cc8",
    "qa/r109/f16-offline-static-qa.mjs": "31cd8dfc29b721c0da6bf5f6d19d978c4615b923",
    "qa/r109/f18-approval-runtime-safety.mjs": "28449f9a39b28ead272265b16813f89d50f5a815",
    "qa/r109/f17-http-browser-qa.py": "6a912eaa5b26e5eb43e3d12271c75ae8f34886f6",
    "qa/r109/f17-http-browser-qa-receipt.json": "0158af3e57870920bc2d469d04680e3ce38b27ca"
  },
  "sourceTextSHA256": {
    "qa/r109/f15-owner-review.md": "ad06a7134209827884b6e0e7584f480b8ac3dfee73135293e9e56047a66c87d6",
    "qa/r109/f14-semantic-consistency-review.json": "8f769f835cc6a7e98630fc3b0aed959e3b5c62a09007400d320e70e4dfe94eb2",
    "qa/r109/f12-residual-localization-candidate.mjs": "0deabbb232244f58c802ccd367288444a9f8b1752a158a87153cf2c1fb37879a",
    "qa/r109/f09-localization-candidate.mjs": "682fbd22183a7d79de63911352845f3ddeca33c407e24cf9643e1f16a6966628",
    "data/ui-preview.json": "a7960ace92de06d83664cb4a56d746443b72c23291941d8ab307168cdb03fdf1",
    "data/ui-approvals.json": "da6fa0fb6dc64a3faf1f81f830b8696ccf02b9c654135111429090fa240870f8",
    "qa/r109/f10-localization-qa.mjs": "67d48cb88dca46058ec2244d67ef9acce1443486e9e9f2e4916d05e62e5bb759",
    "qa/r109/f11-start-pipeline-qa.mjs": "a0a51d2ce8f3427673688b34635fc197d520f0586a17bdbc7016eb0354f85f55",
    "tools/r99/worker-r109-f01-qa.mjs": "3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362",
    "qa/r109/f16-offline-static-qa.mjs": "3197cf1c6c2a38eea53244fbee97ff5359e9f2fe4219621650d9c0df1b15f152",
    "qa/r109/f18-approval-runtime-safety.mjs": "99bea46f6833d8f78b7ca8092185861a27bfd0cd7b38fb129a2f10dd8dd7717b",
    "qa/r109/f17-http-browser-qa.py": "83c71417f7c388b75dc26b605def08801ce2d6642d0097edec790ab5d409063b",
    "qa/r109/f17-http-browser-qa-receipt.json": "295d44e13c5a8d7d29bd6341235807865a671889400810b992c36e403811a905"
  },
  "workerRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
  "baseManifest": {
    "assets/photos/qa.jpg": {
      "sha256": "b4df169b9a5c53b2b40395a754cf48729d6e7ea374a365843396529f2a518826",
      "bytes": 869
    },
    "content.js": {
      "sha256": "00b45e60f921c3924d12fa95aa22d34a5c3b4901e1e023238ae37c0ebf827de9",
      "bytes": 34976
    },
    "data/ui-preview.json": {
      "sha256": "c92c8cb6b175904534928156459cc6dfb58542eb2f39dfd497d5baf843036d10",
      "bytes": 52
    },
    "index.html": {
      "sha256": "04f47d11cbd268d7927542998119a6ab6be57f56716994ebf0bda1ae9b359141",
      "bytes": 44102
    }
  },
  "qaManifest": {
    "assets/photos/qa.jpg": {
      "sha256": "b4df169b9a5c53b2b40395a754cf48729d6e7ea374a365843396529f2a518826",
      "bytes": 869
    },
    "content.js": {
      "sha256": "db6cf234f552976ca0003a2be69718eb43a7e61b63b9ed161d27f4eb46335487",
      "bytes": 35142
    },
    "data/ui-preview.json": {
      "sha256": "c92c8cb6b175904534928156459cc6dfb58542eb2f39dfd497d5baf843036d10",
      "bytes": 52
    },
    "index.html": {
      "sha256": "04f47d11cbd268d7927542998119a6ab6be57f56716994ebf0bda1ae9b359141",
      "bytes": 44102
    }
  },
  "derivedRunnerSHA256": "93c5be7940e3b34cf62151e8a45617817ffa6ec588fa745a509963b5840680af",
  "counts": {
    "staticFiles": 4,
    "candidateRows": 456,
    "approved": 0
  },
  "tests": {
    "pass": 17,
    "total": 17,
    "results": [
      {
        "name": "nine F16 source SHA256 exact",
        "pass": true
      },
      {
        "name": "F16 reproduced exact four files",
        "pass": true
      },
      {
        "name": "F18 input exact F16 JS SHA256",
        "pass": true
      },
      {
        "name": "only content.js changed",
        "pass": true
      },
      {
        "name": "new four-file manifest verifies",
        "pass": true
      },
      {
        "name": "deterministic rebuild",
        "pass": true
      },
      {
        "name": "empty approved catalog remains exact",
        "pass": true
      },
      {
        "name": "HTML privacy markers unchanged",
        "pass": true
      },
      {
        "name": "runner pin changed only",
        "pass": true
      },
      {
        "name": "runner matches new JS hash and drops old",
        "pass": true
      },
      {
        "name": "F16 manifest refuses new bytes",
        "pass": true
      },
      {
        "name": "F19 manifest refuses F16 bytes",
        "pass": true
      },
      {
        "name": "F19 patch rejects double application",
        "pass": true
      },
      {
        "name": "wrong runner version rejected",
        "pass": true
      },
      {
        "name": "candidate data route denied",
        "pass": true
      },
      {
        "name": "F18 regression rerun all pass",
        "pass": true
      },
      {
        "name": "F11 pipeline rerun all pass",
        "pass": true
      }
    ]
  },
  "reruns": {
    "F18": {
      "pass": 40,
      "total": 40
    },
    "F11": {
      "pass": 169,
      "total": 169,
      "cases": 23
    }
  },
  "releaseGates": [
    {
      "id": "G01",
      "state": "HOLD",
      "require": "Owner facts and Japanese source confirmation, F15 responses absent"
    },
    {
      "id": "G02",
      "state": "HOLD",
      "require": "Independent native-language review and exact approval snapshots"
    },
    {
      "id": "G03",
      "state": "HOLD",
      "require": "Complete canonical visitor Chromium, controlled HTTP/timeout and no-JS, real accessibility tree"
    },
    {
      "id": "G04",
      "state": "HOLD",
      "require": "Actual Worker release-manifest integration and D1/Access/live state verification; offline manifest is NOT actual release manifest"
    },
    {
      "id": "G05",
      "state": "HOLD",
      "require": "Explicit publication/integration authorization"
    }
  ],
  "decisions": [
    "Only content.js changes in new static package; F16 manifest and F17 runner remain immutable.",
    "Derive a version-specific F19 runner with exactly the new manifest pin; do not weaken allowlist or policy. Runner source is generated outside served static directory.",
    "Actual approvals stay empty. No candidate catalog emitted in served files."
  ],
  "limitations": [
    "Connector JavaScript execution verified composition and regressions; no local CLI filesystem output or Python execution of derived runner in this turn.",
    "F17 managed Chromium block and DNS/asset transfer blocker remain recorded; not retested this turn. Full browser, actual release manifest/Worker/D1, independent/native QA, owner responses not run.",
    "No deployment, main merge, permission or billing changes."
  ],
  "next": "R109-F20: verify owner/translation approval handoff and prepare actual authorized full-page QA transfer; run only where policy permits. Avoid repeated unchanged smoke tests or additional charges. All release gates HOLD."
};
function bytes(s){return Array.from(encodeURIComponent(s).match(/%[0-9A-F]{2}|./g)??[],c=>c[0]==="%"?parseInt(c.slice(1),16):c.charCodeAt(0))}
function decode(b){return decodeURIComponent(Array.from(b,x=>"%"+x.toString(16).padStart(2,"0")).join(""))}
export function composeF19(base,expected,patch,verify,hash){
 if(JSON.stringify(base.manifest)!==JSON.stringify(expected)||!verify(base.files,expected,hash))throw Error("F16 manifest drift");
 const before=decode(base.files["content.js"]),after=patch(before);
 if(before===after||typeof new Function(after)!=="function")throw Error("patch missing or syntax");
 const files={...base.files,"content.js":bytes(after)},manifest=Object.fromEntries(Object.keys(files).sort().map(k=>[k,{sha256:hash(files[k]),bytes:files[k].length}]));
 verify(files,manifest,hash);
 return {files,manifest,before,after,approvalCounts:base.approvalCounts};
}
export function bindRunner(source,prior,next){
 const pin=m=> "PIN = {"+Object.entries(m).map(([k,v])=>"'"+k+"': ('"+v.sha256+"', "+v.bytes+")").join(", ")+"}";
 const from=pin(prior),to=pin(next);
 if(source.split(from).length!==2)throw Error("runner pin mismatch");
 return source.replace(from,()=>to);
}
function compileFrom(worker){const start=worker.indexOf('modules["ui-approval.cjs"]'),end=worker.indexOf('modules["project-r102.cjs"]');const x=worker.slice(start,end),module={exports:{}};new Function("module","exports","require",x.slice(x.indexOf("=>{")+3,x.lastIndexOf("};")))(module,module.exports,()=>{throw Error("unexpected require")});return module.exports.compile;}
if(process.argv[1]?.endsWith('f19-composed-static-qa.mjs')){const [root,workerPath,outDir]=process.argv.slice(2);if(!root||!workerPath||!outDir)throw Error('Usage: node f19-composed-static-qa.mjs PINNED_REPO_ROOT PINNED_WORKER NEW_OUTPUT_DIR');const hash=b=>createHash('sha256').update(Buffer.from(b)).digest('hex'),raw={};for(const [p,h] of Object.entries(receipt.sourceTextSHA256)){const s=readFileSync(p.startsWith('tools/')?workerPath:resolve(root,p),'utf8');if(hash(bytes(s))!==h)throw Error('source drift '+p);raw[p]=s;}const worker=raw['tools/r99/worker-r109-f01-qa.mjs'],candidate=JSON.parse(raw['qa/r109/f14-semantic-consistency-review.json']).candidate,approvals=JSON.parse(raw['data/ui-approvals.json']),owner=JSON.parse(raw['qa/r109/f15-owner-review.md'].split('<!-- machine-readable handoff\n')[1].split('\n-->\n')[0]);const old=buildQA(worker,candidate,approvals,owner,extract,patchAssets,patchResidual,f09.source.htmlAsset,f09.source.jsAsset,hash),r=composeF19(old,f16.qaManifest,patchSafety,verifyManifest,hash),runner=bindRunner(raw['qa/r109/f17-http-browser-qa.py'],f16.qaManifest,r.manifest);if(JSON.stringify(r.manifest)!==JSON.stringify(receipt.qaManifest)||hash(bytes(runner))!==receipt.derivedRunnerSHA256)throw Error('derived drift');const audit=await runAudit(r.before,r.after,candidate,compileFrom(worker)),pipeline=await runPipeline(r.after,candidateExtension);if(audit.length!==40||!audit.every(x=>x.pass)||pipeline.tests.length!==169||!pipeline.tests.every(x=>x.pass))throw Error('regression failed');mkdirSync(outDir,{recursive:false});const served=resolve(outDir,'static');mkdirSync(served);for(const [p,b] of Object.entries(r.files)){const dest=resolve(served,p);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,Buffer.from(b),{flag:'wx'});}writeFileSync(resolve(outDir,'qa-manifest.json'),JSON.stringify(r.manifest,null,2)+'\n',{flag:'wx'});writeFileSync(resolve(outDir,'f19-http-browser-qa.py'),runner,{flag:'wx'});verifyManifest(Object.fromEntries(Object.keys(r.files).map(p=>[p,Array.from(readFileSync(resolve(served,p)))])),r.manifest,hash);console.log(JSON.stringify({manifest:r.manifest,regression:{audit:audit.length,pipeline:pipeline.tests.length},release:'HOLD'},null,2));}
