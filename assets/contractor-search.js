(() => {
  const main = document.querySelector('select[name="main_contractor_id"]');
  const sub = document.querySelector('select[name="contractor_id"]');
  if (!main || !sub) return;
  const normalize = value => value.trim().toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[۰-۹٠-٩]/g, char => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(char) % 10));
  function updateSub(clearInvalid = true) {
    Array.from(sub.options).forEach(option => {
      if (!option.value) return;
      const eligible = !!main.value && option.dataset.parent === main.value;
      option.disabled = !eligible; option.hidden = !eligible;
    });
    sub.disabled = !main.value;
    const selected = sub.selectedOptions[0];
    if (clearInvalid && sub.value && (!selected || selected.disabled)) {
      sub.value = '';
      sub.dispatchEvent(new Event('change', {bubbles:true}));
    }
  }
  function attach(select) {
    const picker = select.closest('.contractor-picker');
    const search = picker.querySelector('.contractor-search');
    const status = picker.querySelector('.contractor-search-status');
    const add = picker.querySelector('.contractor-add');
    const addStatus = picker.querySelector('.contractor-add-status');
    let expanded = false;
    const options = () => Array.from(select.options).filter(option => option.value !== '' && !option.disabled);
    function filter() {
      const query = normalize(search.value); let count = 0;
      options().forEach(option => { const match = normalize(option.textContent).includes(query); option.hidden = !match; if (match) count++; });
      status.textContent = count ? `${count} پیمانکار یافت شد` : 'پیمانکاری یافت نشد.';
      if(add) { const exact=options().some(option=>normalize(option.textContent)===query); add.hidden=!(query && main.value && !exact); addStatus.textContent=''; }
    }
    function open() {
      if (select.disabled) return;
      expanded = true; search.hidden = false; status.hidden = false; select.size = 6; filter(); search.focus();
    }
    function close(focusSelect = false) {
      if (!expanded) return;
      expanded = false; search.hidden = true; status.hidden = true; search.value = ''; if(add) add.hidden=true;
      options().forEach(option => { option.hidden = false; });
      select.removeAttribute('size'); if (focusSelect && !select.disabled) select.focus();
    }
    if (add) add.addEventListener('click', async () => {
      const parent=main.value, name=search.value.trim();
      if (!parent || !name || add.disabled) return;
      const form=select.form, token=form.querySelector('input[name="csrf"]');
      if (!token) { addStatus.textContent='درخواست معتبر نیست؛ صفحه را تازه کنید.'; return; }
      add.disabled=true; addStatus.textContent='در حال افزودن...';
      try {
        const data=new URLSearchParams({action:'inline_contractor',csrf:token.value,parent_id:parent,name});
        const response=await fetch('index.php?page=form',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8','Accept':'application/json'},body:data});
        const result=await response.json();
        if (!response.ok || !result.ok) throw new Error(result.error || 'ثبت پیمانکار ناموفق بود.');
        let option=Array.from(select.options).find(item=>item.value===String(result.id));
        if(!option){option=document.createElement('option');option.value=String(result.id);option.textContent=result.name;option.dataset.parent=String(result.parent_id);select.appendChild(option);}
        updateSub();
        if(main.value===parent){select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));select.focus();addStatus.textContent=result.created?'پیمانکار فرعی اضافه و انتخاب شد.':'پیمانکار موجود انتخاب شد.';}
        else {addStatus.textContent='پیمانکار به پیمانکار اصلی قبلی اضافه شد؛ برای انتخاب، آن پیمانکار اصلی را دوباره انتخاب کنید.';}
      } catch(error) { addStatus.textContent=error.message || 'ثبت پیمانکار ناموفق بود.'; }
      finally {add.disabled=false;}
    });
    select.addEventListener('pointerdown', event => { if (!expanded) {event.preventDefault(); open();} });
    select.addEventListener('keydown', event => {
      if (!expanded && ['Enter',' ','ArrowDown'].includes(event.key)) {event.preventDefault();open();}
      else if (expanded && event.key === 'Escape') {event.preventDefault();close(true);}
    });
    select.addEventListener('change', () => close());
    search.addEventListener('input', filter);
    search.addEventListener('keydown', event => {
      if (event.key === 'Escape') {event.preventDefault();close(true);}
      else if (event.key === 'ArrowDown') {event.preventDefault();select.focus();}
      else if (event.key === 'Enter') {
        event.preventDefault();const match=options().find(option=>!option.hidden);
        if (match) {select.value=match.value;select.dispatchEvent(new Event('change',{bubbles:true}));select.focus();}
      }
    });
    document.addEventListener('pointerdown', event => {if(expanded && !picker.contains(event.target))close();});
  }
  attach(main); attach(sub); updateSub();
  main.addEventListener('change', () => updateSub());
})();
