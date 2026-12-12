// Карточки ведут в существующие категории. Счётчик отражает текущую базу сайта.
const drawings = {
  morgue: 'M6 41h36M10 41V14h28v27M15 14V8h18v6M20 41V30h8v11M24 18v8m-4-4h8M14 30h2m16 0h2',
  crematory: 'M9 42h30M16 42V31h16v11M24 31C8 27 16 16 24 5c0 11 15 13 8 22-2 2-5 4-8 4Zm0 0c-6-4-2-9 0-13 3 5 7 9 0 13ZM16 36h16',
  cemetery: 'M4 42h40M23 42V17a9 9 0 0 1 18 0v25M28 22h8m-8 5h8M12 42V20m0 14C0 33 8 9 12 4c4 5 12 29 0 30Zm0-6 4-5',
  temple: 'M6 43h36M11 43V26h26v17M15 26v-5h18v5M24 9c-1 5-11 5-8 12h16c3-7-7-7-8-12zm0-6v7m-3-4h6M20 43v-7q0-3 4-5 4 2 4 5v7',
  hall: 'M5 42h38M9 42V22a15 15 0 0 1 30 0v20M14 42V22a10 10 0 0 1 20 0v20M18 42v-9h12v9m-15-9h18M24 33v-6m0 2q-6 0-6-6 6 0 6 6zm0-2q0-6 6-6 0 6-6 6z',
  columbarium: 'M5 42h38M8 42V13h32v29M5 13h38l-4-6H9l-4 6zm3 14h32M24 13v29M14 20h4m12 0h4M14 34h4m12 0h4'
};
const emblem = key => `<svg class="kb-emblem" aria-hidden="true" viewBox="0 0 48 48"><path d="${drawings[key] || 'M24 44S9 29 9 19a15 15 0 0 1 30 0c0 10-15 25-15 25ZM29 19a5 5 0 1 0-10 0 5 5 0 1 0 10 0Z'}"/></svg>`;

export function knowledgeHub({intro,link,call,types,atlas,guides,places,articles}) {
  const count = key => places.filter(p=>p.type===key).length;
  const reading = [
    ['#first','Первые шаги'], ['#documents','Какие документы подготовить'],
    [guides+'v-morg/','Что взять с собой в морг'], ['#budget','Как проверить смету'],
    ['#allowance','Пособие на погребение'], [guides+'podderzhka/','Как поддержать близких']
  ];
  return `<div class="kb-hero">${intro('Москва и Московская область','База знаний <em>для семьи</em>',
    'Здесь можно найти телефон учреждения, подготовиться к поездке или открыть памятку для близких.',
    'memory',link('pervye-shagi/','Если умер близкий','btn')+link(atlas,'Найти адрес','under')+link('poisk/','Поиск по сайту','under'))}</div>
    <section class="paper block"><div class="wrap">
      <div class="kb-heading"><div><p class="kicker">Справочник</p><h2>Адреса <em>и карта</em></h2></div>
        ${link(atlas+'?view=map','Открыть карту','under')}</div>
      <div class="kb-list">
        ${Object.entries(types).map(([key,[id,label]])=>link(atlas+id+'/',
          emblem(key)+'<span>'+label+'</span><small><span class="kb-sr">Карточек в справочнике </span>'+count(key)+'</small>')).join('')}
      </div>
      <p class="caption">Число рядом с названием показывает, сколько карточек есть в справочнике. Перед поездкой уточните часы приёма и нужный вход у сотрудников учреждения.</p>
    </div></section>
    <section class="wrap block kb-guides">
      <div class="kb-visual"><img src="../assets/service-documents.webp" width="960" height="780" alt="" loading="lazy"></div>
      <div><p class="kicker">Пошаговые инструкции</p><h2>Памятки <em>для семьи</em></h2>
      <div class="links">${reading.map(([url,label])=>link(url,label)).join('')}</div>
      ${link(guides,'Все памятки ('+articles.length+')','under')}</div>
    </section>
    <aside class="kb-support"><div class="wrap block"><div><p class="kicker">Помощь агентства · 24/7</p>
    <h2>Трудно понять, <em>с чего начать?</em></h2><p>Расскажите, что уже известно. Вместе определим ближайший шаг.</p></div>
    ${call('Поговорить с агентом')}</div></aside>`;
}
