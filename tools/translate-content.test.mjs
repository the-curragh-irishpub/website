import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,readFileSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {collectSources,planTranslations,translateMissing,cloudflareProvider,encodeCatalog,runProbe} from './translate-content.mjs';
const langs=['en','zh-Hans','ko','pt','fr','de'];
const empty=()=>({version:1,entries:{}});
const mock=async(s,l)=>l+':'+s;
const fixture=()=>({'content.json':{schema:1,hours:{ja:'臨時営業'}},'data/news.json':{},'data/photos.json':{},'data/menu-beer.json':{},'data/menu-whiskey.json':{},'data/menu-cocktails.json':{},'data/menu-soft.json':{},'data/menu-food.json':{},'data/visit.json':{},'data/events.json':{},'data/links.json':{}});
const runner=fileURLToPath(new URL('./translate-content.mjs',import.meta.url));
function withCLI(fn){
 const root=mkdtempSync(join(tmpdir(),'curragh-r39-'));
 try{
  mkdirSync(join(root,'tools'));mkdirSync(join(root,'data'));
  copyFileSync(runner,join(root,'tools/translate-content.mjs'));
  for(const [path,v] of Object.entries(fixture()))writeFileSync(join(root,path),JSON.stringify(v));
  const catalog=join(root,'data/i18n.json');writeFileSync(catalog,encodeCatalog(empty()));
  const preload=join(root,'mock.mjs');writeFileSync(preload,`import {appendFileSync,writeFileSync} from 'node:fs';
globalThis.fetch=async(u,o)=>{appendFileSync('requests.log','1\\n');const p=JSON.parse(o.body);if(process.env.TEST_MODE==='source')writeFileSync('data/news.json','{"notice":{"ja":"changed"}}');if(process.env.TEST_MODE==='catalog')writeFileSync('data/i18n.json','{"version":1,"entries":{},"changed":true}');if(process.env.TEST_MODE==='429')return {ok:false,status:429};if(process.env.TEST_MODE==='oversize')return {ok:true,json:async()=>({success:true,result:{translated_text:'x'.repeat(5000)}})};return {ok:true,json:async()=>({success:true,result:{translated_text:p.target_lang+':'+p.text}})};};`);
  const run=(arg,approved=false,mode='')=>spawnSync(process.execPath,['--import',preload,'tools/translate-content.mjs',arg],{cwd:root,encoding:'utf8',timeout:10000,env:{...process.env,CURRAGH_TRANSLATION_APPROVED:approved?'free-plan-confirmed':'',CF_ACCOUNT_ID:'a'.repeat(32),CF_AI_TOKEN:'mock-only',TEST_MODE:mode}});
  const requests=()=>{try{return readFileSync(join(root,'requests.log'),'utf8').trim().split('\n').length}catch{return 0}};
  fn({run,requests,catalog,root});
 }finally{rmSync(root,{recursive:true,force:true})}
}
test('source collector excludes hidden item, URL, phone and unapproved photo',()=>{const d=fixture();d['content.json'].phone='secret';d['data/events.json'].items=[{title:'可視',url:'https://example.com'},{title:'非表示',hidden:true}];d['data/photos.json'].interior={approved:false,path:'x',alt:{ja:'非許可'}};assert.deepEqual(collectSources(d),['可視','臨時営業'].sort());});
test('six languages, known translation reused, original untouched',async()=>{const c=empty();c.entries['臨時営業']={en:'Open'};const v=await translateMissing(['臨時営業'],c,mock);assert.equal(v.done,5);assert.equal(v.catalog.entries['臨時営業'].en,'Open');assert.equal(Object.keys(c.entries['臨時営業']).length,1);assert.equal(planTranslations(['臨時営業'],v.catalog).length,0);});
test('probe uses one fixed synthetic sentence for all six languages',async()=>{const calls=[];const v=await runProbe(async(s,l)=>{calls.push([s,l]);return mock(s,l)});assert.equal(v.requests,6);assert.deepEqual(calls.map(c=>c[1]),langs);assert.equal(new Set(calls.map(c=>c[0])).size,1);assert.equal(Object.keys(v.translations).length,6);});
test('probe rejects invalid translation',async()=>{await assert.rejects(runProbe(async()=>''),/Invalid translation result/)});
test('provider schema and Chinese language mapping',async()=>{const p=cloudflareProvider('a'.repeat(32),'mock-only',async(u,o)=>{assert.match(u,/\/ai\/run\/@cf\/meta\/m2m100-1\.2b$/);assert.equal(o.redirect,'error');assert.equal(JSON.parse(o.body).source_lang,'ja');assert.equal(JSON.parse(o.body).target_lang,'zh');return {ok:true,json:async()=>({success:true,result:{translated_text:'测试'}})}},()=>undefined);assert.equal(await p('試験','zh-Hans'),'测试');});
test('catalog size limit rejects oversized result',()=>{assert.throws(()=>encodeCatalog({version:1,entries:{x:'a'.repeat(150000)}}),/Catalog exceeds/)});
test('native CLI plan never calls provider or writes',()=>withCLI(({run,requests,catalog})=>{const before=readFileSync(catalog,'utf8'),r=run('--plan');assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).pending,6);assert.equal(requests(),0);assert.equal(readFileSync(catalog,'utf8'),before);}));
test('native CLI probe and apply blocked without approval',()=>withCLI(({run,requests,catalog})=>{const before=readFileSync(catalog,'utf8');for(const a of ['--probe','--apply']){const r=run(a);assert.notEqual(r.status,0);assert.match(r.stderr,/HOLD/);}assert.equal(requests(),0);assert.equal(readFileSync(catalog,'utf8'),before);}));
test('native CLI mocked probe never changes data',()=>withCLI(({run,requests,catalog,root})=>{const before=readFileSync(catalog,'utf8'),r=run('--probe',true);assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).requests,6);assert.equal(requests(),6);assert.equal(readFileSync(catalog,'utf8'),before);assert.equal(readFileSync(join(root,'data/news.json'),'utf8'),'{}');}));
test('native CLI mocked apply saves once and repeats without requests',()=>withCLI(({run,requests,catalog,root})=>{let r=run('--apply',true);assert.equal(r.status,0,r.stderr);assert.equal(requests(),6);assert.equal(Object.keys(JSON.parse(readFileSync(catalog)).entries['臨時営業']).length,6);r=run('--apply',true);assert.equal(r.status,0,r.stderr);assert.equal(requests(),6);assert.equal(readdirSync(join(root,'data')).some(x=>x.includes('.tmp-')),false);}));
test('quota failure keeps original catalog',()=>withCLI(({run,requests,catalog})=>{const before=readFileSync(catalog,'utf8'),r=run('--apply',true,'429');assert.notEqual(r.status,0);assert.match(r.stderr,/HTTP 429/);assert.equal(requests(),1);assert.equal(readFileSync(catalog,'utf8'),before);}));
test('concurrent source edit aborts without writing catalog',()=>withCLI(({run,catalog})=>{const before=readFileSync(catalog,'utf8'),r=run('--apply',true,'source');assert.notEqual(r.status,0);assert.match(r.stderr,/Concurrent source edit/);assert.equal(readFileSync(catalog,'utf8'),before);}));
test('concurrent catalog edit is preserved',()=>withCLI(({run,catalog})=>{const r=run('--apply',true,'catalog');assert.notEqual(r.status,0);assert.match(r.stderr,/Concurrent translation edit/);assert.equal(JSON.parse(readFileSync(catalog)).changed,true);}));
test('large candidate is rejected before replacing catalog',()=>withCLI(({run,catalog})=>{const c=empty();c.entries['old']={en:'x'.repeat(125000)};writeFileSync(catalog,encodeCatalog(c));const before=readFileSync(catalog,'utf8'),r=run('--apply',true,'oversize');assert.notEqual(r.status,0);assert.match(r.stderr,/Catalog exceeds/);assert.equal(readFileSync(catalog,'utf8'),before);}));
