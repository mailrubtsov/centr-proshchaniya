import {source,reference} from './prices.mjs';
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
const directions=[
 ['pohorony','Организация похорон','ceremony-light','Место, время и порядок прощания','Мы ещё не выбрали место для прощания. Какие есть варианты?'],
 ['kremaciya','Кремация','service-1','Выбор зала, церемония и получение урны','Хотим проститься в кругу семьи. Как выбрать зал и узнать цену?'],
 ['perevozka','Перевозка умершего','service-2','По городу и между городами','Я знаю только адрес отправления. Что ещё нужно для расчёта?'],
 ['dokumenty','Помощь с документами','service-documents','Где получить документы и что взять с собой','У меня есть документы из больницы. Куда обратиться дальше?'],
 ['agent','Выезд агента','service-consult','Встреча с семьёй и подготовка сметы','Можно встретиться у нас дома? Сколько будет стоить выезд?']
];

export const services=`<section class="chapter services" id="services" aria-labelledby="offers-title">
 <div class="wrap service-grid">
  <div class="service-menu">
   <p class="kicker">Услуги агентства</p><h2 id="offers-title" data-reveal>Как мы <em>поможем</em></h2>
   <p class="service-advice">Не знаете, что выбрать? <a href="tel:+74951577629" data-action="agent">Позвоните агенту</a></p>
   <div class="rows">${directions.map(([id,label,img,summary],i)=>`<a class="row${i?'':' is-current'}" data-service="${i}" href="uslugi/${id}/">
     <img width="80" height="80" alt="" loading="lazy" decoding="async" src="assets/${img}.webp">
     <span class="name">${label}</span><span class="service-result">${summary}</span>${arrow}
    </a>`).join('')}</div>
   <div class="service-foot">
    <a class="link-arrow" href="uslugi/">Все услуги ${arrow}</a>
    <a class="link-arrow" href="#cost">Из чего складывается цена ${arrow}</a>
   </div>
  </div>
  <div class="illustrations" data-reveal="photo">
   ${directions.map(([,label,img,,text],i)=>`<figure data-illustration="${i}" class="${i?'':'is-current'}" aria-hidden="${Boolean(i)}">
    <img alt="" src="assets/${img}.webp" width="860" height="484" decoding="async" loading="lazy">
    <figcaption><span class="kicker">Как начать разговор</span>«${text}»</figcaption></figure>`).join('')}
  </div>
 </div>
</section>`;
const breakdown=[
 ['pohorony','Похороны','Организация церемонии, гроб, принадлежности, перевозка и работа бригады. Уточните, какие позиции входят в предложение.','Узнайте в морге и на кладбище, что оплачивается отдельно. Спросите о подготовке места и времени выдачи.','Цветы, зал прощания, автобус для гостей и поминальная встреча.'],
 ['kremaciya','Кремация','Согласование времени, перевозка, гроб и урна. Уточните комплектацию и кто занимается документами.','Сверьте тариф крематория. Отдельно уточните стоимость хранения и размещения урны.','Прощание в зале, музыкальное сопровождение, цветы и транспорт для гостей.'],
 ['perevozka','Перевозка','Для расчёта назовите города отправления и прибытия. Для <a href="uslugi/perevozka/">поездки по городу</a> запросите отдельную смету.','Уточните, есть ли платежи по месту отправления и прибытия. Узнайте, как считают ожидание, обратный путь и платные дороги.','Дополнительные остановки по маршруту и транспорт для близких.']
];
export const costs=`<section id="cost" class="chapter paper" aria-labelledby="cost-title">
 <div class="wrap offer-grid">
 <div><p class="kicker">Расходы семьи</p><h2 id="cost-title" data-reveal>Из чего складывается <em>стоимость</em></h2>
 <div class="choices" role="group" aria-label="Выберите услугу для разбора цены" hidden>${breakdown.map(([slug,name],i)=>`<button aria-pressed="${i===0}" aria-controls="price-${slug}">${name}</button>`).join('')}</div>
 <a class="link-arrow all-costs" href="ceny/">Посмотреть все цены ${arrow}</a></div>
 <div class="expense" aria-live="polite">${breakdown.map(([slug,name,...details])=>{
 const [label,amount]=reference[slug][0];
 return `<article id="price-${slug}">
  <h3><a href="uslugi/${slug==='perevozka'?'mezhgorod':slug}/">${label} ${arrow}</a></h3>
  <p class="sum-ref">${amount.toLocaleString('ru-RU')} ₽</p>
  <p class="ref-source">Ориентир из <a href="${source}" target="_blank" rel="noopener">карточки на Яндекс Картах</a> · проверено 12.12.2026. Состав и итоговую сумму уточните у агента.</p>
  ${details.map((d,i)=>`<details${i===0?' open':''}><summary>${[slug==='perevozka'?'Основной маршрут':'Что обсудить с агентом',slug==='perevozka'?'Возможные доплаты':'Платежи учреждениям','По желанию семьи'][i]}</summary><p>${d}</p></details>`).join('')}
  <div class="cost-links"><a class="btn" href="smeta/?type=${slug}">Сверить смету ${arrow}</a><a href="tel:+74951577629" data-action="agent">Обсудить с агентом</a></div>
 </article>`}).join('')}</div></div></section>`;


