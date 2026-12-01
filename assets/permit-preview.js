(() => {
  const dialog=document.getElementById('permit-modal');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image=dialog.querySelector('img');
  const viewport=dialog.querySelector('.permit-modal-viewport');
  const close=dialog.querySelector('.permit-modal-close');
  let scale=1, baseWidth=0, previousFocus=null;
  function applyScale(){if(baseWidth)image.style.width=`${baseWidth*scale}px`;}
  function zoom(factor){scale=Math.max(0.5,Math.min(5,scale*factor));applyScale();}
  document.querySelectorAll('.permit-preview-link').forEach(link=>link.addEventListener('click',event=>{
    if (event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); previousFocus=link; scale=1; baseWidth=0; image.removeAttribute('style'); image.src=link.href;
    dialog.showModal(); close.focus();
  }));
  image.addEventListener('load',()=>{if(!image.naturalWidth||!image.naturalHeight)return;const factor=Math.min((viewport.clientWidth-20)/image.naturalWidth,(viewport.clientHeight-20)/image.naturalHeight,1);baseWidth=Math.max(1,image.naturalWidth*factor);applyScale();});
  viewport.addEventListener('wheel',event=>{event.preventDefault();zoom(event.deltaY<0?1.15:1/1.15);},{passive:false});
  dialog.querySelector('[data-zoom="in"]').addEventListener('click',()=>zoom(1.2));
  dialog.querySelector('[data-zoom="out"]').addEventListener('click',()=>zoom(1/1.2));
  dialog.querySelector('[data-zoom="reset"]').addEventListener('click',()=>{scale=1;applyScale();});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{image.removeAttribute('src');if(previousFocus)previousFocus.focus();});
})();
