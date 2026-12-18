// R72: photos are optional. Keep supplied preview images until replacements actually load.
function syncGalleryLayout(){const grid=$('.r67-grid');if(grid)grid.classList.toggle('r72-updated',!!grid.querySelector('[data-r72-photo]:not([hidden])'));}
function resetGalleryPhotos(){
 for(const e of all('[data-r72-photo]'))e.remove();
 for(const e of all('[data-r72-fallback]'))e.hidden=false;
 syncGalleryLayout();
}
function renderGalleryPhotos(photos){
 const grid=$('.r67-grid');if(!grid)return;resetGalleryPhotos();
 for(const [slot,p] of Object.entries(photos)){
  if(!['interior','drinks','entrance'].includes(slot))continue;
  const fallback=grid.querySelector('[data-r72-fallback="'+slot+'"]');
  const fig=element('figure'),img=element('img'),cap=element('figcaption');
  fig.dataset.r72Photo=slot;fig.hidden=true;
  img.alt=p.alt.ja;img.dataset.altJa=p.alt.ja;img.decoding='async';
  for(const lang of ['ja','en']){const t=element('span',p.alt.ja);t.dataset.lang=lang;t.dataset.dynamic='1';cap.append(t);}
  const credit=element('small',p.credit);credit.className='r72-credit';cap.append(credit);
  fig.append(img,cap);if(fallback)fallback.after(fig);else grid.append(fig);
  img.addEventListener('load',()=>{if(!fig.isConnected)return;if(fallback)fallback.hidden=true;fig.hidden=false;syncGalleryLayout();renderLanguage(activeLanguage);},{once:true});
  img.addEventListener('error',()=>{if(!fig.isConnected)return;fig.remove();if(fallback)fallback.hidden=false;syncGalleryLayout();renderLanguage(activeLanguage);},{once:true});
  img.src=p.src;
 }
}
