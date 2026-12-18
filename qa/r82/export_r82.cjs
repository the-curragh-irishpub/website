'use strict';
// Export the existing CMS builder's allowlisted private preview projection, not a new CMS schema.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const CATS=['beer','whiskey','cocktails','soft','food'];
const LANG=['en','zh-Hans','ko','pt','fr','de'];
const UI_KEYS=['ui-00','ui-02','ui-03','ui-04','ui-05','ui-06','ui-07','ui-10','ui-11','ui-12','ui-18','ui-30','ui-36','ui-45','ui-46','ui-52','ui-56','ui-60','ui-62','ui-64','ui-68','ui-70','ui-71','ui-72','ui-73'];
function project(strict,candidate,about,revision){
 if(strict.issues.length||candidate.issues.length)throw Error('Resolve existing builder issues first');
 const d=strict.generated;
 if(Object.keys(d['data/photos.json']).length)throw Error('Approved photo assets require raster validation; R82 export stops');
 if(Object.keys(d['data/ui-preview.json'].entries).length)throw Error('Approved UI requires fresh R82 catalog integration; R82 export stops');
 const menus=Object.fromEntries(CATS.map(k=>[k,d['data/menu-'+k+'.json'].items.map(x=>[x.name.ja,x.price])]));
 const uiCandidates={};for(const k of UI_KEYS){const v=candidate.generated['data/ui-preview.json'].entries[k];if(v?.kind!=='text'||LANG.some(l=>typeof v.translations[l]!=='string'))throw Error('Missing UI '+k);uiCandidates[v.source]=LANG.map(l=>v.translations[l]);}
 if(typeof about.approved!=='string'||LANG.some(l=>typeof about.translations[l]!=='string'))throw Error('Invalid approved Japanese copy module');
 return {sourceRevision:revision,sourceType:'existing builder plan, approved-only dynamic catalog; candidate UI subset',store:d['content.json'],settings:d['data/store-fields.json'],visit:d['data/visit.json'],news:d['data/news.json'],events:d['data/events.json'],links:d['data/links.json'],specialHours:d['data/special-hours.json'],photos:d['data/photos.json'],approvedTranslations:d['data/i18n-public.json'].entries,approvedUI:d['data/ui-preview.json'].entries,menus,uiCandidates,aboutCandidates:about.translations,aboutSource:about.approved};
}
function run(root,out){
 root=fs.realpathSync(root);out=path.resolve(out);const rel=path.relative(root,out);if(!(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel)))throw Error('Output must be outside CMS checkout');
 const revision=cp.execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
 if(cp.execFileSync('git',['-C',root,'status','--porcelain'],{encoding:'utf8'}).trim())throw Error('CMS checkout must be clean');
 const read=p=>{const f=path.join(root,p);if(fs.realpathSync(f)!==f||!fs.lstatSync(f).isFile())throw Error('Unsafe input '+p);return JSON.parse(fs.readFileSync(f,'utf8'));};
 const builder=require(path.join(root,'tools/build-approved-preview.cjs')),about=require(path.join(root,'tools/apply-about-copy.cjs'));
 const result=project(builder.plan(read,true),builder.plan(read,false),about,revision);fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});return result;
}
module.exports={project,run};if(require.main===module){if(process.argv.length!==4)throw Error('Usage: node export_r82.cjs CMS_CHECKOUT NEW_SNAPSHOT_JSON');run(process.argv[2],process.argv[3]);}
