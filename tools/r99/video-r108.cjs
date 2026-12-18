'use strict';
// Immutable, build-time approved chunks. No unverified video bytes are emitted.
const {sha}=require('./release-r103.cjs');
const CHUNK=512*1024,MAX=16*1024*1024;
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
function describe(b){if(!Buffer.isBuffer(b)||!b.length||b.length>MAX)throw Error('Video exceeds isolated chunk budget');const chunks=[];for(let i=0;i<b.length;i+=CHUNK){const part=b.subarray(i,i+CHUNK);chunks.push({bytes:part.length,sha256:sha(part)});}return {sha256:sha(b),bytes:b.length,chunks};}
function valid(v){return exact(v,['sha256','bytes','chunks'])&&hex(v.sha256)&&Number.isSafeInteger(v.bytes)&&v.bytes>0&&v.bytes<=MAX&&Array.isArray(v.chunks)&&v.chunks.length===Math.ceil(v.bytes/CHUNK)&&v.chunks.every((c,i)=>exact(c,['sha256','bytes'])&&hex(c.sha256)&&c.bytes===Math.min(CHUNK,v.bytes-i*CHUNK));}
const chunkPath=(v,i,key)=>'/__r108_chunks/'+v.sha256+'/'+i+'/'+key+'.part';
async function verifiedChunk(binding,origin,v,i,key){const c=v.chunks[i],r=await binding.fetch(new Request(origin+chunkPath(v,i,key),{headers:{'Accept-Encoding':'identity'}}));if(r.status!==200||r.headers.get('content-length')!==String(c.bytes))throw Error('Video chunk unavailable');const reader=r.body?.getReader();if(!reader)throw Error('Video chunk unavailable');let n=0,parts=[];for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>c.bytes){await reader.cancel();throw Error('Video chunk size mismatch');}parts.push(Buffer.from(value));}const b=Buffer.concat(parts);if(n!==c.bytes||sha(b)!==c.sha256)throw Error('Video chunk integrity failed');return b;}
async function serveVideo(req,{binding,origin,key,manifest,headers}){
 const v=manifest;if(!valid(v)||!binding?.fetch)throw Error('Video configuration unavailable');const h={...headers,'Accept-Ranges':'bytes','Content-Type':'video/mp4'};
 if(req.method==='HEAD')return new Response(null,{headers:{...h,'Content-Length':String(v.bytes)}});
 let start=0,end=v.bytes-1,status=200;const range=req.headers.get('range');
 if(range){const r=/^bytes=(\d*)-(\d*)$/.exec(range);if(r&&(r[1]||r[2])){if(r[1]){start=Number(r[1]);end=r[2]?Math.min(Number(r[2]),v.bytes-1):v.bytes-1;}else{const suffix=Number(r[2]);start=Number.isSafeInteger(suffix)?Math.max(0,v.bytes-suffix):NaN;}}else start=NaN;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=v.bytes||end<start)return new Response(null,{status:416,headers:{...h,'Content-Range':'bytes */'+v.bytes}});status=206;h['Content-Range']=`bytes ${start}-${end}/${v.bytes}`;}
 let i=Math.floor(start/CHUNK),last=Math.floor(end/CHUNK),first=await verifiedChunk(binding,origin,v,i,key);
 if(i===last)return new Response(first.subarray(start-i*CHUNK,end-i*CHUNK+1),{status,headers:{...h,'Content-Length':String(end-start+1)}});
 // Verify each chunk before enqueueing. Later corruption aborts the stream;
 // a 200/206 header already sent is not proof that a full download succeeded.
 let cancelled=false;const stream=new ReadableStream({async pull(controller){try{if(cancelled)return;const b=first??await verifiedChunk(binding,origin,v,i,key);first=null;if(cancelled)return;controller.enqueue(b.subarray(Math.max(0,start-i*CHUNK),Math.min(b.length,end-i*CHUNK+1)));if(++i>last)controller.close();}catch(e){if(!cancelled)controller.error(e);}},cancel(){cancelled=true;first=null;}});
 // Workers ignores manually set lengths on ordinary streams. FixedLengthStream
 // preserves the advertised size; Node uses the ordinary stream for local QA.
 const body=typeof FixedLengthStream==='function'?stream.pipeThrough(new FixedLengthStream(end-start+1)):stream;
 return new Response(body,{status,headers:{...h,'Content-Length':String(end-start+1)}});
}
module.exports={CHUNK,MAX,describe,valid,chunkPath,serveVideo};
