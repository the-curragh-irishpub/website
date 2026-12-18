'use strict';
// Synthetic, isolated QA initialization only. No cloud API, no production import.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {P,snapshot,plan}=require('./plan-r101.cjs');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const digest=x=>sha(JSON.stringify(x));
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
function ddl(s){
 // Pinned repository schemas: every ordinary statement ends a line; triggers
 // are single-line statements with an internal semicolon followed by END;.
 const statements=[];let buf='';for(const line of s.split('\n')){if(!line.trim()||line.trimStart().startsWith('--'))continue;buf+=line+'\n';if(line.trimEnd().endsWith(';')){if(/^CREATE TRIGGER\b/i.test(buf)&&!line.trimEnd().endsWith('END;'))throw Error('Unexpected trigger layout');statements.push(buf.trim());buf='';}}
 if(buf)throw Error('Incomplete schema');return statements;
}
const archive=s=>s.replace(/\brevisions\b/g,'legacy_revisions').replace(/\bdrafts\b/g,'legacy_drafts').replace(/\b(revisions|drafts)_([a-z_]+)\b/g,'legacy_$1_$2');
function initPlan({documents,expectedHashes,at='2026-12-14T00:00:00.000Z',mode}){
 if(mode!=='synthetic-isolated-qa'||JSON.stringify(Object.keys(documents).sort())!==JSON.stringify([...P].sort())||JSON.stringify(Object.keys(expectedHashes).sort())!==JSON.stringify([...P].sort())||new Date(at).toISOString()!==at)throw Error('Exact synthetic input and explicit mode required');
 const raw=Object.fromEntries(P.map(p=>{if(typeof documents[p]!=='string'||sha(documents[p])!==expectedHashes[p])throw Error('Input hash mismatch');return [p,Buffer.from(documents[p])];}));
 const s=snapshot(raw);plan(raw,{kind:'CURRAGH-R101-review',sourceHashes:s.sourceHashes,operations:[]});
 if(P.reduce((n,p)=>n+raw[p].length,0)>524288)throw Error('Seed too large');
 // A single explicitly synthetic legacy seed makes the owner-only history route
 // testable. Do not copy R96 data, or misrepresent this as actual migration.
 const beer=documents['data/menu-beer.json'],events=documents['data/events.json'];
 const h=digest(P.map(p=>sha(raw[p]))),seed=digest(['seed',h]),legacyHash=digest([sha(beer),sha(events)]),legacy=digest(['r106-synthetic-legacy',legacyHash]);
 const old={seq:1,revision:legacy,parent:null,request_id:'r106-synthetic-legacy',request_hash:legacyHash,actor:'r106-synthetic-fixture',action:'seed',beer,events,created_at:at};
 const receipt={sourceHead:legacy,sourceHistorySHA256:digest([old]),sourceDraftsSHA256:digest([]),sourceRevisionCount:1,sourceDraftCount:0,archiveAnomalies:[],seedRevision:seed,documentHashes:expectedHashes,createdAt:at,syntheticOnly:true};
 const step=(sql,params=[])=>({sql,params});
 const steps=[...ddl(read('schema-r99.sql')),...ddl(read('prior/schema-r93.sql')),...ddl(archive(read('prior/schema-r92.sql'))),...ddl(archive(read('prior/schema-r93.sql'))),...ddl(read('schema-r105.sql'))].map(sql=>step(sql));
 steps.push(step('INSERT INTO legacy_revisions VALUES(?,?,?,?,?,?,?,?,?,?)',Object.values(old)),step("CREATE TRIGGER legacy_revisions_no_insert BEFORE INSERT ON legacy_revisions BEGIN SELECT RAISE(ABORT,'sealed archive'); END;"),step("CREATE TRIGGER legacy_drafts_no_insert BEFORE INSERT ON legacy_drafts BEGIN SELECT RAISE(ABORT,'sealed archive'); END;"),step('INSERT INTO revisions VALUES(?,?,?,?,?,?,?,?,?)',[1,seed,null,'initial-migration',h,'r106-synthetic-fixture','seed',JSON.stringify(Object.fromEntries(P.map(p=>[p,documents[p]]))),at]),step('CREATE TABLE migration_receipt (id INTEGER PRIMARY KEY CHECK(id=1), receipt TEXT NOT NULL CHECK(json_valid(receipt)))'),step("CREATE TRIGGER migration_no_update BEFORE UPDATE ON migration_receipt BEGIN SELECT RAISE(ABORT,'append only'); END;"),step("CREATE TRIGGER migration_no_delete BEFORE DELETE ON migration_receipt BEGIN SELECT RAISE(ABORT,'append only'); END;"),step('INSERT INTO migration_receipt VALUES(1,?)',[JSON.stringify(receipt)]));
 if(steps.length>48||steps.some(x=>Buffer.byteLength(x.sql)>100000||x.params.length>100||/^\s*(BEGIN|COMMIT|ROLLBACK|PRAGMA)\b/i.test(x.sql)))throw Error('D1 statement budget');
 return {steps,receipt};
}
async function initialize(db,input){
 const {steps,receipt}=initPlan(input);
 // Never expose this helper as an HTTP endpoint. Call against a newly allocated,
 // independently verified test DB only; batch rollback is assumed per D1 docs.
 const existing=await db.prepare("SELECT name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' LIMIT 1").bind().first();
 if(existing)throw Error('Target is not empty; reconcile, do not retry');
 const results=await db.batch(steps.map(x=>db.prepare(x.sql).bind(...x.params)));if(results.length!==steps.length||results.some(x=>x.success!==true))throw Error('Initialization outcome requires reconciliation');
 const got=await db.prepare('SELECT receipt FROM migration_receipt WHERE id=1').bind().first();
 const heads=await db.prepare('SELECT revision,documents FROM revisions ORDER BY seq DESC LIMIT 1').bind().first();
 const old=await db.prepare('SELECT * FROM legacy_revisions ORDER BY seq').bind().all();
 if(got?.receipt!==JSON.stringify(receipt)||heads?.revision!==receipt.seedRevision||!P.every(p=>sha(JSON.parse(heads.documents)[p])===receipt.documentHashes[p])||digest(old.results)!==receipt.sourceHistorySHA256)throw Error('Initialization readback mismatch');
 return {receipt,statements:steps.length};
}
module.exports={initPlan,initialize};
