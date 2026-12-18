"""Read a bounded raster from stdin, strip metadata, output a static WebP."""
import io,sys,warnings
from PIL import Image,ImageOps
Image.MAX_IMAGE_PIXELS=24_000_000
warnings.simplefilter('error',Image.DecompressionBombWarning)
b=sys.stdin.buffer.read(10_000_001)
if len(b)>10_000_000: raise ValueError('Photo exceeds 10 MB')
with Image.open(io.BytesIO(b)) as im:
    if im.format not in ('JPEG','PNG','WEBP') or getattr(im,'n_frames',1)!=1: raise ValueError('Only static JPEG/PNG/WebP allowed')
    if im.width*im.height>24_000_000: raise ValueError('Too many pixels')
    im.load(); im=ImageOps.exif_transpose(im).convert('RGB'); im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
    out=io.BytesIO(); im.save(out,'WEBP',quality=84,method=4,exif=b'',icc_profile=b'');sys.stdout.buffer.write(out.getvalue())
