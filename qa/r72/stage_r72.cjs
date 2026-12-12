'use strict';
// R72 private-only staging bridge. Inputs are separate extracted copies, not a live CMS.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cp=require('node:child_process');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const STATIC=['.nojekyll','index.html','content.js','r65-preview.js','r69-ui.js','r70-ui.js','media/counter.webp','media/entrance.webp','media/seating.webp','media/lights.webp','media/logo.png','media/hero-poster.jpg','media/hero.mp4','media/hero-mobile.mp4','media/hero.webm'];
const DATA=['content.json','data/news.json','data/photos.json','data/menu-beer.json','data/menu-whiskey.json','data/menu-cocktails.json','data/menu-soft.json','data/menu-food.json','data/visit.json','data/events.json','data/links.json','data/store-fields.json','data/special-hours.json','data/i18n-public.json','data/ui-preview.json'];
function prepare(cms,design,strict=false){
 cms=fs.realpathSync(cms);design=fs.realpathSync(design);const cache=new Map();
 function read(root,p){const f=path.join(root,p);if(cache.has(f))return cache.get(f);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile())throw Error('unsafe input '+p);const b=fs.readFileSync(f);if(b.length>25000000)throw Error('oversized '+p);cache.set(f,b);return b;}
 const manifest=JSON.parse(read(design,'manifest-r70.json'));if(manifest.version!=='R70')throw Error('wrong design version');
 const builder=require(path.join(cms,'tools/build-approved-preview.cjs'));
 builder.exactPaths(Object.keys(manifest.siteFiles),STATIC.concat(DATA));
 for(const [p,digest] of Object.entries(manifest.siteFiles))if(sha(read(design,'site/'+p))!==digest)throw Error('design digest mismatch '+p);
 const result=builder.plan(p=>JSON.parse(read(p==='data/ui-preview.json'?design:cms,p==='data/ui-preview.json'?'site/'+p:p)),strict);
 if(result.issues.length)throw Error('review issues '+JSON.stringify(result.issues));

 builder.exactPaths(Object.keys(result.generated),DATA);
 const payload=new Map(STATIC.map(p=>[p,read(design,'site/'+p)]));
 // Only reviewed photo slots, using the existing schema. Never copy uploaded bytes as-is.
 const photoSources=[];
 for(const [slot,record] of Object.entries(result.generated['data/photos.json'])){
  const name=record.path.slice(1),raw=read(cms,name);
  if(raw.length>10000000)throw Error('Photo exceeds 10 MB');
  const converted=cp.execFileSync('python3',[path.join(__dirname,'normalize_photo.py')],{input:raw,maxBuffer:4000000,timeout:20000});
  if(converted.length<12||converted.toString('ascii',0,4)!=='RIFF'||converted.toString('ascii',8,12)!=='WEBP')throw Error('Invalid normalized photo');
  const dest='assets/photos/'+slot+'-'+sha(converted)+'.webp';
  if(payload.has(dest))throw Error('Duplicate photo path');payload.set(dest,converted);
  photoSources.push({slot,source:name,inputSHA256:sha(raw),output:dest,outputSHA256:sha(converted)});record.path='/'+dest;
 }
 const html=payload.get('index.html').toString('utf8');
 const map={counter:'interior',entrance:'entrance'};
 let markup=html;
 for(const [file,slot] of Object.entries(map)){
  const anchor='<figure><img alt="" decoding="async" loading="lazy" src="./media/'+file+'.webp"/>';
  if(markup.split(anchor).length!==2)throw Error('gallery anchor '+file);
  markup=markup.replace(anchor,'<figure data-r72-fallback="'+slot+'"><img alt="" decoding="async" loading="lazy" src="./media/'+file+'.webp"/>');
 }
 const css=`/* R72 gallery: variable-length approved captions in normal flow. */
.r67-grid [hidden]{display:none!important}.r67-grid.r72-updated{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:none;grid-auto-rows:auto;align-items:start}.r67-grid.r72-updated figure{grid-row:auto;grid-column:auto;min-width:0}.r67-grid.r72-updated img{height:auto;aspect-ratio:4/3;object-fit:cover}.r67-grid.r72-updated figcaption{position:static;overflow-wrap:anywhere;background:#10251d}.r72-credit{display:block;font-size:11px;margin-top:4px;opacity:.85}@media(max-width:600px){.r67-grid.r72-updated{grid-template-columns:minmax(0,1fr)}}`;
 markup=markup.replace('</style>',css+'</style>');
 payload.set('index.html',Buffer.from(markup));
 let js=payload.get('content.js').toString('utf8');
 const start=js.indexOf('for(const [k,p] of Object.entries(d.photos)){const el=');
 const end=js.indexOf('\n',start);
 if(start<0||end<0||!js.slice(start,end).endsWith('}}'))throw Error('photo implementation anchor');
 js=js.slice(0,start)+'renderGalleryPhotos(d.photos);}'+js.slice(end);
 const boundary='function clearFailedContent(){';
 if(!js.includes(boundary))throw Error('cleanup anchor');
 js=js.replace(boundary,boundary+'\n resetGalleryPhotos();');
 const fragment=read(__dirname,'gallery.js').toString('utf8');
 js=js.replace(boundary,fragment+'\n'+boundary);
 payload.set('content.js',Buffer.from(js));
 for(const [p,v] of Object.entries(result.generated))payload.set(p,Buffer.from(JSON.stringify(v,null,2)+'\n'));

 builder.assertPreviewHTML(payload.get('index.html').toString());
 const unchanged=()=>{for(const [p,b] of cache)if(fs.realpathSync(p)!==p||!fs.lstatSync(p).isFile()||!fs.readFileSync(p).equals(b))throw Error('source changed '+p);};unchanged();
 return {cms,design,builder,payload,unchanged,result,photoSources};
}
function stage(cms,design,target,strict=false,audit=false){const p=prepare(cms,design,strict);target=path.join(fs.realpathSync(path.dirname(path.resolve(target))),path.basename(target));for(const root of [p.cms,p.design]){const rel=path.relative(root,target);if(rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)))throw Error('target must be outside inputs');}if(!audit){if(fs.existsSync(target))throw Error('target exists');fs.mkdirSync(target);for(const [name,b] of p.payload){const f=path.join(target,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});}}const v=p.builder.verifyTree(target,p.payload);p.unchanged();return {...v,mode:strict?'approved-only':'preview-candidate',privateOnly:true,uiApproved:p.result.uiApproved,storeApproved:p.result.approved,photoSources:p.photoSources,mediaRightsApproved:false};}
module.exports={prepare,stage};if(require.main===module){const [cms,design,target,...flags]=process.argv.slice(2);if(!cms||!design||!target||flags.some(x=>!['--strict','--audit'].includes(x)))throw Error('Usage: node stage_r72.cjs CMS_ROOT R70_ROOT NEW_TARGET [--strict] [--audit]');console.log(JSON.stringify(stage(cms,design,target,flags.includes('--strict'),flags.includes('--audit')),null,2));}
