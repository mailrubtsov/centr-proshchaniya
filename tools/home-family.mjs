const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const drawing = id => `<img src="assets/step-${id}.svg" alt="" width="96" height="96" loading="lazy">`;
const guide = (articles, slug) => {
  const item = articles.find(a => a.path.endsWith('/' + slug));
  if (!item) throw new Error('Нет памятки ' + slug);
  return item;
};

const situations = [
  ['home', 'doma', 'Дома', [
    ['Позвоните <a href="tel:112">112</a>', 'Назовите адрес, подъезд и этаж. Расскажите, что произошло, реагирует ли человек и как он дышит.'],
    ['Оставайтесь на связи', 'Включите громкую связь и следуйте указаниям диспетчера. Попросите кого-нибудь встретить бригаду.'],
    ['Подготовьте документы', 'Когда врач подтвердит смерть, найдите паспорт и полис близкого, если они под рукой.'],
    ['Узнайте адрес морга', 'Спросите, куда перевезут близкого и когда можно получить медицинское свидетельство.']
  ], 'Выбрать зал, цветы и транспорт для гостей можно позже.'],
  ['hospital', 'v-bolnice', 'В больнице', [
    ['Проверьте звонок', 'Если номер незнакомый, перезвоните в справочную по номеру с сайта больницы.'],
    ['Запишите контакты', 'Уточните имя сотрудника, название отделения и телефон морга.'],
    ['Спросите о вещах', 'Узнайте, где забрать документы и личные вещи близкого и что взять с собой.'],
    ['Позвоните в морг', 'Спросите, кто и когда может получить медицинское свидетельство и привезти одежду.']
  ], 'Время прощания можно сообщить семье, когда согласуете дату выдачи и место встречи.'],
  ['other', 'v-drugom-gorode', 'В другом городе', [
    ['Уточните сведения', 'Перезвоните по официальному номеру больницы или отдела полиции. Узнайте, где сейчас близкий.'],
    ['Спросите о поездке', 'Уточните, нужно ли приехать лично и что может сделать родственник на месте.'],
    ['Узнайте о документах', 'Спросите, кто получит медицинское свидетельство и подано ли заявление о смерти.'],
    ['Обсудите маршрут', 'Решите с семьёй, где собраться. При перевозке согласуйте выдачу и приём в обоих городах.']
  ], 'Билеты лучше купить, когда будут известны время выдачи и маршрут.'],
  ['public', 'v-obshchestvennom-meste', 'В общественном месте', [
    ['Если вы рядом', 'Позвоните <a href="tel:112">112</a>. Назовите адрес или ориентир, опишите состояние человека и его дыхание.'],
    ['Помогите бригаде', 'Следуйте указаниям диспетчера. Попросите кого-нибудь встретить бригаду и показать дорогу.'],
    ['Если вам сообщили', 'Уточните, кто с вами связался. Перезвоните по официальному номеру учреждения.'],
    ['Перед поездкой', 'Спросите, нужно ли приехать, какие документы взять и кто вас встретит.']
  ], 'Организационные вопросы можно обсудить позже. Если вам нужно ехать, попросите близкого человека быть рядом.']
];

