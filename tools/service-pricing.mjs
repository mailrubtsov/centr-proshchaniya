import {reference, source} from './prices.mjs';

// Только для /ceny/. Междугородняя перевозка использует общую форму маршрута.
const services = [
  ['pohorony', 'pohorony', 'service-0', 'Уточните, входят ли работа бригады и транспорт. Отдельно спросите о расходах на кладбище.', 'Смета похорон'],
  ['kremaciya', 'kremaciya', 'service-1', 'Сравните варианты с залом и без него. Уточните тариф крематория и стоимость урны.', 'Смета кремации'],
  ['mezhgorod', 'perevozka', 'service-road', 'Назовите два города. Спросите, как считают пробег, ожидание и обратную дорогу.', 'Смета перевозки']
];

const goods = [
  ['groby', 'Гробы', 'Уточните размер, обивку, комплектацию и доставку.'],
  ['venki', 'Венки', 'Спросите, входят ли лента с надписью и подставка.'],
  ['korziny', 'Корзины с цветами', 'Обсудите высоту корзины, сезонные цветы и время доставки.'],
  ['kresty', 'Кресты', 'Уточните расходы на табличку и установку.'],
  ['prinadlezhnosti', 'Текстиль и одежда', 'Узнайте, что можно взять из личных вещей близкого.'],
  ['urny', 'Урны', 'Цену конкретной модели уточните у агента. Перед выбором проверьте допустимые размеры урны в месте захоронения.']
];

const rub = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';

export function pricing({link,call,arrow}) {
  const sources = `По данным <a href="${source}" target="_blank" rel="noopener">Яндекс Карт ${arrow}</a> на <time datetime="2026-12-12">12 декабря 2026 года</time>.`;
  return `<section class="paper block rate-sheet" id="rates" aria-labelledby="rate-title">
    <div class="wrap">
      <div class="rate-heading">
        <h2 id="rate-title">Ориентиры <em>стоимости</em></h2>
        <p>Здесь собраны цены из открытой карточки агентства. Состав услуг и итоговую сумму по вашим адресам уточните у агента.</p>
      </div>
      <p class="rate-source">${sources}</p>
      <div class="rate-list">${services.map(([slug,type,photo,tip,action]) => {
        const [title,amount] = reference[type][0];
        return `<article class="rate-line">
          <img width="160" height="120" alt="" src="../assets/${photo}.webp" loading="lazy" decoding="async">
          <h3>${link('uslugi/' + slug + '/',title)}</h3>
          <p>${tip}</p>
          <strong>${rub(amount)}</strong>
          ${link('smeta/?type=' + type,action,'under')}
        </article>`;
      }).join('')}</div>
      <div class="rate-more">${link('uslugi/perevozka/','Нужна поездка по городу?','under')}${link('uslugi/','Все услуги','under')}</div>
    </div>
  </section>
  <section class="block rate-goods" id="goods-prices" aria-labelledby="rate-goods-title">
    <div class="wrap rate-heading">
      <div>
        <p class="kicker">Ритуальные товары</p>
        <h2 id="rate-goods-title">Цены на <em>принадлежности</em></h2>
        <p>Выберите категорию, чтобы посмотреть примеры цен. Перед заказом уточните наличие и стоимость доставки.</p>
        <p class="rate-source">${sources}</p>
        ${link('katalog/','Открыть каталог','under')}
      </div>
      <div>${goods.map(([slug,label,tip]) => {
        const amounts = reference[slug] || [];
        return `<details>
          <summary>${label}</summary>
          <div>${amounts.length ? `<dl>${amounts.map(([name,value]) => `<div><dt>${name}</dt><dd>${rub(value)}</dd></div>`).join('')}</dl>` : ''}
            <p>${tip}</p>${link('katalog/' + slug + '/','В каталог · ' + label,'under')}
          </div>
        </details>`;
      }).join('')}</div>
    </div>
  </section>
  <section class="paper block rate-check" id="check-estimate" aria-labelledby="rate-check-title">
    <div class="wrap rate-heading">
      <div>
        <p class="kicker">Перед оплатой</p>
        <h2 id="rate-check-title">Как проверить <em>смету</em></h2>
      </div>
      <div>
        <ol>
          <li>Попросите расписать услуги и товары по отдельности. Проверьте, что каждую позицию посчитали один раз.</li>
          <li>Уточните, что вы платите агентству, а что напрямую моргу, кладбищу или крематорию.</li>
          <li>Спросите, что может изменить сумму. Сверьте окончательный расчёт с договором.</li>
        </ol>
        <div class="rate-more">${call('Обсудить смету с агентом')}${link('ceny/oplata/','Условия оплаты','under')}</div>
      </div>
    </div>
  </section>`;
}
