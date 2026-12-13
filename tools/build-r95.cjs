'use strict';
// Reproducible single-module bundle from the verified R94 tree; no package install.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const [root,output]=process.argv.slice(2);if(!root||!output)throw Error('Usage: node tools/build-r95.cjs REPO_ROOT NEW_WORKER_FILE');
const src=p=>path.join(root,'tools',p);
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=(p,h)=>{const b=fs.readFileSync(p);if(h&&sha(b)!==h)throw Error('Source hash mismatch '+p);return b.toString('utf8');};
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Anchor mismatch '+a);return s.replace(a,()=>b);};
function strip(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<i)throw Error('Section mismatch');return s.slice(0,i)+s.slice(j);}
let planner=read(src('plan-r85.cjs'),'0c9459abcef4839c3fac175aeb27b969f2505a80ed4056894eb199dd1be7e13f');
planner=strip(planner,"const fs=require(","const P=");planner=planner.slice(0,planner.indexOf('function read(root)'));
let store=read(src('store-r92.cjs'),'0e9894aefe7048c24ad51038129fd5e496fcb439e4239303271342e8d1462b1c');store=strip(store,"const crypto=require(","const sha=");store=once(store,'module.exports={store};','return store;');
let api=read(src('api-r93.cjs'),'6d2f0443d8a9cb7ee38b8d86f5738740964baf81c2e7bc91c8a5787cdbd19d90');api=strip(api,"const c=require(","const fail=");api=strip(api,'const decode=','function api(');api=once(api,'{origin,owner,ai,csrfSecret,now=Date.now,ttl=300000}', '{origin,authenticate,csrfSecret,now=Date.now,ttl=300000}');api=once(api,'||owner.issuer===ai.issuer||owner.audience===ai.audience||owner.publicKey===ai.publicKey','||typeof authenticate!==\'function\'');api=once(api,'const verifyOwner=verifier(owner),verifyAI=verifier(ai),s=store','const s=store');api=strip(api,' const auth=req=>',' const body=');api=once(api,'const p=auth(req),m=req.method','const p=await authenticate(req),m=req.method');api=once(api,'module.exports={api};','return api;');
const assets=Object.fromEntries([['/','admin.html','text/html; charset=utf-8','23f48aaf8ca235a9b1d1667f71d3eb8ba0afea35cf99ab6f0a4784e332a9826b'],['/admin.css','admin.css','text/css; charset=utf-8','c57e3c72bf272bb5832a2a8b7852f79aaf1ee55a5f17f575800d219afe2c78cd'],['/admin.js','admin.js','application/javascript; charset=utf-8','6439c71080b771d5b92930a152219b22ce7a1d9b86fe95ebf1f037b2362fbb05']].map(([route,p,type,h])=>[route,[type,read(src(p),h)]]));
const out="import crypto from 'node:crypto';\nimport {Buffer} from 'node:buffer';\nconst {P,snapshot,plan}=(()=>{\n"+planner+'\nreturn {P,snapshot,plan};\n})();\nconst store=(()=>{\n'+store+'\n})();\nconst api=(()=>{\nconst c=crypto;\n'+api+'\n})();\nconst ASSETS='+JSON.stringify(assets)+';\n'+read(src('gateway-r95.mjs'));
fs.writeFileSync(output,out,{flag:'wx'});console.log(sha(out));
