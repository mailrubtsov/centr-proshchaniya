import {priceList} from './prices.mjs';
import {header,foot,cityDialog,homepage} from './layout.mjs';
import {guides as articles} from './family.mjs';
import {estimate} from './estimate.mjs';
import {additionalPages} from './content.mjs';
import fs from 'node:fs';
import {sections, stages} from './sections.mjs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const places = JSON.parse(fs.readFileSync('tools/places.json', 'utf8'));
const base = 'baza-znaniy/', atlas = base + 'adresa/', guides = base + 'pamyatki/';
const agent = '+7 (495) 157-76-29', agency = 'Центр Достойного Прощания';
const origin='https://mailrubtsov.github.io/centr-proshchaniya/';
const types = {
  morgue: ['morgi','Морги','Морг','perevozka','Уже знаете время выдачи? Поможем согласовать подачу машины и дорогу до места прощания.','Какие документы и вещи взять с собой?','Где оформить выдачу и к какому входу подать машину?'],
  crematory: ['krematorii','Крематории','Крематорий','kremaciya','Расскажите, хотите ли вы провести церемонию в зале. Обсудим, как это повлияет на стоимость.','Как выбрать зал и согласовать время прощания?','Где и когда можно получить урну?'],
  cemetery: ['kladbishcha','Кладбища','Кладбище','pohorony','Поможем спланировать дорогу от места прощания до кладбища с остановкой у храма, если она нужна.','Когда принимает администрация и какие документы понадобятся?','Какие ворота ближе к участку и где можно остановиться?'],
  temple: ['hramy','Храмы','Храм','perevozka','Если время отпевания назначено, подберём время выезда, чтобы близким не пришлось спешить.','Возможно ли отпевание в выбранный день и что подготовить?','Когда приехать и где высадить близких?'],
  ...(places.some(p=>p.type==='hall')?{hall:['zaly','Залы прощания','Зал прощания','pohorony','Подскажем, как согласовать время подачи транспорта и начало церемонии.','Сколько человек вмещает зал и есть ли доступ без ступеней?','Как забронировать время и что входит в стоимость?']}:{}),
  ...(places.some(p=>p.type==='columbarium')?{columbarium:['kolumbarii','Колумбарии','Колумбарий','kremaciya','Обсудим перевозку урны и пожелания к церемонии.','Где находится нужная секция и к кому обратиться?','Как согласовать время и какие документы понадобятся?']}:{})
};
const services = {
  pohorony: ['Организация похорон','Организация <em>похорон</em>','0','Обсудим пожелания семьи, поможем выбрать зал и составим маршрут до кладбища. Начать можно с разговора о том, где вы хотите проститься.','Место захоронения и формат церемонии','Зал, транспорт, цветы, гроб и работа бригады','Расходы на кладбище, подготовку участка и дополнительные остановки','Хотим провести прощание в зале и поехать на кладбище. Что можно организовать в пределах нашего бюджета?','cemetery','Обсудить похороны'],
  kremaciya: ['Кремация','Организация <em>кремации</em>','1','Поможем выбрать крематорий, согласовать время, подготовить документы и подобрать урну. Сообщите, планируете ли прощание в зале.','Желаемая дата, крематорий и число близких','Перевозка, принадлежности, время в зале и выбор урны','Тариф крематория, хранение и последующее захоронение урны','Хотим проститься в узком кругу. Сколько будет стоить кремация с залом и без него?','crematory','Уточнить стоимость кремации'],
  perevozka: ['Перевозка умершего','Перевозка <em>умершего</em>','2','Согласуем подачу машины к моргу и маршрут до храма, зала, кладбища или крематория. Если время выдачи ещё неизвестно, начнём с маршрута.','Адрес отправления, место прощания и желаемое время','Расстояние, количество остановок и время ожидания','Дополнительный пробег, ожидание сверх договора и сопровождение','Близкий находится в Мытищах. Прощание планируем в Москве. По дороге нужно заехать в храм. Сколько займёт поездка и во сколько она обойдётся?','morgue','Обсудить маршрут']
};
const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const arrow = icon('M4 12h16m-7-7 7 7-7 7'), pin=icon('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0');
const phone=icon('M5 3h3l2 5-2 2c1 3 3 5 6 6l2-2 5 2v3q0 2-2 2C11 20 4 13 3 5q0-2 2-2Z');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hrefTel = n=>'tel:+'+n.replace(/\D/g,'');
const placePath = p => atlas+types[p.type][0]+'/'+p.slug+'/';
const route = p => `https://yandex.ru/maps/?rtext=~${p.lat}%2C${p.lng}&amp;rtt=auto`;
const pages = new Map();
let root;
const link=(to,label,cls='')=>`<a href="${root}${to}" class="${cls}">${label} ${arrow}</a>`;
const call=label=>`<a class="btn" data-action="agent" href="${hrefTel(agent)}">${phone} ${label}</a>`;
const num=i=>String(i+1).padStart(2,'0');
function page(path,title,description,render,map=false) {
  root='../'.repeat(path.split('/').length-1);
  const a=root+'assets/', vendor=a+'vendor/leaflet/';
  const body=render(a);
  const html=`<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#101114">
  <title>${escape(title)} | ${agency}</title>
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:image" content="${origin}assets/candle.webp">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <script type="application/ld+json">${JSON.stringify({
    '@context':'https://schema.org','@type':path.startsWith(atlas)&&map?'WebPage':articles.some(g=>g.path+'/'===path)?'Article':'WebPage',
    name:title,headline:title,description,inLanguage:'ru',
    publisher:{'@type':'Organization',name:agency}
  }).replaceAll('<','\\u003c')}</script>
  <link rel="icon" href="${a}mark.svg">
  <link rel="stylesheet" href="${root}base.css?v=6">
  ${map?`<link rel="stylesheet" href="${vendor}leaflet.css">
  <script defer src="${vendor}leaflet.js"></script>`:''}
  <link rel="stylesheet" href="${a}inside.css?v=6">
  <link rel="stylesheet" href="${root}header.css?v=6">
  <link rel="stylesheet" href="${a}shared.css?v=8">
  <script defer src="${root}city.js?v=6"></script>
  <script defer src="${root}main.js?v=8"></script>
  <script defer src="${a}matching.js?v=6"></script>
  <script defer src="${a}shared.js?v=6"></script>
  <script defer src="${a}inside.js?v=8"></script>
  ${path==='smeta/'?`<link rel="stylesheet" href="${a}estimate.css?v=6"><script defer src="${a}estimate.js?v=6"></script>`:''}
</head>
<body class="inside" id="top">
<a class="skip" href="#content">Перейти к содержанию</a>
${header(root)}
<main id="content">${body}</main>
<footer>${foot(root)}<div class="wrap end"><a href="${root}">${agency}</a><a href="${root}kontakty/">Контакты ${arrow}</a><a href="tel:+74951577629" data-action="agent">${agent}</a></div></footer>
${cityDialog}
</body></html>
`;
  pages.set(path,html);
}
function crumbs(...items) {
  return `<nav class="crumbs" aria-label="Путь по сайту"><a href="${root}">Главная</a>${items.map(([url,t])=>url?`<a href="${root}${url}">${t}</a>`:`<span aria-current="page">${t}</span>`).join('')}</nav>`;
}
const knowledge=[base,'База знаний'], directory=[atlas,'Адреса и карта'];
function intro(kicker,h1,lead,img,links=''){
  return `<section class="banner">
  <img src="${root}assets/${img}.webp" alt="" fetchpriority="high">
  <div class="wrap"><p class="kicker">${kicker}</p><h1>${h1}</h1>
    <p class="lead">${lead}</p>
    <div class="actions">${links}</div>
  </div></section>`;
}

