'use strict';
// Run only from the authorized repository checkout. This does not publish.
const fs=require('node:fs'),crypto=require('node:crypto'),{prepare,write}=require('./prepare-static-r107.cjs');
const fixture=JSON.parse(fs.readFileSync('fixture-r106-canonical.json')),documents=require('./fixture-docs-r105.json');
const expected={'index.html':'2d338ebfebf2e67e2513a5d15383217853fb1d4a','content.js':'1e70770650606d9cebbd45d3513155fa9f578549','data/ui-preview.json':'8f292efacd1be7a5ef216ce13ac4462a3635f951','data/ui-approvals.json':'189020e18bc9acace96439ae7cb707449522be03'};
for(const [p,h] of Object.entries(expected)){const b=Buffer.from(fixture.staticFiles[p],'base64'),id=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(id!==h)throw Error('Canonical source mismatch '+p);}
write(prepare({fixture,documents}),'static-canonical');
console.log('Canonical static generation ready; run browser and Worker runtime verification separately.');
