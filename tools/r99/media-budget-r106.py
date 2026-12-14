from pathlib import Path
import hashlib,json,subprocess,gzip,base64
root=Path('/mnt/data')
files=['11604.jpg','11605.jpg','11606.jpg','11607.jpg','17216327_1920_1080_30fps.mp4','5847828-hd_1920_1080_30fps.mp4','5847833-hd_1920_1080_30fps.mp4','CURRAGH-R83-preview.html']
records=[]
for f in files:
    p=root/f;b=p.read_bytes()
    row={'name':f,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'base64Bytes':len(base64.b64encode(b))}
    if p.suffix=='.mp4':
        info=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,codec_name:format=duration','-of','json',str(p)]))
        row['video']=info
    if p.suffix=='.html':row['gzipBytes']=len(gzip.compress(b,mtime=0))
    records.append(row)
assert len(records)==8
photos=[r for r in records if r['name'].endswith('.jpg')]
videos=[r for r in records if r['name'].endswith('.mp4')]
# R105 embeds base64 media in every D1 release row; use upper-bound 3 largest photos.
cap=750000;largest=sorted(photos,key=lambda r:r['bytes'],reverse=True)[:3]
report={'scope':'Byte measurements of original uploaded files and R83 standalone; no approval or deployment. Canonical static input bytes separately observed in GitHub.','files':records,'photoBytes':sum(r['bytes'] for r in photos),'videoBytes':sum(r['bytes'] for r in videos),'threeLargestPhotoBase64Bytes':sum(r['base64Bytes'] for r in largest),'canonicalStaticRawBytes':43881+32382+31739+34,'canonicalFixedFixtureBytes':146259,'r105RowCapBytes':cap,'allOriginalVideosTooLargeForRow':all(r['base64Bytes']>cap for r in videos),'r83TooLargeForRow':records[-1]['base64Bytes']>cap,'recommendation':'Keep videos and full-size static visitor design out of per-revision D1 rows. Future separately pinned static asset serving, authorization before activation; no external media service or new paid product.'}
Path('qa-r106-media.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='files'},ensure_ascii=False))
