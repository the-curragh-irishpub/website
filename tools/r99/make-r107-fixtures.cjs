'use strict';
const fs=require('node:fs'),{prepare,write}=require('./prepare-static-r107.cjs'),{sha}=require('./release-r103.cjs');
const docs=require('./fixture-docs-r105.json');const video=fs.readFileSync('fixtures/qa.mp4'),p='assets/video/qa.mp4';
for(const [name,target,videoMode] of [['fixture-r105.json','static-a',false],['fixture-r105-alt.json','static-alt',false],['fixture-r105.json','static-video',true]]){
 const fixture=JSON.parse(fs.readFileSync(name));let v={},a={};
 if(videoMode){fixture.staticFiles['index.html']=Buffer.from(Buffer.from(fixture.staticFiles['index.html'],'base64').toString().replace('</body>','<video muted playsinline src="./assets/video/qa.mp4"></video></body>')).toString('base64');v[p]=video;a[p]={approved:true,sha256:sha(video),bytes:video.length};}
 write(prepare({fixture,documents:docs,videoFiles:v,videoApprovals:a}),target);
}
