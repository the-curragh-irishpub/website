'use strict';
// R71 private-only staging bridge. Inputs are separate extracted copies, not a live CMS.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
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
 // CMS photo upload is intentionally not enabled in this bridge; fixed supplied images only.
 if(result.files.some(p=>p.startsWith('assets/')))throw Error('CMS photo asset requires explicit reviewed integration');
 builder.exactPaths(Object.keys(result.generated),DATA);
 const payload=new Map(STATIC.map(p=>[p,read(design,'site/'+p)]));
 for(const [p,v] of Object.entries(result.generated))payload.set(p,Buffer.from(JSON.stringify(v,null,2)+'\n'));
 builder.assertPreviewHTML(payload.get('index.html').toString());
 const unchanged=()=>{for(const [p,b] of cache)if(fs.realpathSync(p)!==p||!fs.lstatSync(p).isFile()||!fs.readFileSync(p).equals(b))throw Error('source changed '+p);};unchanged();
 return {cms,design,builder,payload,unchanged,result};
}
function stage(cms,design,target,strict=false,audit=false){const p=prepare(cms,design,strict);target=path.join(fs.realpathSync(path.dirname(path.resolve(target))),path.basename(target));for(const root of [p.cms,p.design]){const rel=path.relative(root,target);if(rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)))throw Error('target must be outside inputs');}if(!audit){if(fs.existsSync(target))throw Error('target exists');fs.mkdirSync(target);for(const [name,b] of p.payload){const f=path.join(target,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});}}const v=p.builder.verifyTree(target,p.payload);p.unchanged();return {...v,mode:strict?'approved-only':'preview-candidate',privateOnly:true,uiApproved:p.result.uiApproved,storeApproved:p.result.approved,mediaRightsApproved:false};}
module.exports={prepare,stage};if(require.main===module){const [cms,design,target,...flags]=process.argv.slice(2);if(!cms||!design||!target||flags.some(x=>!['--strict','--audit'].includes(x)))throw Error('Usage: node stage_r71.cjs CMS_ROOT R70_ROOT NEW_TARGET [--strict] [--audit]');console.log(JSON.stringify(stage(cms,design,target,flags.includes('--strict'),flags.includes('--audit')),null,2));}