page(base,'База знаний для семьи','Адреса, телефоны и памятки по организации прощания в Москве и области.',()=>`
  ${intro('Москва и Московская область','База <em>знаний</em>','Контакты учреждений, первые действия и вопросы, которые стоит задать перед поездкой.','memory',link('pervye-shagi/','Если умер близкий','btn')+link('poisk/','Поиск по сайту','under'))}
  <section class="paper block"><div class="wrap halves">
    <article><p class="kicker">01  /  Справочник</p><h2>Адреса <em>и карта</em></h2>
      <p>Найдите учреждение по названию или адресу. В карточке есть телефон, ориентир на карте и ссылка на источник.</p>
      ${link(atlas,'Все адреса на карте','under')}
      <div class="links">${Object.values(types).map(([id,t])=>link(atlas+id+'/',t)).join('')}</div>
    </article>
    <article><p class="kicker">02  /  Инструкции</p><h2>Памятки <em>для семьи</em></h2>
      <p>Подготовьтесь к разговору с сотрудником учреждения или агентом. Инструкцию о первых действиях можно распечатать.</p>
      ${link(guides,'Все памятки','under')}
      <div class="links">${[['first','Первые шаги'],['documents','Какие документы подготовить'],['budget','Как проверить смету'],['allowance','Пособие на погребение']].map(([id,t])=>link('#'+id,t)).join('')}</div>
    </article>
  </div></section>`);

