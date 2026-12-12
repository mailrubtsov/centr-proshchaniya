(() => {
  const prompt = document.getElementById('city-prompt');
  const dialog = document.getElementById('city-dialog');
  const search = document.getElementById('city-search');
  const list = document.getElementById('city-list');
  const empty = document.getElementById('city-empty');
  const other = document.getElementById('city-other');
  const openers = document.querySelectorAll('[data-city-open]');
  const area = 'Московская область';
  const cities = [
    'Москва', 'Мытищи', 'Апрелевка', 'Балашиха', 'Белоозёрский', 'Бронницы',
    'Верея', 'Видное', 'Волоколамск', 'Воскресенск', 'Высоковск', 'Голицыно',
    'Дедовск', 'Дзержинский', 'Дмитров', 'Долгопрудный', 'Домодедово', 'Дрезна',
    'Дубна', 'Егорьевск', 'Жуковский', 'Зарайск', 'Звенигород', 'Ивантеевка',
    'Истра', 'Кашира', 'Клин', 'Коломна', 'Королёв', 'Котельники', 'Красноармейск',
    'Красногорск', 'Краснозаводск', 'Краснознаменск', 'Кубинка', 'Куровское',
    'Ликино-Дулёво', 'Лобня', 'Лосино-Петровский', 'Луховицы', 'Лыткарино',
    'Люберцы', 'Можайск', 'Наро-Фоминск', 'Ногинск', 'Одинцово', 'Озёры',
    'Орехово-Зуево', 'Павловский Посад', 'Пересвет', 'Подольск', 'Протвино',
    'Пушкино', 'Пущино', 'Раменское', 'Реутов', 'Рошаль', 'Руза', 'Сергиев Посад',
    'Серпухов', 'Солнечногорск', 'Старая Купавна', 'Ступино', 'Талдом', 'Фрязино',
    'Химки', 'Хотьково', 'Черноголовка', 'Чехов', 'Шатура', 'Щёлково',
    'Электрогорск', 'Электросталь', 'Электроугли', 'Яхрома'
  ];

  // При запрете хранения данных выбор продолжает работать до перезагрузки.
  const cityKey = 'cdp:city';
  const promptKey = 'cdp:city-prompt';
  const promptEvents = new AbortController();
  let saved, skipped;
  try { saved = localStorage.getItem(cityKey); } catch {}
  try { skipped = sessionStorage.getItem(promptKey); } catch {}
  let current = cities.includes(saved) || saved === area ? saved : null;

  function updateLabels() {
    document.querySelectorAll('[data-city-name]').forEach(label => {
      label.textContent = current || cities[0];
      label.closest('button').setAttribute('aria-label', 'Выбрать город, ' + label.textContent);
    });
  }
  updateLabels();

  function dismiss() {
    if (skipped) return;
    skipped = true;
    promptEvents.abort();
    const hadFocus = prompt.contains(document.activeElement);
    prompt.hidden = true;
    if (hadFocus) {
      const visible = Array.from(openers).find(button => button.getClientRects().length);
      visible?.focus({ preventScroll: true });
    }
    try { sessionStorage.setItem(promptKey, '1'); } catch {}
  }

  function select(city) {
    current = city;
    try { localStorage.setItem(cityKey, current); } catch {}
    updateLabels();
    document.dispatchEvent(new CustomEvent("citychange", {detail: current}));
    dismiss();
    dialog.close();
  }

  function normalize(value) {
    return value.toLowerCase().replace(/ё/g, 'е').replace(/[\s‐‑–—-]+/g, '');
  }

  function render() {
    const query = normalize(search.value);
    const results = cities.filter(city => normalize(city).includes(query));
    if (results.includes(current)) results.unshift(...results.splice(results.indexOf(current), 1));
    const buttons = results.map(city => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = city;
      if (city === current) button.setAttribute('aria-current', 'true');
      button.addEventListener('click', () => select(city));
      return button;
    });
    list.replaceChildren(...buttons);
    list.scrollTop = 0;
    empty.hidden = results.length > 0;
    other.setAttribute('aria-current', String(current === area));
  }

  openers.forEach(button => button.addEventListener('click', () => {
    dismiss();
    button.closest('dialog[open]')?.close();
    search.value = '';
    render();
    dialog.showModal();
    search.focus({ preventScroll: true });
  }));
  other.addEventListener('click', () => select(area));
  search.addEventListener('input', render);
  search.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      (list.firstElementChild || other).focus();
    }
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      if (list.childElementCount === 1) list.firstElementChild.click();
    }
  });

  if (current || skipped) return;
  const { signal } = promptEvents;
  const menuOpen = '.mast .nav-trigger[aria-expanded="true"], .menu[aria-expanded="true"], dialog[open]';
  setTimeout(() => {
    if (skipped || window.scrollY > 0 || document.querySelector(menuOpen)) return;
    prompt.hidden = false;
    try { sessionStorage.setItem(promptKey, '1'); } catch {}
  }, 2600);

  prompt.querySelector('[data-city-yes]').addEventListener('click', () => select(cities[0]), { signal });
  prompt.querySelector('[data-city-dismiss]').addEventListener('click', dismiss, { signal });
  window.addEventListener('scroll', dismiss, { passive: true, signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !prompt.hidden) dismiss();
  }, { signal });
  document.addEventListener('pointerdown', event => {
    if (!prompt.contains(event.target)) dismiss();
  }, { signal });
  document.addEventListener('focusin', event => {
    if (!prompt.hidden && event.target !== document.body && !prompt.contains(event.target)
        && !event.target.closest('[data-city-open]')) dismiss();
  }, { signal });
  document.querySelectorAll('.mast .nav-trigger, .menu').forEach(button => {
    button.addEventListener('pointerenter', () => {
      if (!prompt.hidden) dismiss();
    }, { signal });
    button.addEventListener('click', dismiss, { signal });
  });
})();
