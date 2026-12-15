function verifyF55R02(worker,f28,ledger){
 const name='modules["ui-approval.cjs"]=';
 const i=worker.indexOf(name),end=worker.indexOf('\nmodules["',i+1);
 if(i<0||end<0)throw Error('compiler anchor');
 const mod={exports:{}},req=()=>{throw Error('unexpected require')};
 const modules={};
 new Function('modules',worker.slice(i,end))(modules);
 modules['ui-approval.cjs'](mod,mod.exports,req);
 const compile=mod.exports.compile,c=JSON.parse(f28).candidate,real=JSON.parse(ledger),keys=Object.keys(c.entries);
 const languages=['en','zh-Hans','ko','pt','fr','de'];
 const approvals=(langs)=>({version:1,items:keys.flatMap(key=>langs.map(language=>{const e=c.entries[key],v=e.translations[language];return {key,language,source:e.source,kind:e.kind,status:'承認済み',translation:Array.isArray(v)?v[0]:v,secondary:Array.isArray(v)?v[1]:''}}))});
 const clone=x=>JSON.parse(JSON.stringify(x)),tests=[],check=(name,ok)=>tests.push({name,pass:!!ok});
 const base=compile(c,real),en=approvals(['en']),all=approvals(languages),approved=compile(c,en);
 check('fixed 76 keys and 456 exact candidates',keys.length===76&&keys.every(k=>Object.keys(c.entries[k].translations).length===6));
 check('actual ledger empty exports zero',real.items.length===0&&base.rows.length===456&&Object.keys(base.catalog.entries).length===0);
 check('synthetic English 76, no other locale',Object.keys(approved.catalog.entries).length===76&&approved.rows.filter(x=>x.status==='承認済み').length===76&&Object.values(approved.catalog.entries).every(e=>Object.keys(e.translations).join()==='en'));
 const six=compile(c,all);check('six locale compiler inventory, not release scope',six.rows.filter(x=>x.status==='承認済み').length===456);
 check('exact source kind and EN including atomic hero',keys.every(k=>JSON.stringify(approved.catalog.entries[k])===JSON.stringify({source:c.entries[k].source,kind:c.entries[k].kind,translations:{en:c.entries[k].translations.en}})));
 for(const key of keys){const x=clone(en);x.items=x.items.filter(v=>v.key!==key);check('missing '+key,!Object.hasOwn(compile(c,x).catalog.entries,key));}
 for(const [label,change] of [['source',p=>p.source+=' QA'],['text',p=>p.translation+=' QA'],['revoke',p=>p.status='取消'],['kind',p=>p.kind='hero']]){const x=clone(en);change(x.items.find(p=>p.key==='ui-00'));check('reject '+label,!Object.hasOwn(compile(c,x).catalog.entries,'ui-00'));}
 let x=clone(en);x.items.push(clone(x.items[0]));check('reject duplicate',!Object.hasOwn(compile(c,x).catalog.entries,x.items[0].key));
 x=clone(en);x.items.find(p=>p.key==='ui-08').secondary+=' QA';check('reject hero half change',!Object.hasOwn(compile(c,x).catalog.entries,'ui-08'));
 x=clone(en);x.items[0].language='unknown';check('reject invalid locale',!Object.hasOwn(compile(c,x).catalog.entries,x.items[0].key));
 return {scope:'Exact pinned Worker compiler, actual F28 corpus, synthetic approval fixture only; no actual owner evidence. JA handled separately by F54 fact/copy boundary.',rows:keys.map(key=>[key,c.entries[key].source,c.entries[key].kind,approved.catalog.entries[key].translations.en]),tests,total:tests.length,passed:tests.filter(t=>t.pass).length};
}
export {verifyF55R02};