const scenes=[
 ['ceremony-light','Светлая классика','Светлое дерево, белые каллы и свечи у большого окна','Визуализация',[
  [34,48,'Белые каллы','Одна невысокая композиция оставляет место для цветов, которые принесут близкие.'],
  [83,56,'Свечи','Уточните правила зала. Если открытый огонь запрещён, подойдут электрические свечи.']]],
 ['ceremony-flowers','Живые цветы','Розы и дельфиниумы на фоне деревянной стены','Визуализация',[
  [19,60,'Цветочная группа','Сочетайте один знакомый семье цветок с зеленью. Заранее обсудите с флористом сезонную замену.'],
  [37,36,'Личный снимок','Рядом с цветами можно поставить фотографию места, куда близкий человек любил возвращаться.']]],
 ['slide-1','Сдержанное оформление','Тёмная урна и светлые лилии','Пример композиции',[
  [64,44,'Урна','При выборе уточните требования места захоронения и размеры ниши.'],
  [75,75,'Светлый акцент','Небольшой букет рядом с урной помогает оформить камерное прощание.']]],
 ['hall','С учётом традиций','Зал с иконами и белыми цветами','Фото из карточки центра',[
  [28,22,'Обряд','Уточните в приходе возможность отпевания и договоритесь о времени службы.'],
  [69,53,'Место у окна','Низкие композиции по краю зала оставляют свободным путь для гостей.']]],
 ['memory','Семейные воспоминания','Сирень, пластинка и снимок веранды','Визуализация',[
  [28,38,'Памятное место','Можно выбрать семейный снимок или пейзаж, который напомнит о совместных поездках.'],
  [76,72,'Музыка','Соберите несколько любимых мелодий и спросите, как передать запись в зал.']]]
];
export const gallery=`<section class="chapter ceremony" id="ceremony" aria-labelledby="gallery-title">
 <div class="wrap">
  <p class="kicker">Идеи для семьи</p>
  <div class="show-title"><h2 id="gallery-title" data-reveal>Оформление <em>церемонии</em></h2>
   <div class="scene-controls" hidden>
    <button class="circle" aria-label="Предыдущий вариант">${arrow}</button><span>01 / 05</span>
    <button class="circle" aria-label="Следующий вариант">${arrow}</button>
   </div>
  </div>
  <div class="scene-stage" aria-live="polite">
   ${scenes.map(([asset,name,alt,type,spots],i)=>`<article class="scene" id="scene-${i}">
    <div class="scene-image"><img width="1536" height="1024" loading="lazy" decoding="async" src="assets/${asset}.webp" alt="${alt}">
    ${spots.map(([x,y,title],k)=>`<button style="left:${x}%;top:${y}%" aria-label="${title}" aria-pressed="${!k}" aria-controls="spot-${i}-${k}"></button>`).join('')}</div>
    <div class="scene-note"><p class="kicker">${type}</p><h3>${name}</h3>
    ${spots.map(([, ,title,text],k)=>`<div id="spot-${i}-${k}"><strong>${title}</strong><p>${text}</p></div>`).join('')}
    <a class="link-arrow" href="${['uslugi/zal/','uslugi/oformlenie/','katalog/urny/','uslugi/otpevanie/','#memory'][i]}">${['Как выбрать зал','Подобрать цветы','Как выбрать урну','Об отпевании','Выбрать детали'][i]} ${arrow}</a></div>
   </article>`).join('')}
  </div>
  <div class="scene-links" role="group" aria-label="Варианты оформления">${scenes.map(([,title],i)=>`<a href="#scene-${i}">${title}</a>`).join('')}</div>
 </div></section>`;
export const feedback=`<section class="chapter family-reviews" id="reviews">
 <div class="wrap offer-grid">
 <div><p class="kicker">О центре</p><h2 data-reveal>Что отмечают <em>семьи</em></h2>
 <p class="rating-ref">4,8 <span>из 5 · 17 оценок на Яндекс Картах<br>По данным на 12 декабря 2026 года</span></p></div>
 <div><p class="kicker">По материалам отзывов</p>
 <p class="family-quote">Близкие пишут, что агент оставался на связи, объяснял порядок действий и помогал уложиться в семейный бюджет.</p>
 <a class="link-arrow" href="${source}reviews/" target="_blank" rel="noopener">Читать отзывы на Яндекс Картах ${arrow}</a>
 <a class="link-arrow" href="o-centre/">Об агентстве ${arrow}</a></div>
 </div></section>`;
