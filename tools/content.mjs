import {routes} from './routes.mjs';
import {productList} from './catalog.mjs';
import {priceList} from './prices.mjs';
const org = 'https://yandex.ru/maps/org/tsentr_dostoynogo_proshchaniya/50511127882/';
const atlas = 'baza-znaniy/adresa/';
const library = 'baza-znaniy/pamyatki/';
const goods = [
  ['groby','Гробы','goods-13','Обсудите с агентом размеры и требования места прощания. Уточните материал, обивку и оформление.','Спросите, включены ли постель, подушка, покрывало, доставка и перенос. Попросите фотографию конкретной модели.'],
  ['venki','Венки','goods-4','Решите, нужны ли живые цветы или композиция, которую можно оставить надолго. Уточните размеры для перевозки и размещения в зале.','Согласуйте цветовую гамму и точное написание имён на ленте. Уточните цену ленты и подставки отдельно.'],
  ['korziny','Корзины с цветами','goods-16','Корзину удобно поставить у портрета или у входа в зал. Оставьте свободный проход для близких.','Уточните высоту с ручкой, устойчивость основания и возможную замену сезонных цветов. Согласуйте время доставки.'],
  ['kresty','Кресты','goods-12','Выберите материал и внешний вид с учётом традиций семьи. Заранее обсудите с администрацией кладбища возможность установки.','Проверьте фамилию, имя и даты на табличке. Уточните, входят ли табличка, доставка и установка в цену.'],
  ['prinadlezhnosti','Текстиль и одежда','memory','Выберите привычные для близкого вещи или обсудите новый комплект. До покупки проверьте список, который выдали в отделении.','Уточните размер, состав комплекта, кому и до какого времени передать вещи. Попросите отдельно указать цену покрывала и дополнительных принадлежностей.'],
  ['urny','Урны','service-1','Перед выбором уточните в крематории порядок выдачи, а в месте захоронения допустимые размеры. Для колумбария важны внутренние размеры ниши.','Попросите сравнить материалы и варианты оформления. Проверьте стоимость надписи, передачи урны и услуг по размещению.']
];
export function additionalPages({page,link,call,crumbs,intro,escape,agencyHelp,articles,pages,places,placePath,types,root}){
 const relation = pairs => `<div class="links">${pairs.map(([url,label])=>link(url,label)).join('')}</div>`;
 const actions = `<button class="under" type="button" data-print>Распечатать</button>`;
 const titleBlock = (title,desc,trail=[])=>`<div class="wrap">${crumbs(...trail,[null,title])}<h1>${title}</h1><p class="lead">${desc}</p></div>`;
 const articleLink = g=>[g.path+'/',escape(g.title)];
 const first=articles.filter(x=>x.path.startsWith('pervye-shagi/'));
 const rest=articles.filter(x=>!first.includes(x));
 page('pervye-shagi/','Если умер близкий человек','Первые действия дома, в больнице, в общественном месте или в другом городе.',()=>`
 <div class="wrap">${crumbs([null,'Первые шаги'])}<h1>Если умер <em>близкий человек</em></h1>
 <p class="lead">Если человек не реагирует, сразу наберите <a class="emergency" href="tel:112">112</a>. Следуйте указаниям диспетчера.</p></div>
 <section class="paper block"><div class="wrap"><h2>Где это <em>произошло?</em></h2>
 <div class="situations">${first.map((x,i)=>`<a href="${root()}${x.path}/"><img width="74" height="74" src="${root()}assets/step-${['call','notes','care','docs'][i]}.svg" alt=""><span>${({'doma':'Дома','v-bolnice':'В больнице','v-drugom-gorode':'В другом городе','v-obshchestvennom-meste':'В общественном месте'})[x.path.split('/')[1]]}</span><b aria-hidden="true">↗</b></a>`).join('')}</div>
 ${relation([[atlas+'morgi/','Найти телефон морга'],[library,'Памятки и документы']])}</div></section>
 ${agencyHelp('pohorony','Когда будете готовы, обсудим, что нужно организовать и что можно отложить.')}`);
 page(library,'Памятки для семьи','Короткие инструкции о документах, расходах и организации прощания со ссылками на источники.',()=>`
 ${titleBlock('Памятки для семьи','Выберите вопрос. Любую памятку можно распечатать для близких.',[['baza-znaniy/','База знаний']])}
 <section class="paper block"><div class="wrap shelf">${[...new Set(articles.map(g=>g.topic))].map(topic=>`<article><h2>${escape(topic)}</h2>${relation(articles.filter(g=>g.topic===topic).map(articleLink))}</article>`).join('')}</div></section>
 <div class="wrap bottom-note">${link(atlas,'Адреса и телефоны','under')}${link('smeta/','Составить смету','under')}</div>`);
 for(const guide of articles){
  const urgent=first.includes(guide);
  const relatedType=({'v-morg':'morgue','urna':'crematory','kolumbariy':'columbarium','zal':'hall','tradicii':'temple','rodstvennoe-zahoronenie':'cemetery'})[guide.path.split('/').pop()];
  const category=types[relatedType];
  const related=rest.filter(x=>x!==guide).sort((a,b)=>Number(b.topic===guide.topic)-Number(a.topic===guide.topic)).slice(0,2);
  page(guide.path+'/',guide.title,guide.intro,()=>`<article class="reader">
    <div class="wrap place-title">${crumbs([library,'Памятки'],...(urgent?[['pervye-shagi/','Первые шаги']]:[]),[null,escape(guide.topic)])}
    <h1>${escape(guide.title)}</h1><p class="lead">${escape(guide.intro).replace(/\b112\b/g,'<a class="emergency" href="tel:112">112</a>')}</p></div>
    <div class="paper block"><div class="wrap read-body">
      <div><ol class="read-steps">${guide.steps.map(([t,b])=>`<li><h2>${escape(t)}</h2><p>${escape(b).replace(/\b112\b/g,'<a href="tel:112">112</a>')}</p></li>`).join('')}</ol>
      ${urgent?'<div class="later-help"><h2>Что можно отложить</h2><p>Выбор цветов, музыки, оформления и меню можно обсудить позже вместе с близкими. Сначала уточните, где находится человек и с кем держать связь.</p></div>':''}</div>
      <aside><p class="kicker">Сохранить памятку</p><div class="actions">${actions}<button class="under" data-copy>Скопировать ссылку</button></div><p role="status" data-feedback></p>
      <p class="kicker">Источники</p>${guide.sources.map(([label,url])=>`<a class="source" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`).join('')}
      <p class="caption">Материал подготовлен 12.12.2026. Перед поездкой уточните условия в учреждении.</p></aside>
    </div></div></article>
    <section class="wrap block"><h2>Может <em>пригодиться</em></h2>${relation([...related.map(articleLink),category?[atlas+category[0]+'/',category[1]+' на карте']:[atlas,'Найти учреждение'],['uslugi/','Узнать, с чем поможет агент']])}</section>`)
 }
 page('katalog/','Ритуальные товары','Как выбрать принадлежности для похорон и кремации. Вопросы о комплектации, размерах и доставке.',()=>`${titleBlock('Ритуальные товары','Начните с того, что нужно семье. Фотографии показывают виды изделий. Модель, наличие и стоимость уточняйте у агента.')}
 <div class="wrap goods-list">${goods.map(([slug,t,img])=>`<a href="${root()}katalog/${slug}/"><img width="560" height="420" loading="lazy" src="${root()}assets/${img}.webp" alt=""><h3>${t} ↗</h3></a>`).join('')}</div>
 <div class="wrap links">${link('katalog/zakaz/','Как согласовать заказ')+link('katalog/dostavka/','Вопросы о доставке')}</div>
 ${agencyHelp('pohorony','Расскажите о пожеланиях и бюджете. Можно обсудить выбор одного изделия.')}`)
 for(const [slug,t,img,desc,more] of goods){
  page('katalog/'+slug+'/',t+' для прощания',desc,a=>`<div class="wrap">${crumbs(['katalog/','Товары'],[null,t])}</div>
  <div class="wrap halves product-hero"><div><p class="kicker">Помощь с выбором</p><h1>${t}</h1><p class="lead">${desc}</p>${call('Уточнить наличие и цену')}</div>
  <img src="${a}${img}.webp" alt="${['urny','prinadlezhnosti'].includes(slug)?'':'Пример оформления'}"></div>
  ${productList(slug,a)}
  <div class="paper block"><div class="wrap halves"><h2>Что уточнить <em>при заказе</em></h2><article>${priceList(slug)}<p>${more}</p><p>Уточните, что входит в итоговую сумму. Попросите указать изделие, все дополнения и стоимость доставки отдельными строками.</p>${link('smeta/','Добавить расходы в смету','under')}</article></div></div><div class="wrap bottom-note">${link('katalog/','Все категории','under')}</div>`)
 }
 const spreads=[
 ['uslugi/agent/','Выезд ритуального агента','agency','Обсудить организацию можно по телефону, у вас дома или в офисе в Мытищах. Время встречи и условия выезда согласуйте заранее.',
 'До встречи','Назовите город и удобное время. Спросите имя сотрудника и сколько стоит выезд. Если вам нужен совет по одному вопросу, так и скажите.',
 'Во время разговора','Обсудите формат прощания и бюджет. Попросите записать, что берёт на себя агент и какие суммы предстоит оплатить в учреждениях.',[['smeta/','Подготовить смету'],['kontakty/','Как нас найти']]],
 ['uslugi/dokumenty/','Помощь с документами','memory','Если вы уже получили документы в больнице или морге, назовите агенту их заголовки. Это поможет понять, с чего начать.',
 'Что уточнить','Спросите, где получить свидетельство, в какие часы и кто может это сделать. Проверьте написание имени и даты.',
 'Что можно поручить','Обсудите, какие действия возможны с участием представителя, где нужно личное присутствие и какие расходы возникнут.',[[library+'med-svidetelstvo/','Медицинское свидетельство'],[library+'registraciya/','Регистрация смерти']]],
 ['ceny/','Стоимость прощания','service-0','Сумма зависит от места прощания, маршрута и того, что семья хочет поручить агентству. Можно начать с бюджета, который вам комфортен.',
 'Работа агентства','Попросите перечислить организацию церемонии, транспорт, работу бригады и принадлежности. Сравнивайте одинаковый состав услуг.',
 'Отдельные расходы','Уточните оплату зала, крематория или работ на кладбище. Спросите, какие суммы платят напрямую и в каких случаях итог может измениться.',[['smeta/','Составить смету'],['uslugi/','Выбрать услугу'],[library+'posobie/','Пособие на погребение']]],
 ['o-centre/','Центр Достойного Прощания','agency','Помогаем семьям в Москве и Московской области подготовить похороны, кремацию и перевозку. Офис находится в Мытищах.',
 'Разговор с агентом','Можно начать с одного вопроса. Расскажите, где находится близкий и что уже удалось узнать. Вместе определим, какие звонки и встречи предстоят.',
 'Решение за семьёй','Вы выбираете место, формат и детали прощания. Обсудите с агентом, что хотите организовать сами и по каким пунктам нужна помощь.',[['kontakty/','Контакты офиса'],['uslugi/agent/','Встреча с агентом'],['geografiya/','Территория работы']]],
 ['geografiya/','Москва и Подмосковье','hall','Работаем по всей Москве и Московской области. Для обсуждения маршрута достаточно назвать населённый пункт и то, что вы уже знаете.',
 'Если адресов несколько','Сообщите, где состоится выдача, планируете ли прощание в зале или храме и куда поедут близкие после церемонии.',
 'Если вы далеко','Уточните у агента, что можно согласовать по телефону, когда нужно приехать и кто встретит родственников.',[[atlas+'moskva/','Учреждения Москвы'],[atlas+'oblast/','Учреждения области'],['uslugi/perevozka/','Перевозка']]],
 ['kontakty/','Связаться с агентством','agency','+7 (495) 157-76-29 · Круглосуточно. Помощь в Москве и всей Московской области.',
 'Офис в Мытищах','Московская область, Мытищи, ул. Матросова, 13. Перед поездкой позвоните и согласуйте время встречи.',
 'О чём спросить','Опишите ситуацию своими словами. Агент подскажет следующий шаг, уточнит адреса и поможет обсудить расходы.',[['uslugi/agent/','Выезд агента'],['kontakty/ispravlenie/','Сообщить об ошибке в справочнике']]],
 ['kontakty/ispravlenie/','Уточнить сведения','memory','Если вы заметили ошибку в адресе, номере или графике учреждения, сообщите об этом агенту по телефону.',
 'Что сообщить','Достаточно названия учреждения, города и того, что изменилось. Называть имена близких и сведения из документов не нужно.',
 'Если вы уже в пути','Откройте первоисточник в карточке и свяжитесь с учреждением напрямую. Уточните адрес корпуса и вход.',[[atlas,'Найти учреждение']]],
 ['privacy/','Данные на сайте','calla','Вы можете читать памятки и пользоваться планировщиком без регистрации. Расчёт выполняется в вашем браузере.',
 'Что остаётся в браузере','После выбора города сайт запоминает его в этом браузере. В пределах вкладки сохраняется информация о показе заставки и подсказки. Удалить выбор можно в настройках данных сайта.',
 'Внешние сервисы','Сайт размещён на GitHub Pages. Когда загружается карта, браузер запрашивает её фрагменты у OpenStreetMap. Маршрут и фотографии открываются на Яндекс Картах. Эти сервисы получают технические данные соединения.',[['kontakty/','Задать вопрос агентству']]]
 ];
 for(const [path,t,img,desc,a,b,c,d,items] of spreads){
  page(path,t,desc,()=>intro('Центр Достойного Прощания',t,desc,img,path==='privacy/'?'':call('Позвонить агенту')+(path==='ceny/'?link('smeta/','Составить смету','under'):''))+`<section class="paper block"><div class="wrap halves"><article>${path==='ceny/'?priceList('pohorony','kremaciya','perevozka'):''}<h2>${a}</h2><p>${b}</p>${['o-centre/','kontakty/'].includes(path)?`<a class="under" href="${org}" target="_blank" rel="noopener">${path==='kontakty/'?'Открыть на Яндекс Картах':'Фото и отзывы на Яндексе'} ↗</a>`:''}</article><article><h2>${c}</h2><p>${d}</p>${relation(path==='ceny/'?[...items,['ceny/oplata/','Как проверить условия оплаты']]:items)}</article></div></section>`)
 }
 routes({page,intro,call,link,placePath,places,types});
 const entries=[['','Главная','Центр Достойного Прощания'],...[...pages].map(([path,html])=>{
  const label=html.match(/<title>(.*?) \|/)[1];
  const desc=html.match(/name="description" content="([^"]*)"/)[1];
  const p=places.find(x=>placePath(x)===path);
  return [path,label,desc,p ? [p.city,p.region==='mo'?'Московская область':'Москва',p.address,...(p.aliases||[])].join(' ') : ''];
 })];
 const index=()=>entries.map(([path,t,d,city])=>`<a href="${root()}${path}" data-result="${city ? escape(city) : d}"><span>${t}</span><small>${d}</small></a>`).join('');
 page('poisk/','Поиск по сайту','Найдите памятку, услугу или контакты учреждения по названию и адресу.',()=>`${titleBlock('Поиск по сайту','Начните вводить название места, адрес или тему.')}
 <section class="paper block"><div class="wrap">
 <label class="site-query">Что вы ищете?<input type="search" autocomplete="off" placeholder="Например, кремация или Мытищи"></label>
 <p role="status" id="matches"></p><div class="site-results">${index()}</div></div></section>`);
 page('karta-sayta/','Все разделы сайта','Оглавление с услугами, контактами, адресами и памятками.',()=>`
 ${titleBlock('Все разделы','Здесь собраны все доступные страницы для семьи.')}
 <section class="block paper"><div class="wrap shelf">
 ${[['Помощь и услуги',u=>!u.startsWith('baza-znaniy/')&&!u.startsWith('katalog/')],['Ритуальные товары',u=>u.startsWith('katalog/')],['База знаний',u=>u.startsWith('baza-znaniy/')&&!u.startsWith(atlas)],['Адреса и карта',u=>u.startsWith(atlas)]].map(([t,test])=>`<article><h2>${t}</h2>${relation(entries.filter(([u])=>test(u)))}</article>`).join('')}</div></section>`);
}
