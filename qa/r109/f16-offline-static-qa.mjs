// R109-F16 private offline static QA generator. No server, network or deployment.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {receipt as f09,extract,patchAssets} from './f09-localization-candidate.mjs';
import {patchResidual} from './f12-residual-localization-candidate.mjs';
export const receipt={
  "version": "R109-F16",
  "date": "2026-12-15",
  "parent": "89e00dd7d640275d45a856f71770ba0983486ba3",
  "decision": "Offline static QA package generation PASS; production/release HOLD",
  "sourcePins": {
    "qa/r109/f15-owner-review.md": "f0b6c40b757451c088d316834e18a54806a1524e",
    "qa/r109/f14-semantic-consistency-review.json": "eca76cb33ce78f2753c837c5aed3b9f66b0ffe9c",
    "qa/r109/f12-residual-localization-candidate.mjs": "bfe66330b76c19542877f643732f725e2216ae23",
    "qa/r109/f09-localization-candidate.mjs": "fcd976b569b86e3663a662f9578f10da968a2b97",
    "data/ui-preview.json": "8f292efacd1be7a5ef216ce13ac4462a3635f951",
    "data/ui-approvals.json": "189020e18bc9acace96439ae7cb707449522be03",
    "qa/r109/f10-localization-qa.mjs": "fca4cb23837ca0c2eaf3636c9a3534ced183eaad",
    "qa/r109/f11-start-pipeline-qa.mjs": "b766af24eff30211533de76eed7f8184756e7c26",
    "tools/r99/worker-r109-f01-qa.mjs": "bf98e5860b37367d6f235acacc5bebf8759f4cc8"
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
    "tools/r99/worker-r109-f01-qa.mjs": "3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362"
  },
  "workerRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
  "originalManifest": {
    "assets/photos/qa.jpg": {
      "sha256": "b4df169b9a5c53b2b40395a754cf48729d6e7ea374a365843396529f2a518826",
      "bytes": 869
    },
    "content.js": {
      "sha256": "a43261222e9dec4fd0e8f2bc86100af866bd901d0e21ea4da1c9f6a953843042",
      "bytes": 32396
    },
    "data/ui-preview.json": {
      "sha256": "7bf511b325c1c3d73407669abd16c2b2817fb515808dc78e22f8cf61fe4c59dd",
      "bytes": 65
    },
    "index.html": {
      "sha256": "5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb",
      "bytes": 43881
    }
  },
  "qaManifest": {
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
  "counts": {
    "candidateRows": 456,
    "repositoryApproved": 0,
    "staticFiles": 4,
    "ownerGroupsUnanswered": 8,
    "technicalGroup": 1
  },
  "tests": {
    "pass": 18,
    "total": 18,
    "results": [
      {
        "name": "hash known vector",
        "pass": true
      },
      {
        "name": "four original manifest files verified",
        "pass": true
      },
      {
        "name": "four derived manifest files verified",
        "pass": true
      },
      {
        "name": "reproducible static manifest",
        "pass": true
      },
      {
        "name": "456 pending",
        "pass": true
      },
      {
        "name": "private markers present",
        "pass": true
      },
      {
        "name": "photo preserved byte for byte",
        "pass": true
      },
      {
        "name": "tampered JS byte denied",
        "pass": true
      },
      {
        "name": "missing file denied",
        "pass": true
      },
      {
        "name": "extra candidate path denied",
        "pass": true
      },
      {
        "name": "wrong manifest byte count denied",
        "pass": true
      },
      {
        "name": "wrong manifest hash denied",
        "pass": true
      },
      {
        "name": "preview candidate denied even with matching hash",
        "pass": true
      },
      {
        "name": "synthetic approved denied even with matching hash",
        "pass": true
      },
      {
        "name": "nonempty approval input denied",
        "pass": true
      },
      {
        "name": "owner answer drift denied",
        "pass": true
      },
      {
        "name": "missing candidate key denied",
        "pass": true
      },
      {
        "name": "output only allowed static paths",
        "pass": true
      }
    ]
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
    "Generate exactly four offline static files, including pinned synthetic QA photo; no candidate catalog or approval rows emitted under served paths. No dynamic data copied to output. No worker deployment or release pointer.",
    "Require empty pinned approval input and unanswered F15 group state; fail closed if either changes. Local CLI checks exact source hashes; output directory must be new.",
    "Use independent SHA256 implementation in connector execution, self-check with abc; local CLI uses node:crypto. Manifest uses UTF-8 bytes, not JS character count."
  ],
  "limitations": [
    "In-memory generator and manifest negative tests executed in connector JS; Node CLI and filesystem generation not executed here. Local getent hosts github.com returned no address; Node and Chromium present but full transfer unavailable.",
    "Static QA package only, no actual browser, HTTP, live approval/D1 or full worker manifest integration; no independent QA or owner response.",
    "No main, production, release, permissions, billing or formal approvals changed."
  ],
  "next": "R109-F17: run F16 CLI in authorized environment with exact files from pinned branch/worker ref; add controlled dynamic response fixtures and exercise full Chromium. If transfer blocked, prepare deterministic local HTTP fixture and browser test runner without claiming execution. Keep all release gates HOLD."
};
function bytes(s){return Array.from(encodeURIComponent(s).match(/%[0-9A-F]{2}|./g)??[],ch=>ch[0]==="%"?parseInt(ch.slice(1),16):ch.charCodeAt(0))}
function b64(s){const alpha="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";let n=0,b=0,out=[];for(const c of s){if(c==="=")break;const x=alpha.indexOf(c);if(x<0)throw Error("invalid b64");n=(n<<6)|x;b+=6;if(b>=8){b-=8;out.push((n>>b)&255)}}return out}
function compiler(worker){const start=worker.indexOf('modules["ui-approval.cjs"]'),end=worker.indexOf('modules["project-r102.cjs"]');if(start<0||end<start)throw Error("compiler anchors");const x=worker.slice(start,end),module={exports:{}};new Function("module","exports","require",x.slice(x.indexOf("=>{")+3,x.lastIndexOf("};")))(module,module.exports,()=>{throw Error("unexpected require")});return module.exports.compile}
export function verifyManifest(files,manifest,hash){
 const required=["assets/photos/qa.jpg","content.js","data/ui-preview.json","index.html"];
 if(JSON.stringify(Object.keys(files).sort())!==JSON.stringify(required)||JSON.stringify(Object.keys(manifest).sort())!==JSON.stringify(required))throw Error("static allowlist mismatch");
 for(const k of required){const v=manifest[k];if(!v||Object.keys(v).sort().join(",")!=="bytes,sha256"||v.bytes!==files[k].length||v.sha256!==hash(files[k]))throw Error("static integrity "+k)}
 const cat=JSON.parse(decodeURIComponent(Array.from(files["data/ui-preview.json"],b=>"%"+b.toString(16).padStart(2,"0")).join("")));
 if(cat.version!==1||cat.status!=="approved-only"||Object.keys(cat.entries).length!==0)throw Error("unapproved static catalog");
 return true;
}
export function buildQA(worker,candidate,approvals,owner,extract,patchAssets,patchResidual,htmlAsset,jsAsset,hash){
 if(approvals.version!==1||!Array.isArray(approvals.items)||approvals.items.length!==0)throw Error("F16 requires empty pinned approval snapshot");
 if(candidate.status!=="preview-candidate"||Object.keys(candidate.entries).length!==76||Object.values(candidate.entries).reduce((n,e)=>n+Object.keys(e.translations).length,0)!==456)throw Error("candidate drift");
 if(owner.groups.length!==9||owner.groups.some(g=>g.answer!==null||g.state!=="確認待ち"))throw Error("owner answer drift; reconcile separately");
 const line=worker.split("\n").find(s=>s.startsWith("const QA_MODULE_FILES=")),assets=JSON.parse(line.slice(line.indexOf("({")+1,-2));
 const pinnedLine=worker.split("\n").find(s=>s.startsWith("const PINNED=")),pinned=JSON.parse(pinnedLine.slice("const PINNED=".length).replace(/;$/,"")),config=JSON.parse(pinned.text);
 if(hash(bytes(pinned.text))!==pinned.sha)throw Error("pinned config hash mismatch");
 const manifest=config.manifest,originalFiles={};
 for(const [path,meta] of Object.entries(manifest)){if(!Object.hasOwn(assets,"/__r107_static/"+meta.sha256+"/"+path))throw Error("asset key missing "+path);originalFiles[path]=b64(assets["/__r107_static/"+meta.sha256+"/"+path])}
 verifyManifest(originalFiles,manifest,hash);
 if(Object.keys(assets).length!==Object.keys(manifest).length||config.approvedUI!==0)throw Error("original asset inventory drift");
 const compiled=compiler(worker)(candidate,approvals);if(compiled.issues.length||compiled.counts["確認待ち"]!==456||Object.keys(compiled.catalog.entries).length!==0)throw Error("approval compile not empty");
 const a=extract(worker,htmlAsset,jsAsset);if(hash(bytes(a.html))!==manifest["index.html"].sha256||hash(bytes(a.js))!==manifest["content.js"].sha256)throw Error("decoded asset drift");
 const base=patchAssets(a.html,a.js,compiled.catalog),out=patchResidual(base.html,base.js);
 if(!out.html.includes("noindex,nofollow,noarchive")||!out.html.includes("非公開開発")||typeof new Function(out.js)!=="function")throw Error("private marker or syntax invalid");
 const files={"index.html":bytes(out.html),"content.js":bytes(out.js),"data/ui-preview.json":bytes(JSON.stringify(compiled.catalog)+"\n"),"assets/photos/qa.jpg":originalFiles["assets/photos/qa.jpg"]};
 const qaManifest=Object.fromEntries(Object.keys(files).sort().map(k=>[k,{sha256:hash(files[k]),bytes:files[k].length}]));
 verifyManifest(files,qaManifest,hash);
 return {files,manifest:qaManifest,originalManifest:manifest,approvalCounts:compiled.counts,privateMarkers:true};
}
if(process.argv[1]?.endsWith('f16-offline-static-qa.mjs')){const [root,workerPath,outDir]=process.argv.slice(2);if(!root||!workerPath||!outDir)throw Error('Usage: node f16-offline-static-qa.mjs PINNED_REPO_ROOT PINNED_WORKER NEW_OUTPUT_DIR');const hash=b=>createHash('sha256').update(Buffer.from(b)).digest('hex');const contents={};for(const [p,expected] of Object.entries(receipt.sourceTextSHA256)){const s=readFileSync(p.startsWith('tools/')?workerPath:resolve(root,p),'utf8');if(hash(bytes(s))!==expected)throw Error('source drift '+p);contents[p]=s;}const owner=JSON.parse(contents['qa/r109/f15-owner-review.md'].split('<!-- machine-readable handoff\n')[1].split('\n-->\n')[0]);const r=buildQA(contents['tools/r99/worker-r109-f01-qa.mjs'],JSON.parse(contents['qa/r109/f14-semantic-consistency-review.json']).candidate,JSON.parse(contents['data/ui-approvals.json']),owner,extract,patchAssets,patchResidual,f09.source.htmlAsset,f09.source.jsAsset,hash);if(JSON.stringify(r.manifest)!==JSON.stringify(receipt.qaManifest))throw Error('derived manifest drift');mkdirSync(outDir,{recursive:false});const served=resolve(outDir,'static');mkdirSync(served);for(const [p,b] of Object.entries(r.files)){const dest=resolve(served,p);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,Buffer.from(b),{flag:'wx'});}writeFileSync(resolve(outDir,'qa-manifest.json'),JSON.stringify(r.manifest,null,2)+'\n',{flag:'wx'});const reread=Object.fromEntries(Object.keys(r.files).map(p=>[p,Array.from(readFileSync(resolve(served,p)))]));verifyManifest(reread,r.manifest,hash);console.log(JSON.stringify({files:Object.keys(r.files),approvalCounts:r.approvalCounts,release:'HOLD',manifest:r.manifest},null,2));}
