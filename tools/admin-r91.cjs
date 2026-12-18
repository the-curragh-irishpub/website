'use strict';
// Isolated loopback integration only. Never deploy as a production login.
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const random=()=>crypto.randomBytes(32).toString('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
function admin({backend,ownerToken,password,now=Date.now,ttl=1800000}){
 if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(backend)||![ownerToken,password].every(x=>typeof x==='string'&&x.length>=32)||ownerToken===password)throw Error('QA only');
 const sessions=new Map();let failed=0,windowStart=now();
 const assets={'/':['admin.html','text/html; charset=utf-8'],'/admin.js':['admin.js','application/javascript; charset=utf-8'],'/admin.css':['admin.css','text/css; charset=utf-8']};
 const server=http.createServer(async(req,res)=>{const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};const send=(status,v,extra={})=>{res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8',...extra});res.end(JSON.stringify(v));};
 const origin='http://127.0.0.1:'+server.address().port;
 try{if(req.headers.host!==new URL(origin).host)return send(400,{error:'Invalid host'});const route=req.url,method=req.method;
 if(method==='GET'&&Object.hasOwn(assets,route)){const [f,type]=assets[route];res.writeHead(200,{...headers,'Content-Type':type});return res.end(fs.readFileSync(path.join(__dirname,f)));}
 if(method==='POST'&&(req.headers.origin!==origin||req.headers['content-type']!=='application/json'))return send(403,{error:'Origin or type rejected'});
 async function body(){let n=0,parts=[];for await(const chunk of req){n+=chunk.length;if(n>256000)throw Object.assign(Error('Too large'),{status:413});parts.push(chunk);}try{return JSON.parse(Buffer.concat(parts));}catch{throw Object.assign(Error('Invalid JSON'),{status:400});}}
 const id=(req.headers.cookie||'').match(/(?:^|;\s*)r91_session=([a-f0-9]{64})(?:;|$)/)?.[1];for(const [k,v] of sessions)if(v.expires<=now())sessions.delete(k);
 if(method==='POST'&&route==='/login'){if(now()-windowStart>=60000){failed=0;windowStart=now();}if(failed>=5)return send(429,{error:'Try later'});const b=await body();if(!equal(b?.password,password)){failed++;return send(401,{error:'Login failed'});}if(id)sessions.delete(id);if(sessions.size>=32)return send(429,{error:'Too many sessions'});const sid=random(),csrf=random();sessions.set(sid,{csrf,expires:now()+ttl});return send(200,{csrf},{'Set-Cookie':`r91_session=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(ttl/1000)}`});}
 const s=sessions.get(id);if(!s)return send(401,{error:'Login required'});if(method==='POST'&&!equal(req.headers['x-csrf-token'],s.csrf))return send(403,{error:'CSRF rejected'});
 if(method==='GET'&&route==='/session')return send(200,{csrf:s.csrf});if(method==='POST'&&route==='/logout'){sessions.delete(id);return send(200,{ok:true},{'Set-Cookie':'r91_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
 if(!((method==='GET'&&['/v1/snapshot','/v1/drafts'].includes(route))||(method==='POST'&&['/v1/prepare','/v1/commit'].includes(route))))return send(404,{error:'Unknown route'});
 const data=method==='POST'?await body():undefined;const r=await fetch(backend+route,{method,headers:{Authorization:'Bearer '+ownerToken,...(data===undefined?{}:{'Content-Type':'application/json'})},body:data===undefined?undefined:JSON.stringify(data),redirect:'error',signal:AbortSignal.timeout(5000)});return send(r.status,await r.json());
 }catch(e){return send(e.status||502,{error:e.status?e.message:'Service unavailable; check current state before retry'});}});return server;
}
module.exports={admin};
