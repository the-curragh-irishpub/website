from pathlib import Path
import base64, hashlib, json
from playwright.sync_api import sync_playwright
root=Path(__file__).parent
served=(root/'served-qa-r107.mp4').read_bytes(); assert served==(root/'fixtures/qa.mp4').read_bytes()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.set_content('<video id="v" muted playsinline width="320" height="180"></video>')
    result=page.evaluate('''async src=>{const v=document.querySelector('#v');v.src=src;await v.play();await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('timeout')),5000);v.addEventListener('timeupdate',()=>{if(v.currentTime>0){clearTimeout(t);resolve();}},{once:true});});v.pause();return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,currentTime:v.currentTime,error:v.error?.code??null};}''','data:video/mp4;base64,'+base64.b64encode(served).decode())
    assert result['width']==320 and result['height']==180 and result['currentTime']>0 and result['error'] is None,result
    page.screenshot(path=str(root/'r107-video-decoded.png'));b.close()
(root/'qa-r107-video-browser.json').write_text(json.dumps({'pass':1,'total':1,'scope':'Chromium decoding exact bytes served by local synthetic Worker handler via data URI; no browser native network/Range or real media','sha256':hashlib.sha256(served).hexdigest(),'result':result},indent=2)+'\n');print(result)
