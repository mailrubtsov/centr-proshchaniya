import {agencyPages} from './agency.mjs';
import {knowledgeHub} from './knowledge.mjs';
import {generateRegistry,mapped,route,places,detailed,queryTags,categoryName} from './registry.mjs';
import {serviceMeta,servicePages} from './services.mjs';
import {serviceData} from './service-data.mjs';
import {header,foot,cityDialog,homepage} from './layout.mjs';
import {guides as articles} from './family.mjs';
import {estimate} from './estimate.mjs';
import {additionalPages} from './content.mjs';
import fs from 'node:fs';
import {sections, stages} from './sections.mjs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const base = 'baza-znaniy/', atlas = base + 'adresa/', guides = base + 'pamyatki/';
const agent = '+7 (495) 157-76-29', agency = 'Центр Достойного Прощания';
const origin='https://mailrubtsov.github.io/centr-proshchaniya/';
const types = {
  morgue: ['morgi','Морги','Морг','perevozka','Уже знаете время выдачи? Поможем согласовать подачу машины и дорогу до места прощания.','Какие документы и вещи взять с собой?','Где оформить выдачу и к какому входу подать машину?'],
  crematory: ['krematorii','Крематории','Крематорий','kremaciya','Расскажите, хотите ли вы провести церемонию в зале. Обсудим, как это повлияет на стоимость.','Как выбрать зал и согласовать время прощания?','Где и когда можно получить урну?'],
  cemetery: ['kladbishcha','Кладбища','Кладбище','pohorony','Поможем спланировать дорогу от места прощания до кладбища с остановкой у храма, если она нужна.','Когда принимает администрация и какие документы понадобятся?','Какие ворота ближе к участку и где можно остановиться?'],
  temple: ['hramy','Храмы и общины','Храм','perevozka','Подберём время выезда с учётом места и времени церемонии.','Как согласовать прощание по традициям семьи?','Когда приехать и где высадить близких?'],
  ...(places.some(p=>p.type==='hall')?{hall:['zaly','Залы прощания','Зал прощания','pohorony','Подскажем, как согласовать время подачи транспорта и начало церемонии.','Сколько человек вмещает зал и есть ли доступ без ступеней?','Как забронировать время и что входит в стоимость?']}:{}),
  ...(places.some(p=>p.type==='columbarium')?{columbarium:['kolumbarii','Колумбарии','Колумбарий','kremaciya','Обсудим перевозку урны и пожелания к церемонии.','Где находится нужная секция и к кому обратиться?','Как согласовать время и какие документы понадобятся?']}:{})
};
const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const arrow = icon('M4 12h16m-7-7 7 7-7 7'), pin=icon('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0');
const phone=icon('M5 3h3l2 5-2 2c1 3 3 5 6 6l2-2 5 2v3q0 2-2 2C11 20 4 13 3 5q0-2 2-2Z');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hrefTel = n=>'tel:+'+n.replace(/\D/g,'');
const placePath = p => atlas+types[p.type][0]+'/'+p.slug+'/';
const pages = new Map();
let root;
const link=(to,label,cls='')=>`<a href="${root}${to}" class="${cls}">${label} ${arrow}</a>`;
const call=label=>`<a class="btn" data-action="agent" href="${hrefTel(agent)}">${phone} ${label}</a>`;
const num=i=>String(i+1).padStart(2,'0');
function page(path,title,description,render,map=false) {
  root='../'.repeat(path.split('/').length-1);
  const a=root+'assets/', vendor=a+'vendor/leaflet/';
  const body=render(a);
  const service=path.startsWith('uslugi/') || path==='ceny/' ? serviceMeta(path,origin,agency) : null;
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
  <meta property="og:image" content="${service?.image || origin+'assets/candle.webp'}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <script type="application/ld+json">${JSON.stringify({
    '@context':'https://schema.org','@type':path.startsWith(atlas)&&map?'WebPage':articles.some(g=>g.path+'/'===path)?'Article':'WebPage',
    name:title,headline:title,description,inLanguage:'ru',
    publisher:{'@type':'Organization',name:agency}, mainEntity:service?.schema || undefined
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
  <script defer src="${a}matching.js?v=10"></script>
  <script defer src="${a}shared.js?v=10"></script>
  <script defer src="${a}inside.js?v=10"></script>
  ${['o-centre/','kontakty/'].includes(path)?`<link rel="stylesheet" href="${a}agency.css?v=10">`:''}
  ${path===base || path==='pervye-shagi/'?`<link rel="stylesheet" href="${a}knowledge.css?v=10">`:''}
  ${path.startsWith(atlas)?`<link rel="stylesheet" href="${a}directory.css?v=10">`:''}
  ${service?`<link rel="stylesheet" href="${a}services.css?v=9"><script defer src="${a}services.js?v=9"></script>`+(path==='ceny/'?`<link rel="stylesheet" href="${a}service-pricing.css?v=9">`:''):''}${path==='smeta/'?`<link rel="stylesheet" href="${a}estimate.css?v=6"><script defer src="${a}estimate.js?v=6"></script>`:''}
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

page(base,'База знаний для семьи','Адреса, телефоны и памятки по организации прощания в Москве и области.',()=>knowledgeHub({intro,link,call,types,atlas,guides,places,articles}));

function agencyHelp(service,text) {
  return `<aside class="block wrap help"><div><p class="kicker">Помощь агентства</p><h2>${agency}</h2><p>${text}</p>
    ${link('uslugi/'+service+'/',serviceData[service].title,'under')}</div>
    <div>${call('Позвонить агенту')}<p>${agent}  ·  24/7</p></div></aside>`;
}

servicePages({page,call,link,crumbs,arrow,escape});
agencyPages({page,call,link,intro,crumbs,arrow,escape});

function mapPanel() {
  return `<div class="map-box"><div id="map" aria-label="Интерактивная карта учреждений" role="region"></div>
    <p id="map-note" hidden>Подложка недоступна. Адрес и маршрут на Яндекс Картах есть в карточке.</p>
    <noscript>Для интерактивной карты включите JavaScript. Адреса и телефоны доступны без него.</noscript>
  </div>`;
}
const paths=generateRegistry({page,types,atlas,link,escape,crumbs,agencyHelp});
const coords=p=>mapped(p)?`data-lat="${p.lat}" data-lng="${p.lng}" data-name="${escape(p.name)}"`:'';
const contact=p=>p.phone?`<a class="direct" data-action="institution" href="${hrefTel(p.phone)}">${p.phone}</a><small>${escape(p.phoneLabel)}</small>`:'<small>Телефон не подтверждён</small>';
const pictures={all:'service-road',temple:'service-chapel',morgue:'service-documents',cemetery:'angel',crematory:'service-1',hall:'ceremony-light',columbarium:'calla'};
for(const [type,[slug,heading]] of [['all',['','Адреса и карта']],...Object.entries(types)]) {
  const list=places.filter(x=>type==='all'||x.type===type);
  page(atlas+(slug?slug+'/':''),heading+' Москвы и Московской области','Найти учреждение по городу, названию или адресу. Контакты и маршруты на карте.',()=>`
    <div class="atlas-banner"><img alt="" src="${root}assets/${pictures[type]}.webp" fetchpriority="high"><div class="wrap atlas-head">${crumbs(knowledge,...(slug?[directory]:[]),[null,heading])}
      <h1>${slug?heading:'Адреса <em>и карта</em>'}</h1>
      <p class="sub">Москва и Подмосковье · В списке ${list.length} · На карте ${list.filter(mapped).length}</p>
      <nav class="tabs" aria-label="Вид учреждения">
        <a href="${root+atlas}" ${!slug?'aria-current="page"':''}>Все адреса</a>
        ${Object.values(types).map(([id,t])=>`<a href="${root+atlas+id}/" ${slug===id?'aria-current="page"':''}>${t}</a>`).join('')}
      </nav>
    </div>
    </div><section class="paper directory" data-kind="${slug}" data-base="${root+atlas}"><div class="wrap">
      <div class="filters">
        <label>${icon('M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0ZM16 16l6 6')}<input type="search" aria-label="Поиск по названию, городу или адресу" placeholder="Название или адрес"></label>
        <select id="area" aria-label="Регион"><option value="">Оба региона</option><option value="msk">Москва</option><option value="mo">Московская область</option></select>
        <button id="clear" class="under">Сбросить</button>
        <button id="fit" type="button" class="under">Вся карта</button>
        </div><div class="quick-filters" hidden>
        <label><input id="has-phone" type="checkbox"> Есть телефон</label>
        <label><input id="has-point" type="checkbox"> Есть на карте</label>
        <span id="count" role="status"></span>
      </div>
      <p id="load-warning" role="status" hidden>Не удалось загрузить весь список. Ниже доступны основные карточки и указатель по регионам.</p>
      <p class="area-note" role="status" hidden></p><button class="under map-toggle" aria-expanded="false" aria-controls="map" hidden>Показать карту</button><div class="directory-grid">
        ${mapPanel()}
        <div class="results" tabindex="0" role="region" aria-label="Список учреждений">
          <div class="empty" hidden><h3>Совпадений пока нет</h3><p>Попробуйте другое название или снимите ограничение по региону.</p>${link(atlas+'?area=all','Все адреса','under')}</div>
          ${list.filter(p=>detailed.includes(p)).map((p,i)=>`<article ${coords(p)} data-city="${escape(p.city)}" data-region="${p.region}" data-query="${escape([p.name,p.address,p.city,p.slug,queryTags(p,types)].join(' '))}">
            ${mapped(p)?`<button type="button" class="locate" aria-label="Показать на карте — ${escape(p.name)}">${num(i)}</button>`:'<span></span>'}
            <div><p class="kicker">${categoryName(p)||types[p.type][2]} · ${escape(p.city)}</p>
            <h3><a href="${root+placePath(p)}">${escape(p.name)}</a></h3>
            <p>${escape(p.address)}</p>${contact(p)}
            <div class="actions">${link(placePath(p),'Подробнее','under')}<a class="external" href="${escape(route(p))}" data-action="route" target="_blank" rel="noopener">${pin} ${mapped(p)?'Маршрут':'Поиск адреса'}</a></div>
            </div></article>`).join('')}
          <button type="button" class="btn" id="more-results" hidden>Показать ещё</button>
        </div>
      </div>
      <p class="caption">Метки показывают примерное расположение. Перед поездкой уточните вход. Все записи доступны в указателях по регионам.</p>
      <p class="caption actions">${link(atlas+'moskva/','Москва','under')}${link(atlas+'oblast/','Подмосковье','under')}${link('kontakty/ispravlenie/','Сообщить об ошибке','under')}</p>
    </div></section>
    ${slug?agencyHelp(types[type][3],types[type][4]):`<div class="wrap bottom-note">${link(guides,'Что спросить перед поездкой','under')} ${link('uslugi/','Услуги агентства','under')}</div>`}`,true);
}

for (const p of detailed){
  const [slug,group,kind,id,text,q1,q2]=types[p.type];
  page(placePath(p),p.name+(p.phone?' — адрес и телефон':' — адрес и источник'),p.address+'. '+(p.phone?p.phoneLabel+' '+p.phone+'. ':'')+'Как добраться и что уточнить.',a=>`
    <div class="atlas-banner"><img alt="" src="${a}${pictures[p.type]}.webp"><div class="wrap place-title">${crumbs(knowledge,directory,[atlas+slug+'/',group])}
      <p class="kicker">${categoryName(p)||kind} · ${escape(p.city)}</p>
      <h1>${escape(p.name)}</h1></div>
    </div>
    <section class="block paper"><div class="wrap facts">
      <article ${coords(p)}>
        <h2>Как <em>добраться</em></h2>
        <p class="place-address">${escape(p.address)}</p>
        <dl>${p.phone?`<dt>${escape(p.phoneLabel)}</dt><dd><a class="tel" data-action="institution" href="${hrefTel(p.phone)}">${p.phone}</a></dd>`:'<dt>Телефон</dt><dd>Уточните контакты в источнике</dd>'}
        <dt>Время работы</dt><dd class="place-hours">${escape(p.hours||'Уточните часы приёма перед поездкой.')}</dd></dl>
        <p class="place-info">${escape(p.info)}</p>
        <div class="actions"><a href="${escape(route(p))}" data-action="route" target="_blank" rel="noopener" class="btn">${pin} ${mapped(p)?'Построить маршрут':'Найти адрес в Яндекс Картах'}</a><button type="button" class="under" id="share">Поделиться</button><button type="button" class="under" data-print>Распечатать</button></div>
        <span id="feedback" role="status"></span>
      </article>
      <div>${mapped(p)?mapPanel():'<div class="no-point">Точная точка не подтверждена. Сверьте адрес с учреждением до выезда.</div>'}<p class="caption">${mapped(p)?'Метка служит ориентиром. Уточните место входа или въезда.':''}</p></div>
    </div>
    <div class="wrap checklist"><h3>Что спросить до поездки</h3><ul><li>${q1}</li><li>${q2}</li></ul>
      <p class="caption"><a href="${escape(p.source)}" target="_blank" rel="noopener">Источник сведений ${arrow}</a> Сверено ${p.checked.split('-').reverse().join('.')} по опубликованным данным. ${link(atlas+slug+'/','Все адреса раздела')}</p>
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
additionalPages({page,link,call,crumbs,intro,escape,agencyHelp,articles,pages,places,placePath:p=>atlas+paths.get(p.slug),types,root:()=>root});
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
  <div class="paths">${[['Морг Боткинской больницы',placePath(places.find(p=>p.slug==='botkinskaya')),'perevozka'],['Хованский крематорий',placePath(places.find(p=>p.slug==='khovanskiy')),'kremaciya'],['Ваганьковское кладбище',placePath(places.find(p=>p.slug==='vagankovskoe')),'pohorony']].map(([label,url,id])=>`<div>${link(url,label)}${link('uslugi/'+id+'/',serviceData[id].title)}<span>${id==='kremaciya'?'Уточнить стоимость у агента':id==='pohorony'?'Обсудить похороны с агентом':'Обсудить маршрут с агентом'}</span></div>`).join('')}</div>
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
    if(!fs.existsSync(file)||url.hash&&!url.hash.startsWith('#place=')&&!fs.readFileSync(file,'utf8').includes('id="'+url.hash.slice(1)+'"')) throw Error(path+' → '+link);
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
lines.push('## Реализованные карточки учреждений','',...detailed.map(p=>'- ['+p.name+'](../'+placePath(p)+'index.html) — /'+placePath(p)),'');
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/structure.md',lines.join('\n'));
console.log('Проверены внутренние ссылки. Страниц собрано', pages.size);
