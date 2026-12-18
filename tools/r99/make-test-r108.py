from pathlib import Path
p=Path(__file__).parent
s=(p/'test-r107.mjs').read_text()
for a,b in [("./worker-r107.mjs","./worker-r108-a.mjs"),("./worker-r107-alt.mjs","./worker-r108-alt.mjs"),("./worker-r107-video.mjs","./worker-r108-video.mjs"),("'static-a/assets'","'static-a-r108/assets'"),("'static-video/assets'","'static-video-r108/assets'"),("qa-r105-failure.json","qa-r108-failure.json"),("qa-r107.json","qa-r108.json"),("served-qa-r107.mp4","served-qa-r108.mp4")]:
 assert s.count(a)==1,a
 s=s.replace(a,b)
s=s.replace("const videoEnv={...env,QA_ASSETS:{fetch:async req=>{", "let videoReads=0,videoBytes=0,videoFault=-1;const videoEnv={...env,QA_ASSETS:{fetch:async req=>{videoReads++;")
a="const b=fs.readFileSync(f);return new Response(b,{headers:{'Content-Length':String(b.length)}});}}};"
b="let b=fs.readFileSync(f);videoBytes+=b.length;if(new URL(req.url).pathname.includes('/'+videoFault+'/assets/video/')){b=Buffer.from(b);b[0]^=1;}return new Response(b,{headers:{'Content-Length':String(b.length)}});}}};"
assert s.count(a)==1;s=s.replace(a,b)
a="const payloadBytes=db.prepare("
b="""await ck('small range reads one chunk only; HEAD and invalid ranges read zero',async()=>{const p=route(v,'assets/video/qa.mp4');let n=videoReads,b=videoBytes;const r=await vr(p,{headers:{range:'bytes=100-199'}});assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,100);assert.equal(videoReads-n,1);assert.equal(videoBytes-b,524288);n=videoReads;await vr(p,{method:'HEAD'});await vr(p,{headers:{range:'bytes=9999999-'}});assert.equal(videoReads,n);});
await ck('range spanning chunk boundary exact',async()=>{const p=route(v,'assets/video/qa.mp4'),original=fs.readFileSync('fixtures/qa.mp4'),n=videoReads;const r=await vr(p,{headers:{range:'bytes=524280-524300'}});assert.equal(r.status,206);assert.deepEqual(Buffer.from(await r.arrayBuffer()),original.subarray(524280,524301));assert.equal(videoReads-n,2);});
await ck('first requested chunk corrupted fails before response',async()=>{videoFault=1;const r=await vr(route(v,'assets/video/qa.mp4'),{headers:{range:'bytes=524288-524299'}});assert.equal(r.status,503);videoFault=-1;});
await ck('later corruption aborts stream without emitting corrupt bytes',async()=>{videoFault=1;const r=await vr(route(v,'assets/video/qa.mp4'));assert.equal(r.status,200);const reader=r.body.getReader();const first=await reader.read();assert.deepEqual(Buffer.from(first.value),fs.readFileSync('fixtures/qa.mp4').subarray(0,524288));await assert.rejects(reader.read());videoFault=-1;});
await ck('raw internal chunk inaccessible',async()=>{const n=videoReads;assert.equal((await vr('/__r108_chunks/'+sha(fs.readFileSync('fixtures/qa.mp4'))+'/0/assets/video/qa.mp4.part')).status,404);assert.equal(videoReads,n);});
const payloadBytes=db.prepare("""
assert s.count(a)==1;s=s.replace(a,b)
(p/'test-r108.mjs').write_text(s)
