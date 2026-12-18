// R95: isolated owner-only deployment candidate. No default issuer or secrets.
const security = {'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
const reject=(status,message)=>Object.assign(Error(message),{status});
const reply=(status,message)=>new Response(JSON.stringify({error:message}),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
function config(env){
 const {ORIGIN,ACCESS_ISSUER,ACCESS_AUD,OWNER_SUBJECTS,CSRF_SECRET,DB,R105_MODE}=env;
 const origin=new URL(ORIGIN);
 if(R105_MODE!=='isolated-qa'||origin.origin!==ORIGIN||origin.protocol!=='https:'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(ACCESS_ISSUER)||typeof ACCESS_AUD!=='string'||!ACCESS_AUD||typeof CSRF_SECRET!=='string'||CSRF_SECRET.length<32||!DB?.prepare)throw Error('Configuration unavailable');
 const subjects=JSON.parse(OWNER_SUBJECTS);
 if(!Array.isArray(subjects)||!subjects.length||subjects.length>10||subjects.some(s=>typeof s!=='string'||!s||s.length>180||/[\x00-\x1f\x7f]/.test(s)))throw Error('Invalid owner allowlist');
 return {origin:ORIGIN,issuer:ACCESS_ISSUER,aud:ACCESS_AUD,subjects,csrfSecret:CSRF_SECRET,db:DB};
}
const decode=s=>{if(typeof s!=='string'||! /^[A-Za-z0-9_-]+$/.test(s))throw Error('encoding');const b=Buffer.from(s,'base64url');if(b.toString('base64url')!==s)throw Error('encoding');return b;};
async function bounded(response){const reader=response.body?.getReader();if(!reader)throw Error('No JWKS body');let total=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>65536){await reader.cancel();throw Error('JWKS too large');}parts.push(Buffer.from(value));}return JSON.parse(Buffer.concat(parts));}
async function identity(req,cfg,fetchKeys,now){
 const token=req.headers.get('cf-access-jwt-assertion');
 if(req.headers.has('authorization')||!token||token.length>8192)throw reject(401,'Owner identity required; AI connection disabled');
 let a,b,s,h,p;
 try{[a,b,s]=token.split('.');if(token.split('.').length!==3)throw Error();h=JSON.parse(decode(a));p=JSON.parse(decode(b));const t=Math.floor(now()/1000);const audiences=Array.isArray(p.aud)?p.aud:[p.aud];if(h.alg!=='RS256'||h.crit!==undefined||typeof h.kid!=='string'||!h.kid||h.kid.length>128||p.iss!==cfg.issuer||!audiences.includes(cfg.aud)||!cfg.subjects.includes(p.sub)||p.type!=='app'||!Number.isInteger(p.iat)||!Number.isInteger(p.exp)||p.iat>t||p.exp<=t||p.exp-p.iat>3600||p.nbf!==undefined&&(!Number.isInteger(p.nbf)||p.nbf>t))throw Error();decode(s);}catch{throw reject(401,'Invalid owner identity');}
 // The issuer is configured by the operator, never taken from a token URL.
 let keys;
 try{const r=await fetchKeys(cfg.issuer+'/cdn-cgi/access/certs',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error();keys=(await bounded(r)).keys;if(!Array.isArray(keys)||keys.length>16)throw Error();}catch{throw reject(503,'Identity keys unavailable');}
 try{const matches=keys.filter(k=>k?.kid===h.kid);if(matches.length!==1)throw Error();const k=matches[0];if(k.kty!=='RSA'||k.alg!==undefined&&k.alg!=='RS256'||k.use!==undefined&&k.use!=='sig'||decode(k.n).length<256||decode(k.n).length>512||k.e!=='AQAB')throw Error();const pub=crypto.createPublicKey({key:{kty:'RSA',n:k.n,e:k.e},format:'jwk'});if(pub.asymmetricKeyDetails.modulusLength<2048||!crypto.verify('RSA-SHA256',Buffer.from(a+'.'+b),pub,decode(s)))throw Error();}catch{throw reject(401,'Invalid owner signature or key');}
 return {role:'owner',subject:p.sub,token};
}
function gateway(fetchKeys=fetch,now=Date.now){return async(req,env)=>{try{const cfg=config(env),u=new URL(req.url);if(u.origin!==cfg.origin||(u.search&&!(req.method==='GET'&&u.pathname==='/')))return reply(400,'Invalid URL');const p=await identity(req,cfg,fetchKeys,now);if(req.method==='GET'&&Object.hasOwn(ASSETS,u.pathname)){const [type,content]=ASSETS[u.pathname];return new Response(content,{headers:{...security,'Content-Type':type}});}if(u.pathname.startsWith('/v1/release/')||u.pathname==='/preview/'||u.pathname.startsWith('/releases/'))return releaseAPI(cfg.db,{origin:cfg.origin,pinned:PINNED,principal:p,csrfSecret:cfg.csrfSecret,now,crypto,staticBinding:env.QA_ASSETS})(req);if(!['/session','/v1/snapshot','/v1/drafts','/v1/prepare','/v1/commit','/v1/history'].includes(u.pathname)&&!u.pathname.startsWith('/v1/legacy-history/'))return reply(404,'Unknown route');return api(cfg.db,{origin:cfg.origin,authenticate:async()=>p,csrfSecret:cfg.csrfSecret,now})(req);}catch(e){return reply(e.status||503,e.status?e.message:'Service unavailable');}};}
export {gateway,store,P};
export default {fetch:gateway()};