function agencyHelp(service,text) {
  return `<aside class="block wrap help"><div><p class="kicker">Помощь агентства</p><h2>${agency}</h2><p>${text}</p>
    ${link('uslugi/'+service+'/',services[service][0],'under')}</div>
    <div>${call('Позвонить агенту')}<p>${agent}  ·  24/7</p></div></aside>`;
}

page('uslugi/', 'Услуги и цены в Москве и области','Организация похорон, кремация и перевозка. Что влияет на итоговую стоимость.',a=>`
  <div class="wrap">${crumbs([null,'Услуги и цены'])}<h1>Услуги <em>и цены</em></h1>
    <p class="lead">Можно начать с одного вопроса. Если вам пока известен только адрес морга, агент поможет определить следующие шаги.</p></div>
  <section class="wrap service-links">${Object.entries(services).map(([key,[t,,img]])=>`<a href="${root}uslugi/${key}/"><img width="860" height="484" src="${a}service-${img}.webp" alt=""><h3>${t} ${arrow}</h3><span>Состав и стоимость</span></a>`).join('\n    ')}</section>
  <div class="wrap links">${link('uslugi/agent/','Выезд агента')+link('uslugi/dokumenty/','Помощь с документами')}</div>
  <section class="wrap block"><h2>Подготовка <em>церемонии</em></h2><div class="links">${sections[1][2][2][1].map(([label,url])=>link(url,label)).join('')}</div></section>
  <div class="wrap bottom-note">Стоимость зависит от маршрута, места прощания и выбранных принадлежностей. ${link('smeta/','Составить смету','under')}</div>`);
for (const [id,[label,h1,img,desc,first,factors,extras,example,type,cta]] of Object.entries(services)){
  page('uslugi/'+id+'/',label+' в Москве и области',desc,()=>`
    ${intro('Услуги агентства  /  Москва и область',h1,desc,'service-'+img,call(cta)+link('smeta/?type='+id,'Составить смету','under'))}
    <section class="block paper"><div class="wrap halves">
      <article>
        ${priceList(id)}
        <h2>Как уточнить <em>стоимость</em></h2>
        <dl>${[['Что сообщить агенту',first],['Что влияет на смету',factors],['Какие расходы уточнить отдельно',extras]].map(([k,v])=>`<dt>${k}</dt><dd>${v}.</dd>`).join('')}</dl>
        <p>Перед оформлением попросите указать письменно все услуги, стоимость каждой позиции и возможные доплаты.</p>${link('smeta/','Составить смету','under')}
      </article>
      <article><p class="kicker">Пример разговора</p><blockquote>«${example}»</blockquote>
        <p>Если дата ещё неизвестна, начните с тех деталей, которые уже знаете.</p>${call('Обсудить смету с агентом')}
      </article>
    </div></section>
    <div class="block wrap"><h2>Адреса <em>и телефоны</em></h2><div class="links">${link(atlas+types[type][0]+'/',types[type][1]+' на карте')+link(atlas,'Весь справочник')+link('uslugi/','Другие услуги')}</div></div>`);
}

