'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const planner=require('./plan-r85.cjs');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const safeJSON=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
function once(s,old,next){if(s.split(old).length!==2)throw Error('Template anchor mismatch');return s.replace(old,()=>next);}
function build(root,template,target){
 root=fs.realpathSync(root);target=path.resolve(target);target=path.join(fs.realpathSync(path.dirname(target)),path.basename(target));
 const rel=path.relative(root,target);if(!(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))||fs.existsSync(target))throw Error('New output outside source required');
 const t=fs.readFileSync(template);if(digest(t)!=='08c64fad76111178ebbbc3932a127cb11509115ce78f0b14a35b3193917870c6')throw Error('R88 template mismatch');
 const raw=planner.read(root),snap=planner.snapshot(raw),ordinary=JSON.parse(raw[planner.P[0]]).items.length-snap.rows.filter(r=>r.type==='guest').length;
 let s=t.toString('utf8'),match=s.match(/<script>const S=([\s\S]*?);const \$/);if(!match)throw Error('Missing snapshot anchor');
 s=once(s,match[0],'<script>const S='+safeJSON(snap)+';const ORDINARY='+ordinary+';const $');
 s=once(s,"next.filter(r=>r.type==='guest').length+9>80","next.filter(r=>r.type==='guest').length+ORDINARY>80");
 s=once(s,"let blob=new Blob([JSON.stringify({kind:'CURRAGH-R85-review',sourceHashes:S.sourceHashes,operations:ops},null,2)]", "try{aiPrepare(JSON.stringify({kind:'CURRAGH-R85-review',sourceHashes:S.sourceHashes,operations:ops}));}catch(e){$('#message').textContent='書き出し不可：'+e.message;return;}let blob=new Blob([JSON.stringify({kind:'CURRAGH-R85-review',sourceHashes:S.sourceHashes,operations:ops},null,2)]");
 s=s.replaceAll('店主用更新案 R88','店主用更新案 R89');
 s=once(s,'<form id="editor">','<p class="notice">原本版：'+snap.sourceHashes[planner.P[0]].slice(0,12)+' / '+snap.sourceHashes[planner.P[1]].slice(0,12)+'（通常ビール '+ordinary+' 件）</p><form id="editor">');
 const script=s.match(/<script>([\s\S]*?)<\/script>/);if(!script||s.match(/<script>/g).length!==1)throw Error('Script mismatch');
 const hash=crypto.createHash('sha256').update(script[1]).digest('base64');s=s.replace(/script-src 'sha256-[^']+'/,"script-src 'sha256-"+hash+"'");
 const after=planner.read(root);if(planner.P.some(k=>!raw[k].equals(after[k])))throw Error('Source changed during build');
 fs.writeFileSync(target,s,{flag:'wx'});return {sourceHashes:snap.sourceHashes,ordinaryBeerCount:ordinary,editableRows:snap.rows.length,htmlSHA256:digest(Buffer.from(s)),applied:false};
}
module.exports={build};
if(require.main===module){const [root,template,target]=process.argv.slice(2);if(!root||!template||!target)throw Error('Usage: build-r89.cjs SOURCE_ROOT R88_HTML NEW_HTML');console.log(JSON.stringify(build(root,template,target),null,2));}
