const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
const stages = [
  {
    label: 'Звонок',
    icon: 'M15 5 7 9C3 20 26 45 38 41l5-8-11-7-5 5Q20 27 16 20l5-5Z M29 6q12 1 13 13 M29 13q5 1 6 6',
    title: 'Что важно сегодня',
    text: 'Скажите, где вы сейчас и что уже удалось сделать. Агент объяснит ближайший шаг и подскажет, с какими решениями можно подождать.',
    link: ['Первые действия', 'pervye-shagi/']
  },
  {
    label: 'Встреча',
    icon: 'M4 23 24 6l20 17M9 19v22h30V19M19 41V26h10v15M24 13v5',
    title: 'Что поручить агенту',
    text: 'На встрече дома или в офисе обсудите, как вы хотели бы проститься. Выберите, что организуете сами и в чём нужна помощь.',
    link: ['Задачи агента', 'uslugi/agent/']
  },
  {
    label: 'Смета',
    icon: 'M10 5h28v38l-7-4-7 4-7-4-7 4ZM16 14h10m5 0h1M16 21h10m5 0h1M16 29h16',
    title: 'Из чего сложится сумма',
    text: 'Сверьте с агентом стоимость каждой услуги и выбранных принадлежностей. Уточните, что вы будете оплачивать отдельно на месте.',
    link: ['Подготовить смету', 'smeta/']
  },
  {
    label: 'Документы',
    icon: 'M14 5h17l8 8v24H14ZM31 5v8h8M9 11v32h25M20 20h12M20 26h8',
    title: 'Кто получит документы',
    text: 'Вместе с агентом составьте список документов. Уточните, где понадобятся оригиналы, куда нужно приехать лично и что можно поручить агенту.',
    link: ['Помощь с документами', 'uslugi/dokumenty/']
  },
  {
    label: 'Подготовка',
    icon: 'M6 10h36v31H6ZM6 19h36M15 5v10M33 5v10M17 29l5 5 10-10',
    title: 'Время и место встречи',
    text: 'После подтверждения времени прощания проверьте маршрут и количество мест в транспорте. Передайте близким адрес, время и ориентир у входа.',
    link: ['Транспорт для гостей', 'baza-znaniy/pamyatki/transport-gostey/']
  },
  {
    label: 'Прощание',
    icon: 'M24 18C16 16 20 10 25 3c-1 6 9 10-1 15ZM24 18v5M16 23h16v18H16ZM16 28q4-3 8 0t8 0M9 41h30',
    title: 'Как пройдёт церемония',
    text: 'Обсудите с ведущим или родными порядок прощания. Если хочется сказать несколько слов, можно вспомнить один момент, который вам особенно дорог.',
    link: ['Как подобрать слова', 'baza-znaniy/pamyatki/slova-proshchaniya/']
  }
];

const proofs = [
  ['Мытищи, ул. Матросова, 13', 'Время встречи в офисе можно согласовать по телефону.', 'Как добраться', 'kontakty/'],
  ['Смета по пунктам', 'До встречи можно отметить нужные услуги и распечатать список расходов.', 'Составить список', 'smeta/'],
  ['Отзывы о центре', 'Посмотрите фотографии и прочитайте, что пишут о центре на Яндекс Картах.', 'Открыть Яндекс Карты', 'https://yandex.ru/maps/org/tsentr_dostoynogo_proshchaniya/50511127882/']
];

export const care = `
<section class="care-agent" id="about" aria-labelledby="care-talk">
  <div class="wrap">
    <figure data-reveal="photo">
      <img src="assets/agency.webp" loading="lazy" decoding="async" alt="Сотрудники агентства с венком из белых цветов" width="900" height="1200">
    </figure>
    <div>
      <p class="kicker">Персональный агент · 24/7</p>
      <h2 id="care-talk" data-reveal>С чего начать <em>разговор?</em></h2>
      <blockquote>«Я пока не знаю, что делать дальше. Подскажите, пожалуйста, с чего начать?»</blockquote>
      <p>Этих слов достаточно. Агент задаст несколько вопросов и объяснит, что важно сделать сейчас. Если понадобится помощь, можно договориться о встрече в офисе или у вас дома.</p>
      <div class="care-actions">
        <a class="btn" href="tel:+74951577629" data-action="agent"><svg aria-hidden="true"><use href="#phone"/></svg> Позвонить агенту</a>
        <a class="link-arrow" href="#care-trust">Офис и отзывы ${arrow}</a>
      </div>
    </div>
  </div>
</section>
<div class="paper care-guide">
  <section class="wrap" aria-labelledby="care-process">
    <p class="kicker">Организация прощания</p>
    <h2 id="care-process" data-reveal>От звонка <em>до прощания</em></h2>
    <div class="care-tabs" role="tablist" aria-label="Этапы организации прощания" hidden>
      ${stages.map(({label, icon}, i) => `<button type="button" role="tab" id="care-tab-${i}" aria-controls="care-panel-${i}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${icon}"/></svg>${label}</button>`).join('')}
    </div>
    ${stages.map(({title,text,link}, i) => `<div class="care-panel" id="care-panel-${i}">
      <h3><span>0${i + 1}</span> ${title}</h3>
      <div><p>${text}</p><a class="link-arrow" href="${link[1]}">${link[0]} ${arrow}</a></div>
    </div>`).join('')}
  </section>
  <section class="wrap care-trust" aria-labelledby="care-trust">
    <h2 id="care-trust" data-reveal>Почему нам <em>доверяют</em></h2>
    <div>${proofs.map(([heading, text, label, href]) => `<div>
      <h3>${heading}</h3><p>${text}</p>
      <a class="link-arrow" href="${href}"${href.startsWith('https:') ? ' target="_blank" rel="noopener"' : ''}>${label} ${arrow}</a>
    </div>`).join('')}</div>
  </section>
</div>`;