function mapPanel() {
  return `<div class="map-box"><div id="map" aria-label="Интерактивная карта учреждений" role="region"></div>
    <p id="map-note" hidden>Подложка недоступна. Адрес и маршрут на Яндекс Картах есть в карточке.</p>
    <noscript>Для интерактивной карты включите JavaScript. Адреса и телефоны доступны без него.</noscript>
  </div>`;
}
const coords=p=>`data-lat="${p.lat}" data-lng="${p.lng}" data-name="${escape(p.name)}"`;
for(const [type,[slug,heading]] of [['all',['','Адреса и карта']],...Object.entries(types)]) {
  const list=places.filter(x=>type==='all'||x.type===type);
  page(atlas+(slug?slug+'/':''),heading+' Москвы и Московской области','Найти учреждение по городу, названию или адресу. Контакты и маршруты на карте.',()=>`
    <div class="wrap atlas-head">${crumbs(knowledge,...(slug?[directory]:[]),[null,heading])}
      <h1>${slug?heading+' <em>на карте</em>':'Адреса <em>и карта</em>'}</h1>
      <p class="sub">Москва и Московская область · Справочник пополняется.</p>
      <nav class="tabs" aria-label="Вид учреждения">
        <a href="${root+atlas}" ${!slug?'aria-current="page"':''}>Все адреса</a>
        ${Object.values(types).map(([id,t])=>`<a href="${root+atlas+id}/" ${slug===id?'aria-current="page"':''}>${t}</a>`).join('')}
      </nav>
    </div>
    <section class="paper directory"><div class="wrap">
      <div class="filters">
        <label>${icon('M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0ZM16 16l6 6')}<input type="search" aria-label="Поиск по названию, городу или адресу" placeholder="Название, город или адрес"></label>
        <select id="area" aria-label="Регион"><option value="">Весь регион</option><option value="msk">Москва</option><option value="mo">Московская область</option></select>
        <button id="clear" class="under">Сбросить</button>
        <button id="fit" type="button" class="under">Вся карта</button>
        <span id="count" role="status">Найдено · ${list.length}</span>
      </div>
      <p class="area-note" role="status" hidden></p><button class="under map-toggle" aria-expanded="false" aria-controls="map" hidden>Показать карту</button><div class="directory-grid">
        ${mapPanel()}
        <div class="results" tabindex="0" role="region" aria-label="Список учреждений">
          <div class="empty" hidden><h3>Совпадений пока нет</h3><p>Попробуйте другое название или снимите ограничение по региону.</p>${link(atlas+'?area=all','Все адреса','under')}</div>
          ${list.map((p,i)=>`<article ${coords(p)} data-city="${escape(p.city)}" data-region="${p.region}" data-query="${escape([p.name,p.address,p.city,p.region==='mo'?'Московская область':'Москва',p.slug,(p.aliases||[]).join(' '),types[p.type][2],types[p.type][1],p.type==='morgue'?(p.source.includes('sudmedmo.ru')?'судебно-медицинское отделение смэ':'морг'):''].join(' '))}">
            <button type="button" class="locate" aria-label="Показать на карте — ${p.name}">${num(i)}</button>
            <div><p class="kicker">${types[p.type][2]}  ·  ${p.city}</p>
            <h3><a href="${root+placePath(p)}">${p.name}</a></h3>
            <p>${p.address}</p>
            <a class="direct" data-action="institution" href="${hrefTel(p.phone)}">${p.phone}</a><small>${p.phoneLabel}</small>
            <div class="actions">${link(placePath(p),'Подробнее','under')}<a class="external" href="${route(p)}" data-action="route" target="_blank" rel="noopener">${pin} Маршрут</a></div>
            </div></article>`).join('\n          ')}
        </div>
      </div>
      <p class="caption">Точки показывают ориентировочное расположение. Регион определён по адресу учреждения. Для поездки проверьте нужный корпус или въезд.</p>
    </div></section>
    ${slug?agencyHelp(types[type][3],types[type][4]):`<div class="wrap bottom-note">${link(guides,'Что спросить перед поездкой','under')} ${link('uslugi/','Услуги агентства','under')}</div>`}`,true);
}

