from pathlib import Path
r=Path(__file__).resolve().parent
def gen(old,new,changes):
 s=(r/old).read_text()
 for a,b in changes:
  assert s.count(a)==1,(old,a,s.count(a))
  s=s.replace(a,b)
 (r/new).write_text(s)
gen('release-r107.cjs','release-r108.cjs',[("const {sha,PUBLIC}=", "const {valid:validVideo,serveVideo}=require('./video-r108.cjs');\nconst {sha,PUBLIC}="),("!exact(v,['sha256','bytes'])||!hex(v.sha256)||!Number.isSafeInteger(v.bytes)||v.bytes<1||v.bytes>25*1024*1024", "(video.test(k)?!validVideo(v):(!exact(v,['sha256','bytes'])||!hex(v.sha256)||!Number.isSafeInteger(v.bytes)||v.bytes<1||v.bytes>25*1024*1024))"),("const resp=await staticBinding.fetch", "if(video.test(pathKey))return await serveVideo(req,{binding:staticBinding,origin,key:pathKey,manifest:v,headers:{...headers,'X-Curragh-Release':row.id}});\n   const resp=await staticBinding.fetch")])
gen('prepare-static-r107.cjs','prepare-static-r108.cjs',[("const fs=require", "const {describe,chunkPath,CHUNK}=require('./video-r108.cjs');\nconst fs=require"),("[k,{sha256:sha(files[k]),bytes:files[k].length}]", "[k,media.test(k)?describe(files[k]):{sha256:sha(files[k]),bytes:files[k].length}]"),("const h=pinned.manifest[k].sha256,p=path.join(dir,'__r107_static',h,k);", "if(media.test(k)){const v=pinned.manifest[k];for(let i=0;i<v.chunks.length;i++){const f=path.join(dir,chunkPath(v,i,k));fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b.subarray(i*CHUNK,(i+1)*CHUNK),{flag:'wx'});}continue;}const h=pinned.manifest[k].sha256,p=path.join(dir,'__r107_static',h,k);")])
gen('build-r107.cjs','build-worker-r108.cjs',[("'release-r107.cjs'];","'video-r108.cjs','release-r108.cjs'];"),("req(\"release-r107.cjs\")","req(\"release-r108.cjs\")")])
gen('make-r107-fixtures.cjs','make-r108-fixtures.cjs',[("prepare-static-r107.cjs","prepare-static-r108.cjs"),("'static-video'","'static-video-r108'") , ("'static-a'","'static-a-r108'"),("'static-alt'","'static-alt-r108'")])
