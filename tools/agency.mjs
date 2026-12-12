import {source as centreMap} from './prices.mjs';

// Ориентир из LocalBusiness на главной. Точное место встречи согласуют по телефону.
const route = 'https://yandex.ru/maps/?rtext=~55.911557%2C37.731488&rtt=auto';
const office = 'Мытищи, ул. Матросова, 13';
const phone = '+7 (495) 157-76-29';

const steps = [
  ['call', 'Первый разговор', 'Расскажите, в каком городе нужна помощь. Если дата и место ещё неизвестны, начнём с того, что уже удалось узнать.', 'pervye-shagi/', 'Если умер близкий'],
  ['notes', 'План и расходы', 'Обсудим, что вы хотите поручить нам. Попросите отдельно указать работу агента, стоимость товаров и платежи учреждениям.', 'smeta/', 'Подготовить смету'],
  ['care', 'День прощания', 'Поможем согласовать время и маршрут поездки, подобрать зал и транспорт для близких. Формат церемонии выбирает семья.', 'uslugi/', 'Все услуги']
];

export function agencyPages({page,call,link,crumbs,arrow,escape}) {
  const outside=(url,label,cls='under')=>`<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`;
  const start=label=>crumbs([null,label]);
  const next=(items)=>`<div class="ac-links">${items.join('')}</div>`;

  page('o-centre/','Об агентстве в Москве и Московской области',
    'Центр Достойного Прощания помогает организовать похороны, кремацию и перевозку. Как проходит встреча с агентом, где найти офис в Мытищах и проверить контакты.',a=>`
    <section class="ac-hero ac-about">
      <div class="wrap">${start('О центре')}
        <div class="ac-duo">
          <div class="ac-intro">
            <p class="kicker">Москва и Московская область</p>
            <h1>Центр Достойного <em>Прощания</em></h1>
            <p class="ac-copy">Помогаем семьям организовать похороны, кремацию и перевозку. Можно начать с одного вопроса и решить вместе, чем мы можем помочь.</p>
            <div class="ac-cta">${call('Позвонить агенту')}${link('kontakty/','Офис в Мытищах','under')}</div>
            <p class="ac-hours">Отвечаем на звонки круглосуточно</p>
          </div>
          <figure class="ac-portrait">
            <img src="${a}agency.webp" width="900" height="1200" fetchpriority="high" alt="Двое мужчин с композицией из белых цветов в храме">
          </figure>
        </div>
      </div>
    </section>
    <section class="paper block ac-steps"><div class="wrap">
      <h2>Как мы <em>поможем</em></h2>
      <ol>${steps.map(([icon,title,detail,to,label],i)=>`<li>
        <div><img src="${a}step-${icon}.svg" loading="lazy" alt="" width="76" height="76"><span>0${i+1}</span></div>
        <h3>${title}</h3><p>${detail}</p>${link(to,label,'under')}
      </li>`).join('')}</ol>
    </div></section>
    <section class="wrap block ac-duo ac-trust">
      <div><p class="kicker">Перед встречей</p>
        <h2>Как проверить <em>сведения</em></h2>
        <p class="ac-copy">Сверьте адрес и телефон с карточкой центра. Если вам представились нашим сотрудником, позвоните в агентство и уточните имя и время встречи.</p>
      </div>
      <div>
        <p class="ac-address">${office}</p>
        ${next([outside(centreMap,'Фото и отзывы на Яндекс Картах','ac-external'),link('uslugi/agent/','Как проходит встреча с агентом'),link('ceny/oplata/','Что проверить перед оплатой')])}
      </div>
    </section>`);

  page('kontakty/','Контакты агентства и маршрут до офиса в Мытищах',
    'Телефон Центра Достойного Прощания '+phone+' работает круглосуточно. Офис находится по адресу '+office+'. Согласуйте время встречи до поездки.',a=>`
    <section class="ac-hero ac-contact">
      <div class="wrap">${start('Контакты')}
        <img class="ac-flower" alt="" src="${a}calla.webp" width="800" height="800">
        <div class="ac-intro">
          <h1>Связаться <em>с агентом</em></h1>
          <p class="ac-hours">Звонки круглосуточно</p>
          ${call(phone)}
          <address>
            <p class="kicker">Офис агентства</p>
            <p class="ac-address">${office}</p>
            <p>Перед поездкой согласуйте время встречи по телефону.</p>
          </address>
          <div class="ac-cta">${outside(route,'Построить маршрут')}${outside(centreMap,'Открыть Яндекс Карты')}</div>
        </div>
      </div>
    </section>
    <section class="paper block"><div class="wrap ac-duo ac-talk">
      <div>
        <p class="kicker">Первый звонок</p>
        <h2>Если трудно <em>начать</em></h2>
        <blockquote>«Мы потеряли близкого. Подскажите, что нужно сделать сегодня?»</blockquote>
      </div>
      <div>
        <p class="ac-copy">Назовите город и расскажите, что уже известно. Мы работаем по Москве и всей Московской области. Если вам удобнее встретиться дома, обсудите выезд с агентом.</p>
        ${next([link('uslugi/agent/','Узнать о выезде агента'),link('geografiya/','Где мы работаем'),link('o-centre/','Об агентстве')])}
      </div>
    </div></section>
    <section class="wrap block ac-duo ac-trust">
      <div><h2>Ищете телефон <em>учреждения?</em></h2>
        <p class="ac-copy">По вопросам выдачи документов, времени посещения и входа лучше обратиться прямо в учреждение. Его контакты можно найти в справочнике.</p>
      </div>
      ${next([link('baza-znaniy/adresa/','Найти адрес и телефон'),link('kontakty/ispravlenie/','Сообщить об ошибке в справочнике')])}
    </section>`);
}