for (const p of places){
  const [slug,group,kind,id,text,q1,q2]=types[p.type];
  page(placePath(p),p.name+' — адрес и телефон',p.address+'. '+p.phoneLabel+' '+p.phone+'. Как добраться и что уточнить.',()=>`
    <div class="wrap place-title">${crumbs(knowledge,directory,[atlas+slug+'/',group])}
      <p class="kicker">${kind}  ·  ${p.city}</p>
      <h1>${p.name}</h1>
    </div>
    <section class="block paper"><div class="wrap facts">
      <article ${coords(p)}>
        <h2>Как <em>добраться</em></h2>
        <p class="place-address">${p.address}</p>
        <dl><dt>${p.phoneLabel}</dt><dd><a class="tel" data-action="institution" href="${hrefTel(p.phone)}">${p.phone}</a></dd>
        <dt>Время работы</dt><dd class="place-hours">${p.hours||'Уточните часы приёма по телефону перед поездкой.'}</dd></dl>
        <p class="place-info">${escape(p.info)}</p>
        <div class="actions"><a href="${route(p)}" data-action="route" target="_blank" rel="noopener" class="btn">${pin} Построить маршрут</a><button type="button" class="under" id="share">Поделиться</button><button type="button" class="under" data-print>Распечатать</button></div>
        <span id="feedback" role="status"></span>
      </article>
      <div>${mapPanel()}<p class="caption">Метка служит ориентиром. Уточните место входа или въезда.</p></div>
    </div>
    <div class="wrap checklist"><h3>Что спросить до поездки</h3><ul><li>${q1}</li><li>${q2}</li></ul>
      <p class="caption"><a href="${p.source}" target="_blank" rel="noopener">Источник контактов ${arrow}</a> Сверено ${p.checked.split('-').reverse().join('.')} по опубликованным данным. ${link(atlas+slug+'/','Все адреса раздела')}</p>
    </div></section>
    <section class="wrap block"><h2>Перед <em>поездкой</em></h2><div class="links">${[({morgue:'v-morg',crematory:'urna',cemetery:'rodstvennoe-zahoronenie',temple:'tradicii',columbarium:'kolumbariy',hall:'zal'})[p.type],'kak-nayti-vhod'].map(slug=>{const g=articles.find(a=>a.path.endsWith('/'+slug));return link(g.path+'/',escape(g.title))}).join('')}</div></section>
    ${relatedPlaces(p)}
    ${agencyHelp(id,text)}`,true);
}
function relatedPlaces(p) {
 const links=places.filter(x=>x!==p && (p.related?.includes(x.slug)||x.related?.includes(p.slug)));
 if(!links.length) return '';
 return `<section class="wrap block"><h2>Связанные <em>места</em></h2><div class="links">${links.map(x=>link(placePath(x),escape(x.name))).join('')}</div></section>`;
}
page('smeta/','Смета расходов','Подготовьте список расходов для разговора с агентом. Сохраните или распечатайте свой расчёт.',()=>estimate);
additionalPages({page,link,call,crumbs,intro,escape,agencyHelp,articles,pages,places,placePath,types,root:()=>root});
for (const [,,groups] of sections) for(const [,items] of groups) for(const entry of items) {
 if(pages.has(entry[1]) || entry[1]==='404.html') entry[2]=0;
}
page('struktura/', 'Структура сайта', 'Проект разделов и маршрутов для Москвы и Подмосковья.',()=>`
  ${intro('Москва и Московская область','Структура <em>сайта</em>','Семь разделов основного меню. В базе знаний можно найти учреждение на карте или открыть памятку для семьи.','angel',link(atlas,'Открыть справочник','btn')+link(base,'База знаний','under'))}
  <section class="paper block"><div class="wrap">
    <div class="section-top"><div><p class="kicker">Навигация</p><h2>Карта <em>страниц</em></h2></div>
      <button id="expand" class="under">Раскрыть все разделы</button>
    </div>
    <div class="plan">
    ${sections.map(([title,desc,groups],index)=>`<details id="part-${index+1}"${index===3?' open':''}>
      <summary><span class="index">${num(index)}</span><strong>${title}</strong><span class="desc">${desc}</span></summary>
      <div class="columns">${groups.map(([group,items])=>`<div><h3>${group}</h3>
        ${items.map(([label,url,status])=>status===0?link(url,label,'ready'):`<div class="later">${label}<small>${stages[status]}</small></div>`).join('\n        ')}
      </div>`).join('\n      ')}</div>
    </details>`).join('\n    ')}
    </div>
    <p class="caption">Стрелка открывает доступную страницу или раздел главной. Будущие страницы помечены по этапу. Перечень дополнительных услуг предстоит согласовать с агентством.</p>
  </div></section>
  <section class="block wrap"><p class="kicker">Примеры переходов</p><h2>От вопроса <em>к помощи</em></h2>
  <div class="paths">${[['Морг Боткинской больницы',placePath(places.find(p=>p.slug==='botkinskaya')),'perevozka'],['Хованский крематорий',placePath(places.find(p=>p.slug==='khovanskiy')),'kremaciya'],['Ваганьковское кладбище',placePath(places.find(p=>p.slug==='vagankovskoe')),'pohorony']].map(([label,url,id])=>`<div>${link(url,label)}${link('uslugi/'+id+'/',services[id][0])}<span>${id==='kremaciya'?'Уточнить стоимость у агента':services[id][9]+' с агентом'}</span></div>`).join('')}</div>
  </section>`);

