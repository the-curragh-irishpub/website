import {readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const CATALOG_LIMIT=150000;
const PROBE_TEXT='12月20日は臨時休業です。翌日18時から営業します。';
const TARGETS=['en','zh-Hans','ko','pt','fr','de'];
const DATA_PATHS=['content.json','data/news.json','data/photos.json','data/menu-beer.json','data/menu-whiskey.json','data/menu-cocktails.json','data/menu-soft.json','data/menu-food.json','data/visit.json','data/events.json','data/links.json'];
const own=(o,k)=>o&&typeof o==='object'&&Object.hasOwn(o,k);
const acceptable=(s,max=5000)=>typeof s==='string'&&!!s.trim()&&s.length<=max;
function collectSources(d){
 const out=new Set(),add=(s,max)=>{if(acceptable(s,max))out.add(s.trim());};
 const visible=x=>x&&typeof x==='object'&&(x.hidden===undefined||x.hidden===false);
 const rows=(p,max)=>Array.isArray(d[p]?.items)?d[p].items.slice(0,max):[];
 for(const [k,n] of [['address',240],['hours',160],['holiday',100]])add(d['content.json']?.[k]?.ja,n);
 add(d['data/news.json']?.notice?.ja,1000);
 for(const k of ['station','seating','payment','admission','groups'])add(d['data/visit.json']?.[k]?.ja,240);
 for(const p of DATA_PATHS.filter(x=>x.startsWith('data/menu-')))for(const m of rows(p,80))if(visible(m))add(m.name?.ja,100);
 for(const k of ['interior','drinks','entrance']){const x=d['data/photos.json']?.[k];if(x?.approved===true&&x.path)add(x.alt?.ja,160);}
 for(const x of rows('data/events.json',50))if(visible(x)){add(x.title,120);add(x.schedule,120);add(x.description,1000);}
 for(const x of rows('data/links.json',50))if(visible(x)){add(x.title,100);add(x.description,240);}
 return [...out].sort();
}
function planTranslations(sources,catalog){
 if(catalog?.version!==1||!catalog.entries||typeof catalog.entries!=='object'||Array.isArray(catalog.entries))throw Error('Invalid translation catalog');
 return sources.flatMap(source=>TARGETS.filter(lang=>!own(catalog.entries,source)||!acceptable(catalog.entries[source]?.[lang])).map(lang=>({source,lang})));
}
async function translateMissing(sources,catalog,provider,maxRequests=60,maxChars=12000){
 const plan=planTranslations(sources,catalog);
 const next=JSON.parse(JSON.stringify(catalog));let done=0,chars=0;
 for(const job of plan){if(done>=maxRequests||chars+job.source.length>maxChars)break;
  const text=await provider(job.source,job.lang);if(!acceptable(text))throw Error('Invalid translation result; catalog not written');
  if(!own(next.entries,job.source))Object.defineProperty(next.entries,job.source,{value:{},enumerable:true,writable:true,configurable:true});
  next.entries[job.source][job.lang]=text.trim();done++;chars+=job.source.length;
 }
 return {catalog:next,done,remaining:plan.length-done,chars};
}
function cloudflareProvider(account,token,fetcher,timeout){
 if(!/^[a-f0-9]{32}$/i.test(account)||typeof token!=='string'||!token)throw Error('Scoped provider credentials required');
 const endpoint='https://api.cloudflare.com/client/v4/accounts/'+account+'/ai/run/@cf/meta/m2m100-1.2b';
 return async(source,lang)=>{
  if(!TARGETS.includes(lang))throw Error('Unsupported language');
  const r=await fetcher(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({text:source,source_lang:'ja',target_lang:lang==='zh-Hans'?'zh':lang}),signal:timeout()});
  if(!r.ok)throw Error('Translation service HTTP '+r.status+'; no catalog written');
  const x=await r.json();if(x.success!==true||!acceptable(x.result?.translated_text))throw Error('Unexpected translation response');
  return x.result.translated_text;
 };
}

export {collectSources,planTranslations,translateMissing,cloudflareProvider};
function encodeCatalog(catalog){
 const raw=JSON.stringify(catalog,null,2)+'\n';
 if(raw.length>CATALOG_LIMIT)throw Error('Catalog exceeds website limit; maintenance required');
 return raw;
}
async function runProbe(provider){
 const result=await translateMissing([PROBE_TEXT],{version:1,entries:{}},provider,6,12000);
 if(result.done!==6||result.remaining!==0)throw Error('Incomplete qualification probe');
 return {source:PROBE_TEXT,translations:result.catalog.entries[PROBE_TEXT],requests:result.done};
}
export {encodeCatalog,runProbe};
async function main(){
 const root=fileURLToPath(new URL('../',import.meta.url));
 const argv=process.argv.slice(2);if(argv.length>1||argv.some(a=>!['--plan','--probe','--apply'].includes(a)))throw Error('Use --plan, --probe or --apply');
 const approvedProvider=()=>{
  if(process.env.CURRAGH_TRANSLATION_APPROVED!=='free-plan-confirmed')throw Error('HOLD: separate approval and Free plan verification required');
  return cloudflareProvider(process.env.CF_ACCOUNT_ID||'',process.env.CF_AI_TOKEN||'',fetch,()=>AbortSignal.timeout(30000));
 };
 if(argv[0]==='--probe'){console.log(JSON.stringify(await runProbe(approvedProvider())));return;}
 const read=async p=>readFile(resolve(root,p),'utf8');
 const snapshot=Object.fromEntries(await Promise.all(DATA_PATHS.map(async p=>[p,await read(p)])));
 const data=Object.fromEntries(Object.entries(snapshot).map(([p,raw])=>[p,JSON.parse(raw)]));
 const path=resolve(root,'data/i18n.json'),raw=await readFile(path,'utf8'),catalog=JSON.parse(raw);
 encodeCatalog(catalog);
 const sources=collectSources(data),plan=planTranslations(sources,catalog);
 console.log(JSON.stringify({sources:sources.length,pending:plan.length,maximumPerRun:60,mode:argv[0]==='--apply'?'apply':'plan'}));
 if(argv[0]!=='--apply'||!plan.length)return;
 const result=await translateMissing(sources,catalog,approvedProvider());
 const next=encodeCatalog(result.catalog);
 for(const p of DATA_PATHS)if(await read(p)!==snapshot[p])throw Error('Concurrent source edit; abort');
 if(await readFile(path,'utf8')!==raw)throw Error('Concurrent translation edit; abort');
 const tmp=path+'.tmp-'+process.pid;
 try{await writeFile(tmp,next,{flag:'wx'});await rename(tmp,path);}finally{await unlink(tmp).catch(()=>{});}
 console.log(JSON.stringify({translated:result.done,remaining:result.remaining,characters:result.chars}));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1;});