export function firstSteps(articles) {
  const images = ['call','notes','docs','care'];
  return `<section class="paper chapter" id="first" aria-labelledby="first-title">
    <div class="wrap">
      <p class="kicker" data-reveal>Первые шаги</p>
      <h2 id="first-title" data-reveal>Если умер <em>близкий человек</em></h2>
      <p class="urgent">Если человек не реагирует, сразу звоните <a href="tel:112">112</a>. Следуйте указаниям диспетчера.</p>
      <div class="choices" role="group" aria-label="Где это произошло" hidden>
        ${situations.map(([id,,name], i) => `<button aria-pressed="${!i}" aria-controls="steps-${id}">${name}</button>`).join('')}
      </div>
      <div class="family-fallback">${situations.map(([,slug,name]) => `<a href="${guide(articles,slug).path}/">${name}</a>`).join('')}</div>
      <div class="timeline" aria-live="polite">
        <i data-reveal="line" aria-hidden="true"></i>
        ${situations.map(([id,slug,name,steps,later], i) => `<div id="steps-${id}" data-situation${i ? ' hidden' : ''}>
          <ol aria-label="${name}">${steps.map(([title,text], n) => `<li data-reveal style="--order:${n}">${drawing(images[n])}<div><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ol>
          <div class="family-later"><p><strong>Что можно отложить</strong> ${later}</p>
            <a class="link-arrow" href="${guide(articles,slug).path}/">Открыть памятку ${icon('arrow')}</a>
          </div>
        </div>`).join('')}
      </div>
      <div class="guide-foot">
        <a href="baza-znaniy/adresa/">${icon('pin')} Найти учреждение</a>
        <button data-save-steps hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Сохранить шаги</button>
        <button data-share-steps hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/></svg>Поделиться</button>
        <button id="print-guide" hidden>${icon('print')} Распечатать</button>
      </div>
      <p class="family-status" role="status"></p>
      <p class="on-paper">Ритуальное агентство «Центр Достойного Прощания» · +7 (495) 157-76-29 · Круглосуточно</p>
    </div>
  </section>`;
}

const art = {
  route: 'M12 39 34 31 62 39 84 31V77L62 85 34 77 12 85ZM34 31V77M62 63V85M50 28A18 18 0 1 1 86 28Q86 40 68 59Q50 40 50 28ZM61 28a7 7 0 1 0 14 0 7 7 0 0 0-14 0M18 45l10-4m-10 9 10-4m-10 9 10-4M19 72Q24 62 38 65T57 61M69 73l9-4m-9 9 9-4',
  hall: 'M8 80H88M13 75H83M18 70H78M22 70V34A26 26 0 0 1 74 34V70M27 70V34A21 21 0 0 1 69 34V70M22 35H74M48 13V35M33 20L48 35 63 20M38 68V55H58V68M38 59H58M48 55V44M48 51Q36 51 35 43Q47 43 48 51ZM48 48Q57 48 59 40Q51 40 48 48ZM17 36H31M65 36H79M18 39H30M66 39H78',
  bloom: 'M45 87Q57 58 47 40M47 40C32 45 9 12 21 18Q41 22 47 40ZM47 40C60 43 74 18 68 14Q46 20 47 40ZM29 20Q30 8 40 17Q48 1 53 17Q63 10 62 16M38 22Q46 32 47 40M56 23Q50 30 47 40M49 73Q83 64 83 32Q53 49 49 73ZM49 73Q65 57 77 41M50 81Q24 80 13 44Q39 50 50 81ZM20 52Q43 69 50 81M38 40Q42 47 54 41'
};
const topics = [
  ['docs','registraciya','Документы','Как зарегистрировать смерть'],
  ['route','v-morg','Поездка в морг','Что взять с собой и о чём спросить'],
  ['notes','vybor','Способ погребения','Захоронение или кремация'],
  ['hall','zal','Место прощания','Как выбрать зал для церемонии'],
  ['bloom','cvety','Цветы','Что принести на прощание'],
  ['care','podderzhka','Поддержка близких','Что сказать и чем помочь']
];
export function familyLibrary(articles) {
  const sources = guide(articles, 'lgoty').sources;
  const source = domain => sources.find(([,url]) => new URL(url).hostname === domain)[1];
  const count = articles.length;
  const noun = {one:'памятка',few:'памятки',many:'памяток'}[new Intl.PluralRules('ru').select(count)];
  return `<section id="family-library" class="paper chapter" aria-labelledby="family-heading">
    <div class="wrap">
      <div class="family-heading">
        <div><p class="kicker">База знаний</p><h2 id="family-heading" data-reveal>Памятки <em>для семьи</em></h2></div>
        <a class="link-arrow" href="baza-znaniy/pamyatki/">Все материалы · ${count} ${noun} ${icon('arrow')}</a>
      </div>
      <div class="family-topics">
        ${topics.map(([image,slug,title,summary],i) => `<a href="${guide(articles,slug).path}/" data-reveal style="--order:${i%3}">
          ${art[image] ? `<svg class="family-art" aria-hidden="true" viewBox="0 0 96 96"><path d="${art[image]}"/></svg>` : drawing(image)}
          <span><strong>${title}</strong>${summary}</span>${icon('arrow')}</a>`).join('')}
      </div>
      <div class="family-support">
        <div><p class="kicker">Государственная поддержка</p><h3>Помощь <em>на погребение</em></h3>
          <a class="link-arrow" href="${guide(articles,'lgoty').path}/">Как проверить право на помощь ${icon('arrow')}</a></div>
        <div>
          <a href="${source('ritual.mos.ru')}"><span><strong>Москва</strong>Льготы и гарантированные услуги · ГБУ «Ритуал»</span>${icon('arrow')}</a>
          <a href="${source('mosreg.ru')}"><span><strong>Московская область</strong>Материальная помощь с учётом дохода · Правительство области</span>${icon('arrow')}</a>
          <a href="${source('sfr.gov.ru')}"><span><strong>Федеральное пособие</strong>Условия и подача заявления · Социальный фонд России</span>${icon('arrow')}</a>
        </div>
      </div>
    </div>
  </section>`;
}
