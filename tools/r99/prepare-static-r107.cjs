'use strict';
// Isolated build preparation. No deployment, no credentials. Static outputs are immutable per Worker version.
const fs=require('node:fs'),path=require('node:path');
const {project}=require('./project-r102.cjs'),{build,sha,PUBLIC}=require('./release-r103.cjs');
const exact=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const media=/^assets\/video\/[A-Za-z0-9_-][A-Za-z0-9_.-]*\.mp4$/;
function prepare({fixture,documents,videoFiles={},videoApprovals={}}){
 if(!exact(fixture,['fixed','staticFiles','assets'])||!exact(videoFiles,Object.keys(videoApprovals)))throw Error('Exact inputs required');
 const unpack=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>{const b=Buffer.from(v,'base64');if(b.toString('base64')!==v)throw Error('Noncanonical base64');return [k,b];}));
 const fixed=unpack(fixture.fixed),staticFiles=unpack(fixture.staticFiles),assets=unpack(fixture.assets),raw={...fixed,...Object.fromEntries(Object.entries(documents).map(([k,v])=>[k,Buffer.from(v)]))};
 const hashes=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,sha(v)]));
 const revision=sha('r107-build-validation-only');
 const p=project({revision,raw,expectedHashes:hashes(raw)});
 const result=build({projection:p,staticFiles,staticHashes:hashes(staticFiles),assets,assetHashes:hashes(assets),expectedRevision:revision});
 const files=Object.fromEntries(Object.entries(result.files).filter(([k])=>!PUBLIC.includes(k)));
 const html=files['index.html'].toString('utf8');
 const refs=[...new Set([...html.matchAll(/\bsrc="\.\/(assets\/video\/[^"<>]+)"/g)].map(m=>m[1]))];
 if(!exact(videoFiles,refs))throw Error('Video inventory must match explicit relative HTML sources');
 for(const [k,b] of Object.entries(videoFiles)){
  const a=videoApprovals[k];if(!media.test(k)||k.includes('..')||!Buffer.isBuffer(b)||b.length<12||b.length>25*1024*1024||b.subarray(4,8).toString()!=='ftyp'||!exact(a,['approved','sha256','bytes'])||a.approved!==true||!hex(a.sha256)||a.bytes!==b.length||sha(b)!==a.sha256)throw Error('Video not explicitly approved or invalid: '+k);
  files[k]=b;
 }
 const manifest=Object.fromEntries(Object.keys(files).sort().map(k=>[k,{sha256:sha(files[k]),bytes:files[k].length}]));
 return {files,pinned:{fixed:fixture.fixed,manifest,approvedUI:result.approvedUI}};
}
function write({files,pinned},target){
 fs.mkdirSync(target);const dir=path.join(target,'assets');fs.mkdirSync(dir);
 for(const [k,b] of Object.entries(files)){const h=pinned.manifest[k].sha256,p=path.join(dir,'__r107_static',h,k);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b,{flag:'wx'});}
 fs.writeFileSync(path.join(target,'pinned.json'),JSON.stringify(pinned),{flag:'wx'});
}
module.exports={prepare,write};
