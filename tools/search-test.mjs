import {places} from './registry.mjs';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {guides} from './family.mjs';
import '../assets/matching.js';

const index = JSON.parse(readFileSync(new URL('../assets/atlas.json',import.meta.url),'utf8'))
  .map(p=>({slug:p.slug,text:[p.name,p.address,p.city,p.tags,p.slug].join(' ')}));
assert.equal(index.length, places.length, 'Пересоберите справочник перед тестом');
assert.deepEqual(new Set(index.map(p=>p.slug)),new Set(places.map(p=>p.slug)));

// Контрольные варианты ввода составлены вручную, без истории запросов посетителей.
// Первая тройка определяется текущим порядком выдачи в общем справочнике.
const queries = {
  'zaly-gorbrus':['Горбрус Балашиха','Носовихинский крематорий'],
  'eparh-1571':['часовня алабушево'],
  'mo-kladbishche-1':['Акатовское Балашиха'],
  'mit-5-ch913':['Трахонеево Химки'],
  'sme-35':['Железнодорожное Носовихинское'],
  botkinskaya:['боткинская', 'корп. 33', 'БОТКИНСКИЙ 5К33', 'морг Боткина', '2-й Боткинский проезд 5', 'гкб Боткина', 'Боткинской больницы', 'ПАО боткин', 'боткниская', 'боткинсая', 'мск боткин'],
  'rozhdestva-hristova':['Рождества Мытищи','церковь новомытищинский','Новомытищинский пр-т 6','храм Мытищах'],
  khovanskiy:['Киевское шоссе крематорий','Хованская кремация','хованский','Корнилова 21 км','крематорий Хованскй','крематорй хованский'],
  vagankovskoe:['ваганьково','Ваганьковском','ваганьковское кладбище','Макеева вл 15','Сергея макеева','кладбище ваганьковсоке'],
  pushkino:['Пушкино морг','Авиационная 35','Пушкино 35к7','ПАО Пушкино','пушкино патологоанатомическое','пушкино корпус 7'],
  mitinskiy:['митино кремация','митинский крематорий','крематорий Митино','Пятницкое ш 6 крематорий','митинский МО'],
  'utoli-moya-pechali':['утоли моя печали','Марьинский б-р 2','храм в Марьине'],
  'nikolo-arkhangelskiy':['балашиха крематорий','николо архангельский','николо-архангельский кремация','Салтыковка Окольная 4', 'Салтыковка крематорий'],
  novodeviche:['новодевичье','Новодевичье кладбище','Лужнецкий пр-д вл 2','Новодевечье'],
  'troitskiy-sobor-podolsk':['Подольск собор','Троицкий в Подольске','Соборная пл. 3А'],
  'georgievskiy-sobor-odintsovo':['Одинцово храм','Можайское ш 57','Георгиевский собор'],
  ivanteevka:['Ивантеевка морг','Первомайская стационар №2','ПАО Ивантеевки'],
  sklifosovskogo:['склиф','морг Склифа','склифосовского морг','НИИ Коптельский','1-й Коптельский пер 5 корп 16','склифосвского'],
  vvedenskoe:['Введенское кладбище','Наличная 1'],
  vostryakovskoe:['востряковское','Озерная 47','Озёрная 47'],
  golovinskoe:['головинское шоссе 13','Головинское кладбище'],
  danilovskoe:['4-й Рощинский проезд 30','Даниловское кладбище'],
  domodedovskoe:['домодедово кладбище','истомиха'],
  kuzminskoe:['Кузьминское кладбище','скрябина 19'],
  kuntsevskoe:['Рябиновая 20','кунцевское кладбище'],
  lyublinskoe:['Ставропольская 74а'],
  perepechinskoe:['Перепечино кладбище'],
  troekurovskoe:['Троекуровское','Рябиновая 24'],
  shcherbinskoe:['Щербинское кладбище','Крым 29 км'],
  'kolumbariy-vagankovskoe':['Колумбарий Ваганьковского','колумбарий макеева'],
  'kolumbariy-danilovskoe':['Даниловский колумбарий','колумбарий рощинский'],
  vagankovo:['храм на Ваганьковском','Воскресения Словущего'],
  pyatnitskiy:['Пятницкий храм','Дроболитейный 5 храм'],
  kalitnikovskiy:['Всех скорбящих радость'],
  rogozhskiy:['храм на рогожском'],
  alekseevskoe:['Алексеевское кладбище'],
  altufevskoe:['85 км МКАД'],
  borisovskoe:['Борисовские пруды'],
  vladykinskoe:['Станционная 8а'],
  'zelenogradskoe-tsentralnoe':['Зеленоград 4921'],
  miusskoe:['Сущевский вал 19'],
  rogozhskoe:['Старообрядческая 31а'],
  yasenevskoe:['Новоясеневский проспект 42']
};
let total = 0;
const seen = new Set();
const failures = [];
for (const [slug, inputs] of Object.entries(queries)) {
  for (const q of inputs) {
    assert(!seen.has(q), 'Повтор ' + q);
    seen.add(q);
    const hits = index.filter(row=>cdpMatch(row.text, q)).map(r=>r.slug);
    if (!hits.slice(0,3).includes(slug)) failures.push({q,expected:slug,first:hits.slice(0,3)});
    total++;
  }
}
console.log('Справочник, верный объект в первой тройке', total-failures.length, 'из', total);
if (failures.length) console.error(failures);
const checks = [
  ['морг 33','3',false],['больница № 2','№ 12',false],['корпус 3а','корпус 3б',false],
  ['морг Москва','МО',false],['Московская область','Москва',false],['Митино','Хованский',false],
  ['Рябиновая 24а','Рябиновая 24',false],['Ивантеевка','Иваново',false],['Крематорий','Морг',false],
  ['Клиника № 52','ГКБ № 52',true],['Морг при ГКБ № 52','морг 25',false],['МО','Подмосковье',true],
  ['Щёлково','щелково',true],['Городской больницы 18','гкб №18',true],
  ['больница на ул. Гагарина 52','ГКБ №52',false],
  ['ГКБ № 33, ул. Садовая, 7','больница № 7',false],
  ['телефон +7 (495) 000-17-56','17',false],
  ['Цена кремации','стоимость кремации',true],
  ['Кладбище','кладб',true],['документы','',true],['Кладбище','<script>',false]
];
for(const [text,q,expected] of checks) assert.equal(cdpMatch(text,q),expected,q);
const family = {doma:'умер дома', 'v-bolnice':'больница умер', posobie:'выплата на похороны',
  'med-svidetelstvo':'мед. свидетельство', registraciya:'регистрация смерти', pominki:'поминки',
  urna:'урна', tradicii:'отпевание', perevozka:'перевозка', vybor:'похороны или кремация'};
for(const [slug,q] of Object.entries(family)){
  const g=guides.find(x=>x.path.endsWith('/'+slug));
  assert(cdpMatch(g.title+' '+g.intro, q),q);
}
console.log('Памятки и дополнительные проверки', Object.keys(family).length+checks.length);
assert.equal(failures.length,0);
