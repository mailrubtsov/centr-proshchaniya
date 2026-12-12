(() => {
  document.querySelectorAll('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));
  document.querySelector('[data-copy]')?.addEventListener('click', async () => {
    const status = document.querySelector('[data-feedback]');
    const path = location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(path);
      status.textContent = 'Ссылка скопирована';
    } catch { status.textContent = path; }
  });
  const input = document.querySelector('.site-query input');
  if (input) {
    const items = [...document.querySelectorAll('[data-result]')];
    const search = () => {
      const term = input.value.trim();
      const directory=document.getElementById('search-atlas');
      if(directory){
        directory.hash=term?'find='+encodeURIComponent(term):'';
        directory.textContent=term?'Искать «'+term+'» в справочнике учреждений':'Поиск по всем учреждениям';
      }
      let total = 0;
      for (const item of items) {
        const words = item.querySelector('span').textContent + ' ' + item.dataset.result;
        item.hidden = term && !(window.cdpMatch ? cdpMatch(words, term) : words.toLowerCase().includes(term.toLowerCase()));
        if (!item.hidden) total++;
      }
      document.querySelector('#matches').textContent = total ? 'Найдено страниц · '+ total : 'Попробуйте другое название, город или более короткий запрос.';
    };
    input.addEventListener('input',search);
    window.addEventListener('pageshow',search);
    search();
  }
  // Передаём интерфейсу только тип действия, без номера, суммы и поисковой строки.
  document.addEventListener('click', event => {
    const a=event.target.closest('a,button');
    if (!a) return;
    const action = a.dataset.action || (a.getAttribute('href') === 'tel:+74951577629' ? 'agent' :
      a.matches('[data-print],#est-print') ? 'print' : a.matches('#est-copy,#share,[data-copy]') ? 'share' : '');
    if (action) window.dispatchEvent(new CustomEvent('cdp:interaction',{detail:{action}}));
  });
})();
