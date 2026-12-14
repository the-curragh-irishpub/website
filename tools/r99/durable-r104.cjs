'use strict';
// Local SQLite rehearsal only. No Cloudflare deployment, authorization or publication route.
const {registry,sha}=require('./release-r103.cjs');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const schema=`CREATE TABLE IF NOT EXISTS release_versions(id TEXT PRIMARY KEY CHECK(length(id)=64), revision TEXT NOT NULL REFERENCES revisions(revision), hashes TEXT NOT NULL CHECK(json_valid(hashes)));
CREATE TABLE IF NOT EXISTS release_files(id TEXT NOT NULL REFERENCES release_versions(id), path TEXT NOT NULL, body BLOB NOT NULL, PRIMARY KEY(id,path));
CREATE TABLE IF NOT EXISTS release_activations(seq INTEGER PRIMARY KEY CHECK(seq>=1), id TEXT NOT NULL REFERENCES release_versions(id), prior TEXT REFERENCES release_versions(id), revision TEXT NOT NULL REFERENCES revisions(revision), created_at TEXT NOT NULL);
CREATE TRIGGER IF NOT EXISTS release_versions_no_update BEFORE UPDATE ON release_versions BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS release_versions_no_delete BEFORE DELETE ON release_versions BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS release_files_no_update BEFORE UPDATE ON release_files BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS release_files_no_delete BEFORE DELETE ON release_files BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS release_activations_no_update BEFORE UPDATE ON release_activations BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER IF NOT EXISTS release_activations_no_delete BEFORE DELETE ON release_activations BEGIN SELECT RAISE(ABORT,'append only'); END;`;
function durable(db,origin,{now=()=>new Date().toISOString()}={}){
 if(new URL(origin).origin!==origin||!/^https?:\/\//.test(origin))throw Error('Explicit local origin required');
 db.exec('PRAGMA foreign_keys=ON;'+schema);
 const tx=(mode,fn)=>{db.exec('BEGIN '+mode);try{const r=fn();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}};
 const get=(s,...args)=>db.prepare(s).get(...args),all=(s,...args)=>db.prepare(s).all(...args),run=(s,...args)=>db.prepare(s).run(...args);
 const head=()=>get('SELECT revision FROM revisions ORDER BY seq DESC LIMIT 1')?.revision??null;
 const active=()=>get('SELECT * FROM release_activations ORDER BY seq DESC LIMIT 1')??null;
 function load(id){const r=get('SELECT * FROM release_versions WHERE id=?',id);if(!r)return null;const hashes=JSON.parse(r.hashes),files=Object.fromEntries(all('SELECT path,body FROM release_files WHERE id=?',id).map(x=>[x.path,Buffer.from(x.body)]));const value={id,revision:r.revision,hashes,files};registry(origin).stage(value);return value;}
 function stage(release){registry(origin).stage(release);return tx('IMMEDIATE',()=>{if(!get('SELECT revision FROM revisions WHERE revision=?',release.revision))throw Error('Unknown committed revision');const existing=load(release.id);if(existing)return release.id;const hashes=JSON.stringify(Object.fromEntries(Object.keys(release.hashes).sort().map(k=>[k,release.hashes[k]])));run('INSERT INTO release_versions VALUES(?,?,?)',release.id,release.revision,hashes);for(const p of Object.keys(release.files))run('INSERT INTO release_files VALUES(?,?,?)',release.id,p,release.files[p]);load(release.id);return release.id;});}
 // Trusted local caller must explicitly authorize the release. No reactivation of
 // an old data revision: restore through the admin store and generate a new release.
 function activate({id,expectedActive,expectedRevision,confirm}){if(confirm!==true||!hex(id)||!hex(expectedRevision)||!(expectedActive===null||hex(expectedActive)))return false;return tx('IMMEDIATE',()=>{const old=active();if((old?.id??null)!==expectedActive||head()!==expectedRevision)return false;const r=load(id);if(!r||r.revision!==expectedRevision)return false;if(old?.id===id)return true;run('INSERT INTO release_activations VALUES(?,?,?,?,?)',(old?.seq??0)+1,id,expectedActive,expectedRevision,now());return true;});}
 function serve(req){return tx('',()=>{const r=registry(origin),a=active();if(a){const release=load(a.id);if(!release||release.revision!==a.revision)throw Error('Active release corrupt');r.stage(release);r.activate(a.id,null);}const u=new URL(req.url),m=/^\/releases\/([a-f0-9]{64})\//.exec(u.pathname);if(u.origin===origin&&!u.search&&!u.hash&&['GET','HEAD'].includes(req.method)&&m&&m[1]!==a?.id&&get('SELECT id FROM release_versions WHERE id=?',m[1]))return new Response(null,{status:410,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff'}});return r.serve(req);});}
 return {stage,activate,serve,current:()=>active()?.id??null};
}
module.exports={durable,schema};
