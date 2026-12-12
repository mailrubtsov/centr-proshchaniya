import {serviceData} from './service-data.mjs';
import {pricing} from './service-pricing.mjs';
import {source,reference} from './prices.mjs';

const hub='uslugi/';
const atlas='baza-znaniy/adresa/';
const guide='baza-znaniy/pamyatki/';
const servicePath = id => hub + id + '/';
const picture = {
  hub:'angel', prices:'service-documents', pohorony:'slide-0', kremaciya:'slide-1',
  perevozka:'service-2', agent:'service-consult', dokumenty:'service-documents',
  mezhgorod:'service-road', transport:'service-bus', zal:'ceremony-light',
  otpevanie:'service-chapel', oformlenie:'ceremony-flowers', pominki:'service-table'
};
const heading = {
  hub:'Ритуальные <em>услуги</em>', prices:'Стоимость <em>прощания</em>',
  pohorony:'Организация <em>похорон</em>', kremaciya:'Организация <em>кремации</em>',
  perevozka:'Перевозка <em>умершего</em>', agent:'Выезд <em>агента</em>',
  dokumenty:'Помощь <em>с документами</em>', mezhgorod:'Перевозка <em>в другой город</em>',
  transport:'Транспорт <em>для близких</em>', zal:'Зал <em>для прощания</em>',
  otpevanie:'Подготовка <em>к отпеванию</em>', oformlenie:'Оформление <em>цветами</em>',
  pominki:'Организация <em>поминок</em>'
};
const groups = [
  ['Основные услуги',['pohorony','kremaciya','perevozka']],
  ['Помощь семье',['agent','dokumenty']],
  ['Транспорт',['mezhgorod','transport']],
  ['Церемония',['zal','oformlenie','otpevanie','pominki']]
];
// У каждой услуги своя памятка, категория на карте и следующий шаг.
const more = {
  pohorony:['rodstvennoe-zahoronenie','Семейное захоронение','kladbishcha','Кладбища','kremaciya','zal'],
  kremaciya:['urna','Получение урны','krematorii','Крематории','zal','perevozka'],
  perevozka:['v-morg','Что взять в морг','morgi','Морги','mezhgorod','transport'],
  agent:['zashchita','Как выбрать агента','zaly','Залы прощания','dokumenty','pohorony'],
  dokumenty:['registraciya','Регистрация смерти','morgi','Морги','agent','perevozka'],
  transport:['transport-gostey','Перевозка гостей','zaly','Залы прощания','perevozka','pominki'],
  mezhgorod:['perevozka','Перед отправлением','morgi','Морги','dokumenty','perevozka'],
  zal:['zal','Выбор зала','zaly','Залы прощания','oformlenie','transport'],
  otpevanie:['tradicii','Семейные традиции','hramy','Храмы','transport','oformlenie'],
  oformlenie:['cvety','Выбор цветов','zaly','Залы прощания','zal','otpevanie'],
  pominki:['pominki','План поминок','kladbishcha','Кладбища','transport','zal']
};
const estimateType={pohorony:'pohorony',kremaciya:'kremaciya',perevozka:'perevozka',mezhgorod:'perevozka'};
const examples = {
  pohorony:['Гроб и принадлежности','katalog/groby/'],
  kremaciya:['Как выбрать урну','katalog/urny/'],
  oformlenie:['Венки и корзины','katalog/'],
  zal:['Идеи оформления','#ceremony'],
  otpevanie:['Подготовка к поездке',guide+'transport-gostey/'],
  pominki:['Слова прощания',guide+'slova-proshchaniya/']
};
const title=id=>serviceData[id].title;
const pad=n=>String(n).padStart(2,'0');
export function serviceMeta(path,origin,agency) {
  const id = path==='ceny/' ? 'prices' : path.split('/')[1] || 'hub';
  const image = origin+'assets/'+picture[id]+'.webp';
  const data = serviceData[id];
  const schema = data ? {
    '@type':'Service', name:data.title, description:data.lead, url:origin+path,image,
    provider:{'@type':'Organization',name:agency,url:origin,telephone:'+74951577629'},
    areaServed:['Москва','Московская область']
  } : id==='hub' ? {
    '@type':'ItemList',itemListElement:groups.flatMap(([,ids])=>ids).map((key,i)=>({
      '@type':'ListItem',position:i+1,name:title(key),url:origin+servicePath(key)
    }))
  } : null;
  return {image,schema};
}

