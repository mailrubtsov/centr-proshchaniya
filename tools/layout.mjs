import fs from 'node:fs';
import {firstSteps, familyLibrary} from './home-family.mjs';
import {homeAtlas} from './home-atlas.mjs';
import {care} from './home-care.mjs';
import {services, costs, gallery, feedback} from './home-offer.mjs';
const home=fs.readFileSync(new URL('./home.html',import.meta.url),'utf8');
const sprite=home.match(/<svg xmlns[\s\S]*?<\/svg>/)[0];
const mast=home.match(/<header[\s\S]*?<\/header>/)[0];
export const cityDialog=home.match(/<dialog id="city-dialog"[\s\S]*?<\/dialog>/)[0];
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
const menu=[
  ['services','Услуги','service-0',[
    ['Организация',['Все услуги','uslugi/'],['Похороны','uslugi/pohorony/'],['Кремация','uslugi/kremaciya/'],['Выезд агента','uslugi/agent/'],['Помощь с документами','uslugi/dokumenty/'],['Составить смету','smeta/']],
    ['Дорога и церемония',['Перевозка умершего','uslugi/perevozka/'],['В другой город','uslugi/mezhgorod/'],['Транспорт для близких','uslugi/transport/'],['Зал прощания','uslugi/zal/'],['Отпевание','uslugi/otpevanie/'],['Оформление цветами','uslugi/oformlenie/'],['Поминки','uslugi/pominki/']]
  ],'uslugi/'],
  ['goods','Товары','goods-4',[
    ['Принадлежности',['Гробы','katalog/groby/'],['Кресты','katalog/kresty/'],['Урны','katalog/urny/'],['Текстиль и одежда','katalog/prinadlezhnosti/']],
    ['Оформление',['Венки','katalog/venki/'],['Корзины с цветами','katalog/korziny/'],['Все категории','katalog/']]
  ],'katalog/'],
  ['map','Адреса и карта','hall',[
    ['Где найти',['Морги','baza-znaniy/adresa/morgi/'],['Крематории','baza-znaniy/adresa/krematorii/'],['Кладбища','baza-znaniy/adresa/kladbishcha/'],['Храмы','baza-znaniy/adresa/hramy/']],
    ['Перед поездкой',['Залы прощания','baza-znaniy/adresa/zaly/'],['Колумбарии','baza-znaniy/adresa/kolumbarii/'],['Все адреса на карте','baza-znaniy/adresa/?view=map'],['Что взять в морг','baza-znaniy/pamyatki/v-morg/']]
  ],'baza-znaniy/adresa/'],
  ['help','База знаний','memory',[
    ['С чего начать',['Первые действия','pervye-shagi/'],['Регистрация смерти','baza-znaniy/pamyatki/registraciya/'],['Пособие','baza-znaniy/pamyatki/posobie/'],['Как избежать навязывания','baza-znaniy/pamyatki/zashchita/']],
    ['Планирование',['Похороны или кремация','baza-znaniy/pamyatki/vybor/'],['Традиции','baza-znaniy/pamyatki/tradicii/'],['Все памятки','baza-znaniy/pamyatki/'],['База знаний','baza-znaniy/']]
  ],'baza-znaniy/'],
  ['about','Агентство','agency',[
    ['Наш центр',['О нас','o-centre/'],['Где мы работаем','geografiya/'],['Пожелания семьи','#memory']],
    ['Контакты',['Офис в Мытищах','kontakty/'],['Сообщить об ошибке','kontakty/ispravlenie/'],['Контакты агентства','kontakty/']]
  ],'o-centre/']
];
export function navigation(root){
 return `<nav class="wrap" id="navigation" aria-label="Основное меню">
 <a href="${root}pervye-shagi/" class="nav-start">Если умер близкий ${arrow}</a>
 ${menu.map(([id,label,image,groups,url])=>`<div class="nav-group">
  <button class="nav-trigger" aria-expanded="false" aria-controls="nav-${id}">${label}<svg aria-hidden="true"><use href="#chevron"/></svg></button>
  <div class="mega" id="nav-${id}" hidden>
    ${groups.map(([group,...items])=>`<div><p class="kicker">${group}</p>${items.map(([t,d])=>`<a href="${root}${d}">${t}</a>`).join('')}</div>`).join('')}
    <a class="mega-photo" href="${root}${url}"><img width="380" height="158" src="${root}assets/${image}.webp" loading="lazy" alt=""><span>${label} ${arrow}</span></a>
  </div></div>${id==='services'?`<a href="${root}${root?'ceny/':'#cost'}">Цены</a>`:''}`).join('\n')}
  <a href="${root}kontakty/">Контакты</a>
  <a class="site-search" href="${root}poisk/" aria-label="Поиск по сайту"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Поиск</span></a>
  <div class="mobile-links"><a href="tel:+74951577629">Позвонить агенту</a><button class="copy-tel">Скопировать номер</button><span class="copy-feedback" role="status"></span></div>
 </nav><noscript><a class="fallback-nav" href="${root}karta-sayta/">Все разделы сайта</a></noscript>`;
}
export function header(root){
 return sprite+mast.replace('href="#top"','href="'+root+'"').replace('src="assets/', 'src="'+root+'assets/').replace('<!-- navigation -->',navigation(root));
}
export function foot(root){
 return `<nav class="footlinks wrap" aria-label="Разделы в подвале">${[['Первые шаги','pervye-shagi/'],['Смета','smeta/'],['Справочник','baza-znaniy/adresa/'],['Памятки','baza-znaniy/pamyatki/'],['Поиск','poisk/'],['Все разделы','karta-sayta/'],['Данные сайта','privacy/']].map(([t,u])=>`<a href="${root}${u}">${t}</a>`).join('')}</nav>`
}
export function homepage(types,places,articles){
 const styles = ['home-offer','home-atlas','home-family','home-care'];
 const assets = [
   ...styles.map(file=>`<link rel="stylesheet" href="assets/${file}.css?v=10">`),
   ...['matching', ...styles].map(file=>`<script defer src="assets/${file}.js?v=10"></script>`)
 ].join('\n  ');
 const blocks={
   navigation:navigation(''), 'footer-links':foot(''), 'chapter-assets':assets,
   first:firstSteps(articles), services, costs, care, gallery,
   atlas:homeAtlas(types,places), library:familyLibrary(articles), feedback
 };
 return home.replace(/<!-- ([a-z-]+) -->/g,(tag,k)=>blocks[k]??tag);
}
