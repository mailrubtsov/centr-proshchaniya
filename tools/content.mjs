import {routes} from './routes.mjs';
import {productList} from './catalog.mjs';
import {priceList} from './prices.mjs';
const org = 'https://yandex.ru/maps/org/tsentr_dostoynogo_proshchaniya/50511127882/';
const atlas = 'baza-znaniy/adresa/';
const library = 'baza-znaniy/pamyatki/';
const goods = [
  {
    slug:'groby', title:'Гробы', image:'goods-13', hint:'Размеры, отделка и комплектация',
    desc:'Сначала уточните размеры и требования места прощания. Затем можно сравнить отделку и выбрать, что войдёт в комплект.',
    questions:['Какой размер подойдёт и кто поможет его проверить?', 'Входят ли в цену постель, подушка и покрывало?', 'Сколько стоят доставка и перенос до места прощания?'],
    guide:['v-morg','Что взять с собой в морг']
  },
  {
    slug:'venki', title:'Венки', image:'goods-4', hint:'Цветы, форма и надпись на ленте',
    desc:'Можно начать с любимых цветов близкого человека. Если венок от нескольких семей, заранее согласуйте подпись на ленте.',
    questions:['Какие живые или искусственные цветы доступны к нужной дате?', 'Какой высоты будет венок вместе с подставкой?', 'Сколько стоит лента и как проверить надпись до печати?'],
    guide:['cvety','Какие цветы принести на прощание']
  },
  {
    slug:'korziny', title:'Корзины с цветами', image:'goods-16', hint:'Состав, высота и место в зале',
    desc:'Подумайте, где будет стоять корзина. У портрета важна высота цветов, у входа в зал — ширина свободного прохода.',
    questions:['Каковы ширина корзины и высота вместе с ручкой?', 'Чем можно заменить сезонные цветы и как изменится цена?', 'Кто примет корзину в зале и в какое время?'],
    guide:['zal','Как выбрать зал прощания']
  },
  {
    slug:'kresty', title:'Кресты', image:'goods-12', hint:'Материал, табличка и установка',
    desc:'Если семья выбрала крест, уточните у администрации кладбища условия установки. Затем обсудите материал и оформление.',
    questions:['Какие размеры и крепления подходят для участка?', 'Как проверить имя и даты на табличке до изготовления?', 'Что входит в цену креста и сколько стоит установка?'],
    guide:['rodstvennoe-zahoronenie','Захоронение в семейную могилу']
  },
  {
    slug:'prinadlezhnosti', title:'Текстиль и одежда', image:'memory', hint:'Личные вещи и состав комплекта',
    desc:'Можно выбрать привычные для близкого вещи. Перед покупкой сверьтесь со списком отделения и посмотрите, что уже есть дома.',
    questions:['Какие вещи можно принести из дома?', 'Что входит в комплект и как уточнить размер?', 'Где, кому и до какого времени передать одежду?'],
    guide:['v-morg','Что взять с собой в морг']
  },
  {
    slug:'urny', title:'Урны', image:'service-1', hint:'Размеры для ниши и оформление',
    desc:'Уточните в крематории, входит ли урна в стоимость. Если семья выбрала колумбарий, узнайте внутренние размеры ниши.',
    questions:['Какие размеры и материалы подойдут для выбранного места?', 'Входит ли надпись в стоимость урны?', 'Когда и где можно получить урну и какие документы понадобятся?'],
    guide:['urna','Как получить урну с прахом']
  }
];
export function additionalPages({page,link,call,crumbs,intro,escape,agencyHelp,articles,pages,places,placePath,types,root}){
 const relation = pairs => `<div class="links">${pairs.map(([url,label])=>link(url,label)).join('')}</div>`;
 const actions = `<button class="under" type="button" data-print>Распечатать</button>`;
 const titleBlock = (title,desc,trail=[])=>`<div class="wrap">${crumbs(...trail,[null,title])}<h1>${title}</h1><p class="lead">${desc}</p></div>`;
 const articleLink = g=>[g.path+'/',escape(g.title)];
 const first=articles.filter(x=>x.path.startsWith('pervye-shagi/'));
 const rest=articles.filter(x=>!first.includes(x));
 page('pervye-shagi/','Если умер близкий человек','Первые действия дома, в больнице, в общественном месте или в другом городе.',()=>{
   const situations={
     'doma':['Дома','Что сказать диспетчеру и о чём спросить бригаду','call'],
     'v-bolnice':['В больнице','Что узнать в отделении и куда позвонить','notes'],
     'v-drugom-gorode':['В другом городе','Что можно выяснить до поездки','docs'],
     'v-obshchestvennom-meste':['В общественном месте','Как указать место и с кем связаться','care']
   };
   return `<section class="kb-first">
    <img class="kb-flower" src="${root()}assets/calla.webp" alt="" fetchpriority="high">
    <div class="wrap">${crumbs([null,'Первые шаги'])}
      <h1>Если умер <em>близкий человек</em></h1>
      <div class="kb-urgent">
        <p>Если человек не реагирует, сразу наберите <strong>112</strong>. Следуйте указаниям диспетчера.</p>
        <a href="tel:112" class="btn" aria-label="Позвонить в экстренные службы по номеру 112"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h3l2 5-2 2c1 3 3 5 6 6l2-2 5 2v3q0 2-2 2C11 20 4 13 3 5q0-2 2-2Z"/></svg>Экстренная помощь · 112</a>
      </div>
    </div>
   </section>
   <section class="paper block kb-options"><div class="wrap">
    <h2>Где это <em>произошло?</em></h2>
    <div class="situations">${first.map(x=>{
      const [name,hint,icon]=situations[x.path.split('/')[1]];
      return link(x.path+'/',`<img width="74" height="74" src="${root()}assets/step-${icon}.svg" alt=""><span>${name}<small>${hint}</small></span>`);
    }).join('')}</div>
    <div class="kb-next">${link(atlas+'morgi/','Найти телефон морга','under')}${link(library,'Памятки и документы','under')}</div>
   </div></section>
   <section class="wrap block kb-guides">
     <div class="kb-visual"><img src="${root()}assets/service-consult.webp" loading="lazy" width="960" height="780" alt=""></div>
     <div><p class="kicker">После разговора со службами</p><h2>Что <em>записать</em></h2>
       <ol class="kb-notes"><li>Название учреждения, адрес и корпус, куда нужно приехать.</li><li>Имя и телефон сотрудника, с которым вы говорили.</li><li>Какие документы взять и в какое время вас примут.</li></ol>
       ${link(library+'v-morg/','Что взять с собой в морг','under')}
     </div>
   </section>
   <div class="kb-support">${agencyHelp('pohorony','Когда будете готовы, обсудим, что нужно организовать и что можно отложить.')}</div>`;
 });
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
 const catalogHero = (a,title,desc,image,action,category=false)=>`
  <link rel="stylesheet" href="${a}products.css?v=10">
  <section class="catalog-cover catalog-${image}">
    <img class="catalog-photo" src="${a}${image}.webp" alt="" fetchpriority="high">
    <div class="wrap">
      ${category?crumbs(['katalog/','Товары'],[null,title]):crumbs([null,'Ритуальные товары'])}
      <div class="catalog-intro">
        <p class="kicker">${category?'Помощь с выбором':'Москва и Московская область'}</p>
        <h1>${category?title:'Ритуальные <em>товары</em>'}</h1>
        <p class="lead">${desc}</p>
        <div class="actions">${action}</div>
      </div>
    </div>
  </section>`;
 const orderLinks=()=>`<nav class="catalog-links" aria-label="Перед заказом">${link('katalog/zakaz/','Как согласовать заказ')}${link('katalog/dostavka/','Вопросы о доставке')}${link('smeta/','Составить смету')}</nav>`;
 page('katalog/','Ритуальные товары','Как выбрать принадлежности для похорон и кремации. Вопросы о комплектации, размерах и доставке.',a=>`
  ${catalogHero(a,'Ритуальные товары','Выберите, что сейчас нужно семье. В каждом разделе собраны подсказки для выбора и вопросы, которые можно задать агенту.','ceremony-flowers','<a class="btn" href="#categories">Выбрать категорию <span aria-hidden="true">↓</span></a>'+call('Обсудить выбор'))}
  <section class="wrap block catalog-shelf" id="categories">
    <h2>Что нужно <em>подобрать?</em></h2>
    <p class="lead">Фотографии служат примером. Конкретную модель, наличие и стоимость уточните у агента.</p>
    <div class="catalog-grid">${goods.map(({slug,title,image,hint})=>
      link('katalog/'+slug+'/',`<span class="catalog-thumb"><img width="560" height="420" loading="lazy" src="${a}${image}.webp" alt=""></span><span class="catalog-title">${title}<small>${hint}</small></span>`,'catalog-item')
    ).join('')}</div>
  </section>
  <section class="paper block"><div class="wrap catalog-pair">
    <div><h2>Перед <em>заказом</em></h2><p>Попросите фотографию выбранного изделия и расчёт с доставкой. Проверьте, какие принадлежности уже входят в смету на похороны.</p></div>
    ${orderLinks()}
  </div></section>
  ${agencyHelp('pohorony','Можно начать с одного изделия. Назовите город, дату прощания и сумму, в которую хотите уложиться.')}`);
 for(const {slug,title,image,desc,questions,guide} of goods){
  page('katalog/'+slug+'/',title+' для прощания',desc,a=>{
    const prices=priceList(slug);
    const models=productList(slug,a);
    const jump=prices?'Ориентиры цен':'Вопросы к агенту';
    return `
    ${catalogHero(a,title,desc,image,call('Уточнить наличие и цену')+`<a class="under" href="#choice">${jump} <span aria-hidden="true">↓</span></a>`,true)}
    ${models}
    <section class="paper block" id="choice"><div class="wrap catalog-pair">
      <div class="catalog-questions">
        <h2>Что уточнить <em>при заказе</em></h2>
        <p>Отмечайте вопросы по ходу разговора. Список можно распечатать для близких.</p>
        ${questions.map(q=>`<label><input type="checkbox"> ${q}</label>`).join('')}
        <div class="actions">${actions}<button class="under" type="button" data-copy>Скопировать ссылку</button></div>
        <p role="status" data-feedback></p>
      </div>
      <div class="catalog-cost">
        ${prices||`<h3>Стоимость урны</h3><p>Попросите указать отдельно стоимость урны, надписи и размещения в нише. Сверьте эти расходы с тем, что уже оплачено в крематории.</p>`}
        ${prices?'<p>Попросите записать дополнения и доставку отдельными строками. Сверьте итог с вашим бюджетом.</p>':''}
        ${link('smeta/','Добавить расходы в смету','under')}
      </div>
    </div></section>
    <section class="wrap block catalog-pair catalog-next">
      <div><p class="kicker">Памятка для семьи</p><h2>${guide[1]}</h2>${link(library+guide[0]+'/','Открыть памятку','under')}</div>
      <div>${orderLinks()}${link('katalog/','Все категории','under')}</div>
    </section>`;
  });
 }
 const spreads=[
 ['geografiya/','Москва и Подмосковье','hall','Работаем по всей Москве и Московской области. Для обсуждения маршрута достаточно назвать населённый пункт и то, что вы уже знаете.',
 'Если адресов несколько','Сообщите, где состоится выдача, планируете ли прощание в зале или храме и куда поедут близкие после церемонии.',
 'Если вы далеко','Уточните у агента, что можно согласовать по телефону, когда нужно приехать и кто встретит родственников.',[[atlas+'moskva/','Учреждения Москвы'],[atlas+'oblast/','Учреждения области'],['uslugi/perevozka/','Перевозка']]],
 ['kontakty/ispravlenie/','Уточнить сведения','memory','Если вы заметили ошибку в адресе, номере или графике учреждения, сообщите об этом агенту по телефону.',
 'Что сообщить','Достаточно названия учреждения, города и того, что изменилось. Называть имена близких и сведения из документов не нужно.',
 'Если вы уже в пути','Откройте первоисточник в карточке и свяжитесь с учреждением напрямую. Уточните адрес корпуса и вход.',[[atlas,'Найти учреждение']]],
 ['privacy/','Данные на сайте','calla','Вы можете читать памятки и пользоваться планировщиком без регистрации. Расчёт выполняется в вашем браузере.',
 'Что остаётся в браузере','После выбора города сайт запоминает его в этом браузере. В пределах вкладки сохраняется информация о показе заставки и подсказки. Удалить выбор можно в настройках данных сайта.',
 'Внешние сервисы','Сайт размещён на GitHub Pages. Когда загружается карта, браузер запрашивает её фрагменты у OpenStreetMap. Маршрут и фотографии открываются на Яндекс Картах. Эти сервисы получают технические данные соединения.',[['kontakty/','Задать вопрос агентству']]]
 ];
 for(const [path,t,img,desc,a,b,c,d,items] of spreads){
  page(path,t,desc,()=>intro('Центр Достойного Прощания',t,desc,img,path==='privacy/'?'':call('Позвонить агенту'))+`<section class="paper block"><div class="wrap halves"><article><h2>${a}</h2><p>${b}</p>${['o-centre/','kontakty/'].includes(path)?`<a class="under" href="${org}" target="_blank" rel="noopener">${path==='kontakty/'?'Открыть на Яндекс Картах':'Фото и отзывы на Яндексе'} ↗</a>`:''}</article><article><h2>${c}</h2><p>${d}</p>${relation(items)}</article></div></section>`)
 }
 routes({page,intro,call,link,placePath,places,types});
 const entries=[['','Главная','Центр Достойного Прощания'],...[...pages].filter(([key])=>!key.includes("/spisok-")).map(([path,html])=>{
  const label=html.match(/<title>(.*?) \|/)[1];
  const desc=html.match(/name="description" content="([^"]*)"/)[1];
  const p=places.find(x=>placePath(x)===path);
  return [path,label,desc,p ? [p.city,p.region==='mo'?'Московская область':'Москва',p.address,...(p.aliases||[])].join(' ') : ''];
 })];
 const index=()=>entries.map(([path,t,d,city])=>`<a href="${root()}${path}" data-result="${city ? escape(city) : d}"><span>${t}</span><small>${d}</small></a>`).join('');
 page('poisk/','Поиск по сайту','Найдите памятку, услугу или контакты учреждения по названию и адресу.',()=>`${titleBlock('Поиск по сайту','Начните вводить название места, адрес или тему.')}
 <section class="paper block"><div class="wrap">
 <label class="site-query">Что вы ищете?<input type="search" autocomplete="off" placeholder="Например, кремация или Мытищи"></label>
 <p role="status" id="matches"></p><a id="search-atlas" class="under" href="../baza-znaniy/adresa/">Поиск по всем учреждениям</a><div class="site-results">${index()}</div></div></section>`);
 page('karta-sayta/','Все разделы сайта','Оглавление с услугами, контактами, адресами и памятками.',()=>`
 ${titleBlock('Все разделы','Здесь собраны все доступные страницы для семьи.')}
 <section class="block paper"><div class="wrap shelf">
 ${[['Помощь и услуги',u=>!u.startsWith('baza-znaniy/')&&!u.startsWith('katalog/')],['Ритуальные товары',u=>u.startsWith('katalog/')],['База знаний',u=>u.startsWith('baza-znaniy/')&&!u.startsWith(atlas)],['Адреса и карта',u=>u.startsWith(atlas)]].map(([t,test])=>`<article><h2>${t}</h2>${relation(entries.filter(([u])=>test(u)))}</article>`).join('')}</div></section>`);
}
