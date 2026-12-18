'use strict';
// LOCAL rehearsal only. Never point at Cloudflare or a production database.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const {P,snapshot}=require('./plan-r101.cjs');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const digest=x=>sha(JSON.stringify(x));
const schema=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const legacy=require('./prior/plan-r85.cjs');
const oldP=['data/menu-beer.json','data/events.json'];
const extraP=P.filter(k=>!oldP.includes(k));
const hash=/^[a-f0-9]{64}$/;
function migrate({source,target,expectedHead,extra,expectedHashes,now=Date.now(),acknowledgedArchiveAnomalies=[]}){
 if(!hash.test(expectedHead)||!Number.isSafeInteger(now)||!fs.existsSync(source)||fs.existsSync(target)||path.resolve(source)===path.resolve(target)||!extraP.every(k=>Buffer.isBuffer(extra[k])&&sha(extra[k])===expectedHashes[k])||Object.keys(extra).length!==extraP.length||Object.keys(expectedHashes).length!==extraP.length)throw Error('Explicit source, head, new target and pinned additional documents required');
 const src=new DatabaseSync(source,{readOnly:true});let dst;
 try{
  src.exec('BEGIN');
  const integrity=src.prepare('PRAGMA integrity_check').all();if(integrity.length!==1||integrity[0].integrity_check!=='ok'||src.prepare('PRAGMA foreign_key_check').all().length)throw Error('Source integrity');
  const rev=src.prepare('SELECT * FROM revisions ORDER BY seq').all(),draft=src.prepare('SELECT * FROM drafts ORDER BY id').all();
  if(!rev.length||rev.at(-1).revision!==expectedHead||rev.some((r,i)=>r.seq!==i+1||r.parent!==(i?rev[i-1].revision:null)||!hash.test(r.revision)))throw Error('Source head or history mismatch');
  const committed=new Set(rev.map(r=>r.request_id));if(draft.some(d=>d.expires>now&&!committed.has(d.id)))throw Error('Pending draft must be reconciled');
  for(const v of rev)legacy.snapshot({[oldP[0]]:Buffer.from(v.beer),[oldP[1]]:Buffer.from(v.events)});
  const anomalies=[];for(const d of draft)if(sha(d.review)!==d.digest){if(committed.has(d.id)||d.expires>now)throw Error('Legacy committed or active draft digest mismatch');anomalies.push(digest([d.id,d.digest,sha(d.review)]));}
  anomalies.sort();if(!Array.isArray(acknowledgedArchiveAnomalies)||JSON.stringify([...acknowledgedArchiveAnomalies].sort())!==JSON.stringify(anomalies))throw Error('Archive anomalies require exact acknowledgment');
  const head=rev.at(-1),docs={[P[0]]:Buffer.from(head.beer),[P[1]]:Buffer.from(head.events),...extra};const s=snapshot(docs);require('./plan-r101.cjs').plan(docs,{kind:'CURRAGH-R101-review',sourceHashes:s.sourceHashes,operations:[]});if(P.reduce((n,k)=>n+docs[k].length,0)>524288)throw Error('Storage limit');
  // New generation only; old rows remain verbatim in separate archive tables, not fabricated historical ten-document snapshots.
  fs.closeSync(fs.openSync(target,'wx'));dst=new DatabaseSync(target);dst.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE');
  dst.exec(schema('schema-r99.sql'));dst.exec(schema('prior/schema-r93.sql'));
  const archive=s=>s.replace(/\brevisions\b/g,'legacy_revisions').replace(/\bdrafts\b/g,'legacy_drafts').replace(/\b(revisions|drafts)_([a-z_]+)\b/g,'legacy_$1_$2');
  dst.exec(archive(schema('prior/schema-r92.sql')));dst.exec(archive(schema('prior/schema-r93.sql')));
  for(const [table,rows] of [['legacy_revisions',rev],['legacy_drafts',draft]])for(const r of rows){const ks=Object.keys(r);dst.prepare(`INSERT INTO ${table} (${ks.join(',')}) VALUES (${ks.map(()=>'?').join(',')})`).run(...ks.map(k=>r[k]));}
  dst.exec("CREATE TRIGGER legacy_revisions_no_insert BEFORE INSERT ON legacy_revisions BEGIN SELECT RAISE(ABORT,'sealed archive'); END; CREATE TRIGGER legacy_drafts_no_insert BEFORE INSERT ON legacy_drafts BEGIN SELECT RAISE(ABORT,'sealed archive'); END;");
  const h=digest(P.map(k=>sha(docs[k]))),revision=digest(['seed',h]);
  dst.prepare("INSERT INTO revisions(seq,revision,parent,request_id,request_hash,actor,action,documents,created_at) VALUES (1,?,NULL,'initial-migration',?,'r104-local-migration','seed',?,?)").run(revision,h,JSON.stringify(Object.fromEntries(P.map(k=>[k,docs[k].toString('utf8')]))),new Date(now).toISOString());
  const record={sourceHead:expectedHead,sourceHistorySHA256:digest(rev),sourceDraftsSHA256:digest(draft),sourceRevisionCount:rev.length,sourceDraftCount:draft.length,archiveAnomalies:anomalies,seedRevision:revision,documentHashes:Object.fromEntries(P.map(k=>[k,sha(docs[k])])),createdAt:new Date(now).toISOString()};
  dst.exec('CREATE TABLE migration_receipt (id INTEGER PRIMARY KEY CHECK(id=1), receipt TEXT NOT NULL CHECK(json_valid(receipt))); CREATE TRIGGER migration_no_update BEFORE UPDATE ON migration_receipt BEGIN SELECT RAISE(ABORT,\'append only\'); END; CREATE TRIGGER migration_no_delete BEFORE DELETE ON migration_receipt BEGIN SELECT RAISE(ABORT,\'append only\'); END;');dst.prepare('INSERT INTO migration_receipt VALUES(1,?)').run(JSON.stringify(record));
  if(digest(dst.prepare('SELECT * FROM legacy_revisions ORDER BY seq').all())!==record.sourceHistorySHA256||digest(dst.prepare('SELECT * FROM legacy_drafts ORDER BY id').all())!==record.sourceDraftsSHA256||dst.prepare('PRAGMA foreign_key_check').all().length)throw Error('Archive readback mismatch');
  dst.exec('COMMIT');src.exec('COMMIT');return record;
 }catch(e){if(dst)try{dst.exec('ROLLBACK')}catch{};throw e;}finally{dst?.close();src.close();}
}
module.exports={migrate};