export function servicePages({page,call,link,crumbs,arrow,escape}) {
  const hero=(id,a,label,lead,target,action)=>`<section class="sv-hero" data-page="${id}">
    <img class="sv-cover" src="${a}${picture[id]}.webp" width="1440" height="960" fetchpriority="high" alt="">
    <div class="wrap">
      ${crumbs(...(serviceData[id]?[[hub,'Услуги']]:[]),[null,label])}
      <div class="sv-intro">
        <p class="kicker">Москва и Московская область</p>
        <h1>${heading[id]}</h1>
        <p class="sv-lead">${escape(lead)}</p>
        <div class="sv-actions">${call('Позвонить агенту')}<a class="sv-anchor" href="#${target}">${action} ${arrow}</a></div>
      </div>
    </div>
  </section>`;
  const tile=(a,id)=>`<a class="sv-tile" data-extra="${id==='perevozka'?3:''}" data-category="${groups.findIndex(([,ids])=>ids.includes(id))+1}" href="${a}${servicePath(id)}">
    <span class="sv-thumb"><img src="${a}assets/${picture[id]}.webp" loading="lazy" decoding="async" alt="" width="720" height="480"></span>
    <span class="sv-text"><strong>${title(id)}</strong><span>${escape(serviceData[id].summary)}</span></span>${arrow}
  </a>`;
  const trust=()=>`<div class="sv-trust">
    ${link('o-centre/','Об агентстве')}${link('kontakty/','Офис в Мытищах')}${link('#reviews','Отзывы семей')}
  </div>`;

  const lead='Поможем организовать прощание целиком или разобраться с отдельным вопросом. Скажите, что уже решено и в чём нужна поддержка.';
  page(hub,'Услуги агентства по организации похорон в Москве и области',lead,a=>`
    ${hero('hub',a,'Услуги',lead,'choose','Выбрать услугу')}
    <section id="choose" class="sv-directory wrap block">
      <div class="sv-head"><h2>Чем вам <em>помочь?</em></h2>${link('pervye-shagi/','Если умер близкий','under')}</div>
      <div class="sv-filters" role="group" aria-label="Группа услуг" hidden>
        ${['Все услуги',...groups.map(([label])=>label)].map((t,i)=>`<button data-group="${i}" aria-pressed="${i===0}">${t}</button>`).join('')}
      </div>
      <div class="sv-list">${groups.flatMap(([,ids])=>ids).map(id=>tile('../',id)).join('')}</div>
    </section>
    <section class="paper block"><div class="wrap sv-split">
      <div><p class="kicker">Расходы семьи</p><h2>С чего начать <em>расчёт?</em></h2></div>
      <div class="sv-routes">
        ${link('ceny/','Хочу узнать цены')}${link('smeta/','У меня уже есть суммы')}${link('ceny/oplata/','Хочу проверить условия оплаты')}
      </div>
    </div></section>
    <section class="wrap block sv-split sv-human">
      <img src="${a}service-consult.webp" loading="lazy" alt="" width="900" height="600">
      <div><p class="kicker">Агент на связи круглосуточно</p><h2>Если трудно <em>выбрать</em></h2>
      <p class="sv-lead">Можно начать со слов «Я не знаю, что делать дальше». Обсудим ближайший шаг и то, с чем можно подождать.</p>
      ${call('Поговорить с агентом')}${trust()}</div>
    </section>`);

  const priceIntro='Сравните ориентиры по услугам и принадлежностям. Суммы, которые вам уже назвали, можно проверить в смете.';
  page('ceny/','Цены на ритуальные услуги в Москве и области',priceIntro,a=>
    hero('prices',a,'Цены',priceIntro,'rates','Посмотреть цены')+pricing({link,call,arrow}));

  for(const [id,data] of Object.entries(serviceData)) {
    const [memo,memoName,kind,kindName,next,second]=more[id];
    const type=estimateType[id];
    const example=examples[id];
    const price=id==='perevozka'?null:reference[id==='mezhgorod'?'perevozka':id]?.[0];
    const local=id==='perevozka';
    const estimate=type ? 'smeta/?type='+type : 'ceny/';
    page(servicePath(id),data.title+' в Москве и области',data.lead,a=>`
    ${hero(id,a,data.title,data.lead,'costs',price&&!local?'Узнать стоимость':'Состав цены')}
    <nav class="sv-bar" aria-label="На странице услуги"><div class="wrap">
      <a href="#process">Этапы</a><a href="#costs">Стоимость</a><a href="#conversation">К звонку</a><a href="#answers">Вопросы</a>
      <a class="sv-phone" data-action="agent" href="tel:+74951577629" aria-label="Позвонить агенту круглосуточно"><svg aria-hidden="true"><use href="#phone"/></svg><span>+7 (495) 157-76-29</span></a>
    </div></nav>
    <section class="paper block" id="process"><div class="wrap">
      <div class="sv-head"><h2>Как мы <em>поможем</em></h2>${link(guide+memo+'/',memoName,'under')}</div>
      <ol class="sv-steps">${data.steps.map(([name,text],i)=>`<li>
        <div><img src="${a}step-${['call','notes','care'][i]}.svg" loading="lazy" alt="" width="90" height="90"><span>${pad(i+1)}</span></div>
        <h3>${escape(name)}</h3><p>${escape(text)}</p>
      </li>`).join('')}</ol>
    </div></section>
    <section class="block sv-cost" id="costs"><div class="wrap sv-split">
      <div><p class="kicker">Смета по пунктам</p><h2>Что влияет <em>на стоимость</em></h2>
      ${price?`<div class="sv-amount"><p>${price[0]}</p><strong>${price[1].toLocaleString('ru-RU')} ₽</strong>
        <p>Ориентир из <a href="${source}" target="_blank" rel="noopener">Яндекс Карт</a> от 12.12.2026. Состав и итог уточните у агента.</p></div>`:
        `<p class="sv-lead">${local?'Для поездки по городу уточните цену по вашему маршруту. Для расчёта достаточно назвать начальный и конечный адрес. '+link('uslugi/mezhgorod/#costs','Ориентир для межгорода','under'):'Попросите назвать сумму по каждому пункту. Отделите согласованные расходы от тех, которые ещё предстоит уточнить.'}</p>`}
      </div>
      <div><dl class="sv-bill">${data.costs.map(([item,text])=>`<div><dt>${escape(item)}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl>
      <div class="sv-actions">${link(estimate,type?'Составить смету':'Посмотреть цены','btn')}${link('ceny/oplata/','Проверить условия оплаты','under')}</div></div>
    </div></section>
    <section class="sv-conversation block" id="conversation" data-topic="${data.title}"><div class="wrap sv-split">
      <div><p class="kicker">Первый звонок · 24/7</p>
        <h2>С чего начать <em>разговор</em></h2>
        <blockquote>«${escape(data.opening)}»</blockquote>${call('Обсудить с агентом')}
      </div>
      <div class="sv-pad">
        <h3>Что спросить у агента</h3><p>Отметьте вопросы, которые хотите задать.</p>
        ${data.questions.map(q=>`<label><input type="checkbox" autocomplete="off"><span>${escape(q)}</span></label>`).join('')}
        <div class="sv-tools" hidden><button data-save-list>Сохранить вопросы <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg></button><button data-print-questions><svg aria-hidden="true"><use href="#print"/></svg> Печать</button></div>
        <p class="sv-feedback" role="status"></p>
        <p class="sv-paper-phone">Центр Достойного Прощания · +7 (495) 157-76-29 · Круглосуточно</p>
      </div>
    </div></section>
    <section class="paper block" id="answers"><div class="wrap sv-split">
      <div><p class="kicker">${data.title}</p><h2>Вопросы <em>семьи</em></h2>
        <div class="sv-references">${link(atlas+kind+'/?view=map',kindName+' на карте','under')}
        ${example?link(example[1],example[0],'under'):link(guide,'Все памятки','under')}</div>
      </div>
      <div>${data.faq.map(([q,answer],i)=>`<details${i?'':' open'}><summary>${escape(q)}</summary><p>${escape(answer)}</p></details>`).join('')}</div>
    </div></section>
    <section class="wrap block sv-related">
      <div class="sv-head"><h2>Может <em>пригодиться</em></h2>${link(hub,'Все услуги','under')}</div>
      <div class="sv-list">${tile('../../',next)}${tile('../../',second)}</div>
      ${trust()}
    </section>`);
  }
}
