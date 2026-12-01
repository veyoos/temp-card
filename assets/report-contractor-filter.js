(() => {
  document.querySelectorAll('form').forEach(form => {
    const main=form.querySelector('.report-main-contractor');
    const sub=form.querySelector('.report-sub-contractor');
    if(!main || !sub)return;
    function update(){
      Array.from(sub.options).forEach(option=>{
        if(!option.value)return;
        const available=!!main.value && option.dataset.parent===main.value;
        option.hidden=!available; option.disabled=!available;
      });
      const selected=sub.selectedOptions[0];
      if(sub.value && (!selected || selected.disabled))sub.value='';
      sub.disabled=!main.value;
    }
    main.addEventListener('change',update); update();
  });
})();