pages.set('',homepage(types,places,articles));
for (const [path,html] of pages) {
  if(path) fs.mkdirSync(path,{recursive:true});
  fs.writeFileSync(path+'index.html',html.replace(/[ \t]+$/gm,''));
}
for (const [path,html] of pages) {
  for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if(/^(https?:|tel:)/.test(link)||link==='404.html'||link.endsWith('/404.html')) continue;
    const url=new URL(link,'https://example.org/'+path);
    const file=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
    if(!fs.existsSync(file)||url.hash&&!fs.readFileSync(file,'utf8').includes('id="'+url.hash.slice(1)+'"')) throw Error(path+' → '+link);
  }
}
const lines=['# Архитектура сайта','', 'Главная и внутренние страницы используют общее меню. Отдельная страница /struktura/ нужна для согласования. Перед запуском убираем её из навигации. Статус «Открыть» обозначает рабочий пример или существующий якорь. Услуги, цены и наполнение требуют согласования.', ''];
for (const [title,desc,groups] of sections){
  lines.push('## '+title,'',desc,'');
  for(const [group,items] of groups){
    lines.push('### '+group,'','Страница | Путь | Этап','---|---|---');
    for(const [t,u,s] of items){
      if(!s&&!u.startsWith('#')&&!pages.has(u)&&u!=='404.html') throw Error(u);
      lines.push(t+' | /'+u+' | '+stages[s]);
    }
    lines.push('');
  }
}
lines.push('## Памятки для семьи','',...articles.map(g=>'- ['+g.title+'](../'+g.path+'/index.html) — /'+g.path+'/'),'');
lines.push('## Реализованные карточки учреждений','',...places.map(p=>'- ['+p.name+'](../'+placePath(p)+'index.html) — /'+placePath(p)),'');
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/structure.md',lines.join('\n'));
console.log('Проверены внутренние ссылки. Страниц собрано', pages.size);
