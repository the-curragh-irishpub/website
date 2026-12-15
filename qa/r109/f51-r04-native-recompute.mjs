// F51 R04 candidate; synthetic only. Run in an authorized checkout, no network.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
const [root,f40Path,out]=process.argv.slice(2);
if(!root||!f40Path||!out||fs.existsSync(out))throw Error('usage: node --experimental-sqlite f51-r04-native-recompute.mjs CHECKOUT F40.mjs NEW_DIR');
const J=JSON.stringify,sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=(p,hash)=>{const b=fs.readFileSync(p);if(sha(b)!==hash)throw Error('source pin '+p);return b;};
const q=p=>path.join(root,'qa/r109',p);
const enc=read(q('f51-r03-source-module-transfer.deflate.b64'),'0b67503562a35951f2da89e63808bc272084dedf9063c9a1c9b4f7e31326d1ea');
const expanded=inflateRawSync(Buffer.from(enc.toString('ascii'),'base64'));
if(expanded.length!==69917||sha(expanded)!=='e898170e8aeb0e064137546939fd7d0722d3c2189f36137e12ce0cac676d54a2')throw Error('envelope pin');
const env=JSON.parse(expanded),f50=read(q('f50-permit-adapter-boundary-revision-r02.mjs'),'1bd07a1cd56cf6e238d6ebf95687842256d501f2906c9b37b2377d37e00d0610').toString('utf8'),f38=read(q('f38-trusted-authority-freshness.mjs'),'8bba18d2b7cb2e6e3358170644ce3bfe45b03a63c2daddc79f1d63d114dbad86').toString('utf8'),worker=read(path.join(root,'tools/r99/worker-r109-f01-qa.mjs'),'3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362').toString('utf8');
if(env.f50!==f50||env.f38!==f38||env.modules.length!==6)throw Error('source envelope mismatch');
for(const [n,s] of env.modules){const i=worker.indexOf('modules["'+n+'"]='),e=worker.indexOf('\nmodules["',i+1);if(i<0||e<0||worker.slice(i,e)!==s)throw Error('module mismatch '+n);}
read(f40Path,'43ac259180e836ee815b71a911ef433bacb1259cf39e1f04f7fda7ee8c2ffeaf');
const bridgePath=q('f51-r02-projection-bridge.json'),bridge=JSON.parse(read(bridgePath,'2948df0cbd96a42ad89f5c9c05cb7b48fea9500d02378759ed1d3d18dffcac18'));
const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('patch anchor '+a);return s.replace(a,b);};
let core=f50.slice(f50.indexOf('function run('),f50.lastIndexOf('const report=run('));
let project;
const marker='return {version:"F50",pins,templatePins,original:regression,extra,pass:';
core=replace(core,marker,'capture(project); '+marker);
const report=new Function('capture',core+';return run')(p=>{project=p})(worker,Buffer,crypto,f38);
if(report.pass!==22||report.total!==22||report.additionalPass!==10||report.additionalTotal!==10||typeof project!=='function')throw Error('F50 native regression');
function recompute(i,b){try{
 const o=project({revision:i.revision,raw:Object.fromEntries(Object.entries(i.raw).map(([p,s])=>[p,Buffer.from(s,'utf8')])),expectedHashes:i.expectedHashes,permitContext:i.permitContext});
 const actual=Object.fromEntries(Object.entries(o.files).map(([p,v])=>[p,v.toString('utf8')]));
 return J(actual)===J(b.files)&&J(o.receipt.outputHashes)===J(b.manifest.files)&&o.receipt.permit.permitSha===sha(J(i.permitContext.permits))&&o.receipt.permit.expiresAt===bridge.projectionReceipt.permit.expiresAt;
}catch{return false}}
if(!recompute(bridge.fixture,bridge.bundle))throw Error('baseline recompute differs');
let composition=read(q('f51-r02-native-composition.mjs'),'bc233b2b74a3e186d379633939d275b81a5016dca551632622f8c808b6d4c42e').toString('utf8');
composition=replace(composition,'const [f40Path,bridgePath,out]=process.argv.slice(2);','const {f40Path,bridgePath,out}=globalThis.__f51r04;');
composition=replace(composition,'&&sha(b.manifest)===b.releaseId;}','&&sha(b.manifest)===b.releaseId&&globalThis.__f51r04.recompute(i,b);}');
composition=replace(composition,"version:'R109-F51-R02'","version:'R109-F51-R04-CANDIDATE'");
composition=replace(composition,"scope:'Native Node exact F40 authority core with exact F50 captured input/output bytes; F50 projection executed separately in V8. No native F50 recomputation or HTTP/D1. Synthetic authority, clock and keys. Residual tests reproduce limitations, not defences.'","scope:'Native F50 projection recompute inside F40 check callback before second authenticated read. Fixture time bound by signed expiry; no live HTTP/D1. Synthetic authority; residual tests reproduce limitations.'");
globalThis.__f51r04={f40Path,bridgePath,out,recompute};
try{await import('data:text/javascript;base64,'+Buffer.from(composition).toString('base64'));}finally{delete globalThis.__f51r04;}
const compositionReport=JSON.parse(fs.readFileSync(path.join(out,'report.json'),'utf8'));
fs.writeFileSync(path.join(out,'f50-native-regression.json'),J(report,null,2)+'\n',{flag:'wx'});
if(compositionReport.passed!==10||compositionReport.total!==10||compositionReport.checksPassed!==35||compositionReport.checks!==35)throw Error('composition regression');
