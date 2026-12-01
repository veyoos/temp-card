(() => {
  const form=document.querySelector('.form-panel form[enctype="multipart/form-data"]');
  if(!form)return;
  const radios=form.querySelectorAll('input[name="permit_type"]');
  const arat=document.getElementById('permit-arat'),manual=document.getElementById('permit-manual');
  if(!arat||!manual)return;
  const number=form.elements.namedItem('permit_request_number'),image=form.elements.namedItem('permit_image');
  const existing=manual.dataset.existing==='1';
  function update(){
    const selected=form.querySelector('input[name="permit_type"]:checked');
    const type=selected?selected.value:'';
    arat.hidden=type!=='arat'; manual.hidden=type!=='manual';
    number.required=type==='arat'; image.required=type==='manual'&&!existing;
    number.disabled=type!=='arat'; image.disabled=type!=='manual';
  }
  radios.forEach(radio=>radio.addEventListener('change',update));update();
})();
