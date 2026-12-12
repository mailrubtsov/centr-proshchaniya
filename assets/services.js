(() => {
  for (const img of document.querySelectorAll('main img')) {
    const fallback = () => img.classList.add('is-unavailable');
    if (img.complete && !img.naturalWidth) fallback();
    else if (!img.complete) img.addEventListener('error', fallback, {once:true});
  }
  const groups = document.querySelector('.sv-filters');
  if (groups) {
    const buttons = [...groups.querySelectorAll('button')];
    const tiles = document.querySelectorAll('.sv-directory .sv-tile');
    function filter(key) {
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.group === key)));
      groups.nextElementSibling.classList.toggle('sv-transport', key === '3');
      for (const tile of tiles) {
        tile.hidden = key !== '0' && key !== tile.dataset.category && key !== tile.dataset.extra;
      }
    }
    for (const button of buttons) button.addEventListener('click', () => {
      filter(button.dataset.group);
      history.replaceState({...history.state, section:button.dataset.group}, '');
    });
    filter(buttons.find(b=>b.dataset.group===history.state?.section)?.dataset.group || '0');
    groups.hidden = false;
  }

  const note = document.querySelector('.sv-conversation');
  if (note) {
    const boxes = [...note.querySelectorAll('input')];
    const tools = note.querySelector('.sv-tools');
    const save = tools.querySelector('[data-save-list]');
    const message = note.querySelector('.sv-feedback');
    const selected = () => boxes.filter(box=>box.checked);
    function refresh() {
      const count = selected().length;
      save.firstChild.textContent = count ? 'Сохранить выбранные (' + count + ') ' : 'Сохранить все вопросы ';
      note.classList.toggle('has-selection', count > 0);
      message.textContent = '';
    }
    note.addEventListener('change',refresh);
    window.addEventListener('pageshow',refresh);
    refresh();
    save.addEventListener('click', () => {
      const list = selected().length ? selected() : boxes;
      const lines = [
        note.dataset.topic, note.querySelector('blockquote').textContent, '',
        ...list.map((box,i)=>(i+1) + '. ' + box.nextElementSibling.textContent),
        '', note.querySelector('.sv-paper-phone').textContent, location.origin + location.pathname
      ];
      const url = URL.createObjectURL(new Blob(['\uFEFF',lines.join('\n')], {type:'text/plain;charset=utf-8'}));
      const a = document.createElement('a');
      a.href = url;
      a.download = note.dataset.topic + ' — вопросы агенту.txt';
      note.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(url), 30000);
      message.textContent = 'Вопросов в файле — ' + list.length + '.';
    });
    tools.querySelector('[data-print-questions]').addEventListener('click',()=>{
      document.body.classList.add('print-questions');
      window.print();
    });
    window.addEventListener('afterprint',()=>document.body.classList.remove('print-questions'));
    tools.hidden = false;

    const items = [...document.querySelectorAll('.sv-bar a[href^="#"]')];
    const sections = items.map(a=>document.querySelector(a.hash));
    let frame, last;
    function track() {
      frame = 0;
      const index = sections.findLastIndex(section=>section.getBoundingClientRect().top <= innerHeight * .34);
      if (last === index) return;
      last = index;
      items.forEach((item,i)=>{
        if (index === i) item.setAttribute('aria-current','location');
        else item.removeAttribute('aria-current');
      });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(track); }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    schedule();
  }

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries=>{
    for (const item of entries) if (item.isIntersecting) {
      observer.unobserve(item.target);
      if (!item.target.closest(':target')) item.target.classList.add('sv-in');
    }
  },{rootMargin:'0px 0px -3%'});
  document.querySelectorAll('.sv-steps li,.sv-bill div,.sv-pad,.sv-tile,.sv-human img,.rate-line').forEach(el=>observer.observe(el));
})();
