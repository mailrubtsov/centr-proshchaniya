(() => {
  const root = document.querySelector('.estimate');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const variants = [...root.querySelectorAll('.est-switch button')];
  const feedback = get('.est-feedback');
  const fallback = get('textarea');
  const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const price = cents => rubles.format(cents / 100) + ' ₽';

  // Пустая цена всегда остаётся неизвестной. Подсчёт ведём в копейках.
  function parseAmount(value) {
    const raw = value.trim();
    if (!raw) return null;
    const match = /^(\d{1,9}|\d{1,3}(?:[ \u00A0\u202F]\d{3}){1,2})(?:[,.](\d{1,2}))?\s*₽?$/.exec(raw);
    if (!match) return NaN;
    return Number(match[1].replace(/\s/g, '')) * 100 + Number((match[2] || '').padEnd(2, '0'));
  }

  let current;
  let shareText;
  function refresh() {
    fallback.hidden = true;
    feedback.textContent = '';
    get('.est-parts').replaceChildren();
    const lines = ['Смета расходов · ' + current.querySelector('h2').textContent];
    let total = 0, known = 0, unknown = 0, errors = 0;
    for (const group of current.querySelectorAll('.est-group')) {
      const title = group.querySelector('h3 b').textContent;
      const entries = [];
      let subtotal = 0, counted = 0;
      for (const row of group.querySelectorAll('.est-row')) {
        const input = row.querySelector('.est-cost input');
        const selected = row.querySelector('input[type=checkbox]').checked;
        const amount = selected ? parseAmount(input.value) : null;
        const invalid = Number.isNaN(amount);
        row.classList.toggle('est-skipped', !selected);
        input.disabled = !selected;
        input.setAttribute('aria-invalid', String(invalid));
        row.querySelector('small').hidden = !invalid;
        if (!selected) continue;
        const label = row.querySelector('label span').textContent;
        const value = invalid ? 'Проверьте сумму' : amount === null ? 'Уточнить' : price(amount);
        row.dataset.print = value;
        entries.push(label + ' — ' + value);
        if (invalid) errors++;
        else if (amount === null) unknown++;
        else {
          subtotal += amount;
          counted++;
        }
      }
      group.classList.toggle('est-empty', !entries.length);
      if (!entries.length) continue;
      total += subtotal;
      known += counted;
      lines.push('', title, ...entries);
      const item = document.createElement('p');
      const amount = document.createElement('span');
      amount.textContent = counted ? price(subtotal) : '—';
      item.append(title, amount);
      get('.est-parts').append(item);
    }
    const sum = known ? price(total) : '—';
    const status = errors ? 'Есть ошибки в суммах. Проверьте выделенные поля.'
      : unknown ? 'Осталось уточнить ' + unknown + ' из ' + (unknown + known)
      : known ? 'Все выбранные суммы учтены' : 'Выберите нужные пункты';
    get('.est-sum').textContent = sum;
    get('.est-count').textContent = status;
    const ready = !errors && known + unknown > 0;
    get('#est-copy').disabled = get('#est-print').disabled = !ready;
    shareText = lines.concat('', 'Сумма по известным ценам — ' + sum, status, get('.est-note').textContent).join('\n');
  }

  function show(button) {
    current = document.getElementById(button.getAttribute('aria-controls'));
    for (const option of variants) {
      option.setAttribute('aria-pressed', String(option === button));
      document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button;
    }
    refresh();
  }

  const requested = new URLSearchParams(location.search).get('type');
  show(variants.find(option => option.dataset.type === requested) || variants[0]);
  get('.est-switch').hidden = get('.est-calculation').hidden = get('.est-jump').hidden = false;
  variants.forEach(button => button.addEventListener('click', () => {
    show(button);
    const url = new URL(location.href);
    url.searchParams.set('type', button.dataset.type);
    url.hash = '';
    history.replaceState(history.state, '', url);
  }));
  root.addEventListener('input', refresh);
  window.addEventListener('pageshow', refresh);
  get('#est-print').addEventListener('click', () => window.print());
  get('#est-copy').addEventListener('click', async () => {
    const snapshot = shareText;
    try {
      await navigator.clipboard.writeText(snapshot);
      if (snapshot === shareText) feedback.textContent = 'Смета скопирована';
    } catch {
      if (snapshot !== shareText) return;
      feedback.textContent = 'Скопируйте выделенный текст вручную.';
      fallback.value = snapshot;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  });
  root.classList.add('est-active');
})();
