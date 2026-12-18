#!/usr/bin/env python3
"""R66 private media assembly. No network, source writes or publication."""
import argparse, base64, hashlib, json, subprocess, zipfile
from pathlib import Path

R65_SHA = '7634ef229f251a2f877eb58c28da827e1ed73f445b15c2afe35c9d68618d13ef'
SOURCES = [
 ('bar', 'Pavel Danilyuk', 'https://www.pexels.com/video/beer-tap-on-the-bar-counter-5847833/'),
 ('pour', 'Pavel Danilyuk', 'https://www.pexels.com/video/close-up-video-of-bartender-pouring-draft-beer-5847828/'),
 ('food', 'Anh Nguyen', 'https://www.pexels.com/video/delicious-fish-and-chips-with-fresh-salad-40304312/')]
LICENSE = 'https://www.pexels.com/license/'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def run(args): subprocess.run(args, check=True, stdout=subprocess.DEVNULL)
def probe(p):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(p)]))
def ff(args): run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-n',*args])
def build(zip_path, inputs, out, fixture=False):
 if sha(zip_path)!=R65_SHA: raise ValueError('R65 archive hash mismatch')
 if out.exists(): raise ValueError('Choose a new output directory')
 if len(set(p.resolve() for p in inputs))!=3: raise ValueError('Three distinct source files required')
 records=[]
 for p,(role,author,url) in zip(inputs,SOURCES):
  if not p.is_file() or p.stat().st_size>200_000_000: raise ValueError('Missing or oversized media: '+str(p))
  meta=probe(p); video=next((s for s in meta['streams'] if s['codec_type']=='video'),None)
  if not video or float(meta['format'].get('duration',0))<4.5: raise ValueError('At least 4.5s of video required: '+str(p))
  records.append(dict(role=role,filename=p.name,sha256=sha(p),bytes=p.stat().st_size,width=video['width'],height=video['height'],duration=float(meta['format']['duration']),candidateSource=None if fixture else url,claimedAuthor=None if fixture else author,identityVerified=False))
 with zipfile.ZipFile(zip_path) as z:
  html=z.read('R65-preview.html').decode('utf-8')
  site={n[5:]:z.read(n) for n in z.namelist() if n.startswith('site/') and not n.endswith('/')}
  if any(Path(n).is_absolute() or '..' in Path(n).parts for n in site): raise ValueError('Unsafe archive path')
 out.mkdir(parents=False); media=out/'media';media.mkdir()
 master=media/'hero.mp4'; mobile=media/'hero-mobile.mp4'; webm=media/'hero.webm'; poster=media/'hero-poster.jpg'
 # Split each normalized clip into 0.5s head, 3.5s body and 0.5s tail.
 # Pair tails with the following heads, including C to A, then concatenate.
 args=[]
 for p in inputs: args+=['-t','4.5','-i',str(p)]
 filters=[]
 for i in range(3):
  filters.append(f'[{i}:v]fps=24,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p,trim=end_frame=108,setpts=PTS-STARTPTS,split=3[h{i}][b{i}][t{i}]')
  filters.extend([f'[h{i}]trim=end_frame=12,setpts=PTS-STARTPTS[head{i}]',f'[b{i}]trim=start_frame=12:end_frame=96,setpts=PTS-STARTPTS[body{i}]',f'[t{i}]trim=start_frame=96:end_frame=108,setpts=PTS-STARTPTS[tail{i}]'])
 for i in range(3): filters.append(f"[tail{i}][head{(i+1)%3}]blend=all_expr='A*(1-T/0.5)+B*(T/0.5)':shortest=1[fade{i}]")
 filters.append('[body0][fade0][body1][fade1][body2][fade2]concat=n=6:v=1:a=0,fps=24,format=yuv420p[out]')
 ff([*args,'-filter_complex_threads','1','-filter_complex',';'.join(filters),'-map','[out]','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','23','-maxrate','2000k','-bufsize','4000k','-movflags','+faststart','-map_metadata','-1',str(master)])
 ff(['-i',str(master),'-vf','scale=854:480','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','26','-maxrate','850k','-bufsize','1700k','-movflags','+faststart','-map_metadata','-1',str(mobile)])
 ff(['-i',str(master),'-an','-c:v','libvpx-vp9','-threads','2','-deadline','realtime','-cpu-used','5','-crf','32','-b:v','0','-map_metadata','-1',str(webm)])
 ff(['-ss','1','-i',str(master),'-frames:v','1','-q:v','3','-map_metadata','-1',str(poster)])
 # Standalone version embeds the compact MP4, poster and existing sanitized data.
 def uri(p,mime): return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
 label='合成テスト動画・実店舗素材ではありません' if fixture else '仮素材・実店舗映像ではありません（素材同一性・第三者権利は要確認）'
 inject=lambda v,p: 'image('+json.dumps(p)+');clips=['+json.dumps(v)+'];pos=0;play();'
 anchor='updateNews();})();'
 if html.count(anchor)!=1: raise ValueError('Unexpected R65 media integration anchor')
 standalone=html.replace(anchor,'updateNews();'+inject(uri(mobile,'video/mp4'),uri(poster,'image/jpeg'))+'})();')
 standalone=standalone.replace('素材未取得・背景はデザイン用の代替表示です。',label)
 (out/'R66-preview.html').write_text(standalone,encoding='utf-8')
 # Preserve the R65 split site separately; media is local, never copied into original files.
 site_dir=out/'site';site_dir.mkdir()
 for n,b in site.items():
  dest=site_dir/n;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
 js=site_dir/'r65-preview.js';s=js.read_text();assert s.count(anchor)==1
 choice="(matchMedia('(max-width:700px)').matches?'./media/hero-mobile.mp4':(v.canPlayType('video/mp4')?'./media/hero.mp4':'./media/hero.webm'))"
 s=s.replace(anchor,'updateNews();image("./media/hero-poster.jpg");clips=['+choice+'];pos=0;play();})();')
 js.write_text(s,encoding='utf-8')
 import shutil
 shutil.copytree(media,site_dir/'media')
 outputs={p.name:{'sha256':sha(p),'bytes':p.stat().st_size,'probe':probe(p)} for p in [master,mobile,webm,poster]}
 if not all(abs(float(outputs[p.name]['probe']['format']['duration'])-12)<0.09 and all(s['codec_type']!='audio' for s in outputs[p.name]['probe']['streams']) for p in [master,mobile,webm]): raise ValueError('Unexpected output duration or audio')
 if [sha(p) for p in inputs]!=[r['sha256'] for r in records]: raise ValueError('Source changed')
 manifest=dict(revision='R66',privateOnly=True,syntheticFixture=fixture,sourceArchiveSHA256=R65_SHA,inputs=records,licenseCandidate=None if fixture else LICENSE,rightsVerified=False,ownerApproved=False,loop={'seconds':12,'fps':24,'dissolveSeconds':0.5,'audio':False},outputs=outputs,standaloneSHA256=sha(out/'R66-preview.html'),limitations=['No identity or third-party rights verification from filename','Real footage review and full site CMS qualification remain required'])
 (out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
 return manifest
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('r65_zip',type=Path);p.add_argument('bar',type=Path);p.add_argument('pour',type=Path);p.add_argument('food',type=Path);p.add_argument('output',type=Path);p.add_argument('--fixture',action='store_true');a=p.parse_args()
 m=build(a.r65_zip,[a.bar,a.pour,a.food],a.output,a.fixture);print(json.dumps({k:{'bytes':v['bytes'],'sha256':v['sha256']} for k,v in m['outputs'].items()},indent=2))
