(async () => {
  const block = document.getElementById('directory-home');
  if (!block) return;
  const find = s => block.querySelector(s);
  const input = find('input');
  const results = find('#ha-matches');
  const areas = [...block.querySelectorAll('[data-area]')];
  const cats = [...block.querySelectorAll('[data-kind]')];
  const points = block.querySelectorAll('.ha-dots circle');
  const list = find('.ha-actions .link-arrow');
  const map = find('.ha-actions .btn');
  if ('IntersectionObserver' in window) await new Promise(resolve=>{
    const obs=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){ obs.disconnect(); resolve(); }
    },{rootMargin:'700px'});
    obs.observe(block);
  });
  let rows;
  try {
    const response = await fetch('assets/atlas.json?v=10');
    if (!response.ok) return;
    rows = await response.json();
  } catch { return; }
  let dotIndex = 0;
  const items = rows.map(p => ({...p,dot:p.lat?points[dotIndex++]:null,
    query:[p.name,p.address,p.city,p.tags,p.slug].join(' ')}));
  let city = '', area = '', custom = false;
  function show() {
    const term = input.value.trim().toLowerCase();
    const priority = city && city !== 'Москва' && city !== 'Московская область';
    const local = p => priority && p.city === city;
    const matches = items.filter(p => {
      const match = (!area || area === p.region) && (!term || (window.cdpMatch ?
        window.cdpMatch(p.query,term) : p.query.toLowerCase().includes(term)));
      p.dot?.classList.toggle('ha-faint', !match);
      return match;
    });
    if (priority) matches.sort((a,b) => Number(local(b))-Number(local(a)));
    for (const button of areas) button.setAttribute('aria-pressed',String(button.dataset.area === area));
    const filter = custom ? 'area=' + (area || 'all') : '';
    list.search = filter;
    map.search = 'view=map' + (filter ? '&' + filter : '');
    list.hash = map.hash = term ? 'find='+encodeURIComponent(input.value.trim()) : '';
    list.firstChild.textContent = term ? 'Все результаты ' : 'Весь список ';
    map.querySelector('span').textContent = term ? 'Результаты на карте' : 'Открыть карту';
    find('.ha-cats').hidden = !!term;
    if (!term) for (const link of cats) {
      link.search = filter;
      link.querySelector('span').textContent = matches.filter(p=>p.kind === link.dataset.kind).length;
    }
    const note = !priority ? '' : matches.some(local) ? 'Сначала по городу «'+city+'»' :
      'В городе «'+city+'» совпадений пока нет. Показываем область.';
    find('.ha-status').textContent = matches.length ?
      [term && 'Найдено · '+matches.length, note].filter(Boolean).join('. ') :
      'Совпадений нет. Измените запрос' + (area ? ' или выберите «Все».' : '.');
    results.hidden = !term || !matches.length;
    results.replaceChildren();
    if (results.hidden) return;
    for (const p of matches.slice(0,20)) {
      const link = document.createElement('a');
      link.href = list.pathname + p.path;
      link.textContent = p.name;
      const address = document.createElement('small');
      address.textContent = p.address;
      link.append(address);
      results.append(link);
    }
    results.scrollTop = 0;
  }
  function useCity(value) {
    custom = false;
    city = value || '';
    area = !city ? '' : city === 'Москва' ? 'msk' : 'mo';
    show();
  }
  for (const button of areas) button.addEventListener('click', () => {
    custom = true;
    city = '';
    area = button.dataset.area;
    show();
  });
  input.addEventListener('input',show);
  block.addEventListener('keydown',e => {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      show();
      input.focus();
    }
    if (results.hidden) return;
    const el = e.target;
    if (el === input && e.key === 'Enter') {
      e.preventDefault();
      results.firstElementChild.focus();
    }
    if (el !== input && !results.contains(el)) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.key === 'ArrowDown') (el === input ? results.firstElementChild : el.nextElementSibling)?.focus();
      else (el.previousElementSibling?.closest('a') || input).focus();
    }
  });
  document.addEventListener('citychange',e=>useCity(e.detail));
  let initial = '';
  try { initial = localStorage.getItem('cdp:city'); } catch {}
  useCity(initial);
  find('.ha-controls').hidden = false;
})();
