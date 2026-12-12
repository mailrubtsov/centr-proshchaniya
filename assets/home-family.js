(() => {
  const section = document.querySelector('#first');
  if (!section?.querySelector('[data-situation]')) return;
  const get = selector => section.querySelector(selector);
  const status = get('.family-status');
  const current = () => get('[data-situation]:not([hidden])');
  const title = () => 'Первые шаги · ' + current().querySelector('ol').getAttribute('aria-label');
  const link = () => current().querySelector('.link-arrow').href;

  const buttons = section.querySelectorAll('button[aria-controls]');
  buttons.forEach(button => button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-controls');
    buttons.forEach(item => {
      const name = item.getAttribute('aria-controls');
      item.setAttribute('aria-pressed', String(selected === name));
      document.getElementById(name).hidden = selected !== name;
    });
  }));
  get('#print-guide').addEventListener('click', () => window.print());
  get('.family-fallback').hidden = true;
  get('.choices').hidden = false;
  get('#print-guide').hidden = false;
  get('.choices').addEventListener('click', () => { status.textContent = ''; });

  const share = get('[data-share-steps]');
  share.hidden = false;
  if (!navigator.share) share.lastChild.textContent = 'Скопировать ссылку';
  share.addEventListener('click', async () => {
    const url = link();
    try {
      if (navigator.share) return await navigator.share({ title: title(), url });
      await navigator.clipboard.writeText(url);
      if (url === link()) status.textContent = 'Ссылка на памятку скопирована.';
    } catch (error) {
      if (error.name !== 'AbortError' && url === link()) window.prompt('Скопируйте ссылку на памятку', url);
    }
  });

  const save = get('[data-save-steps]');
  save.hidden = false;
  save.addEventListener('click', () => {
    const steps = [...current().querySelectorAll('li')].map((li, i) =>
      (i + 1) + '. ' + li.querySelector('h3').textContent + '\n' + li.querySelector('p').textContent);
    const text = [title(), get('.urgent').textContent, ...steps, current().querySelector('.family-later p').textContent,
      'Полная памятка\n' + link(), get('.on-paper').textContent].join('\n\n');
    const file = new Blob(['\uFEFF', text], {type:'text/plain;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = title().replace(' · ', ' — ') + '.txt';
    section.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
})();
