(() => {
  const form = document.querySelector('.contractor-create');
  if (!form) return;
  const main = form.elements.namedItem('main_name');
  const list = document.getElementById('sub-contractor-suggestions');
  const entries = Array.from(list.options, option => ({name: option.value, main: option.dataset.main}));
  const normalize = value => value.trim().toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک');
  function refresh() {
    list.replaceChildren();
    const key = normalize(main.value);
    if (!key) return;
    entries.filter(item => normalize(item.main) === key).forEach(item => {
      const option=document.createElement('option'); option.value=item.name; list.appendChild(option);
    });
  }
  main.addEventListener('input',refresh); main.addEventListener('change',refresh); refresh();
})();
