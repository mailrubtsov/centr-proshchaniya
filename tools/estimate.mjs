const common = ['Работа агента', 'Гроб и принадлежности', 'Перевозка', 'Работа бригады'];
const optional = ['Зал для прощания', 'Цветы или венки', 'Транспорт для близких', 'Поминки', 'Другие расходы'];
const scenarios = {
  pohorony: ['Похороны', [
    ['Организация', common],
    ['Платежи учреждениям', ['Подготовка в морге', 'Работы на кладбище']],
    ['По желанию семьи', optional, true]
  ]],
  kremaciya: ['Кремация', [
    ['Организация', [...common, 'Урна']],
    ['Платежи учреждениям', ['Подготовка в морге', 'Кремация', 'Размещение или захоронение урны']],
    ['По желанию семьи', optional, true]
  ]],
  perevozka: ['Перевозка', [
    ['Основной маршрут', ['Подача машины и поездка', 'Работа бригады']],
    ['Возможные доплаты', ['Дополнительный пробег', 'Ожидание', 'Остановки в пути', 'Платные участки дороги'], true],
    ['По желанию семьи', ['Транспорт для близких', 'Обратная поездка', 'Другие расходы'], true]
  ]]
};
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

function groupHTML([heading, items, extra], index, type) {
  return `<section class="est-group">
    <h3><span aria-hidden="true">0${index + 1}</span> <b>${heading}</b></h3>
    ${items.map((title, i) => {
      const id = 'est-' + type + '-' + index + '-' + i;
      return `<div class="est-row">
        <label><input type="checkbox" autocomplete="off"${extra ? '' : ' checked'}><span>${title}</span></label>
        <div class="est-cost">
          <input type="text" inputmode="decimal" autocomplete="off" aria-label="${title}, сумма в рублях"
            aria-describedby="${id}" placeholder="Уточнить"${extra ? ' disabled' : ''}>
          <span aria-hidden="true">₽</span>
        </div>
        <small id="${id}" hidden>Введите сумму до 9 цифр в рублях и до двух знаков после запятой.</small>
      </div>`;
    }).join('')}
  </section>`;
}

export const estimate = `
<div class="estimate">
  <div class="wrap est-intro">
    <nav class="crumbs" aria-label="Путь по сайту"><a href="../">Главная</a><a href="../uslugi/">Услуги</a><span aria-current="page">Смета</span></nav>
    <h1>Смета <em>расходов</em></h1>
    <p class="lead">Запишите суммы, которые вам уже назвали. Так будет проще понять, какие расходы ещё стоит уточнить.</p>
    <div class="est-switch" role="group" aria-label="Что планируете" hidden>
      ${Object.entries(scenarios).map(([type, [name]]) =>
        `<button type="button" data-type="${type}" aria-controls="est-${type}">${name}</button>`).join('')}
    </div>
  </div>
  <div class="paper est-sheet">
    <div class="wrap est-grid">
      <div>
        <p class="est-instructions">Оставьте галочки у нужных пунктов. Если цена пока неизвестна, оставьте поле пустым. Если услуга уже входит в другую сумму, снимите галочку.</p>
        <noscript>Для подсчёта сумм включите JavaScript. Можно также распечатать список и заполнить его от руки.</noscript>
        <a class="est-jump" href="#est-summary" hidden>К итогу ↓</a>
        ${Object.entries(scenarios).map(([type, [name, groups]]) =>
          `<section id="est-${type}" class="est-scenario">
            <h2>${name}</h2>
            ${groups.map((group, i) => groupHTML(group, i, type)).join('')}
          </section>`).join('')}
      </div>
      <aside class="est-totals" id="est-summary" aria-label="Сводка расходов" tabindex="-1">
        <div class="est-calculation" hidden>
          <div role="status" aria-atomic="true">
            <p class="kicker">Сумма по известным ценам</p>
            <strong class="est-sum"></strong>
            <p class="est-count"></p>
          </div>
          <div class="est-parts"></div>
          <p class="est-note">В расчёте только ваши суммы. Итоговую стоимость согласуйте с исполнителями.</p>
          <div class="est-buttons">
            <button type="button" id="est-copy">${icon('M8 8h12v13H8zM4 16H3V3h12v1')} Скопировать</button>
            <button type="button" id="est-print">${icon('M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h1')} Печать</button>
          </div>
          <p class="est-feedback" role="status"></p>
          <textarea hidden readonly aria-label="Текст сметы для копирования" rows="6"></textarea>
          <p class="est-privacy">Суммы остаются на этой странице. Скопируйте расчёт до её закрытия.</p>
        </div>
        <div class="est-agent">
          <p>Нужно уточнить цену? Спросите агента, что входит в стоимость и что оплачивается отдельно.</p>
          <a data-action="agent" href="tel:+74951577629">${icon('M5 3h3l2 5-2 2c1 3 3 5 6 6l2-2 5 2v3q0 2-2 2C11 20 4 13 3 5q0-2 2-2Z')} +7 (495) 157-76-29</a>
        </div>
      </aside>
    </div>
  </div>
</div>`;
