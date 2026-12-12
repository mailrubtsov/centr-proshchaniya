// После сборки проверяем именно ссылки внутри main. Ссылки общего меню
// и телефон в подвале не должны скрывать ошибки в карточках услуг.
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const site = new URL('https://mailrubtsov.github.io/centr-proshchaniya/');
const hub = new URL('uslugi/', site);
const estimate = new URL('smeta/', site);
const types = ['pohorony', 'kremaciya', 'perevozka'];
const services = [...types, 'agent', 'dokumenty', 'mezhgorod', 'transport', 'zal', 'otpevanie', 'oformlenie', 'pominki'];
const phone = 'tel:+74951577629';
const errors = [];
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\s+/g, ' ').trim();

// Разметка статических шаблонов проекта. Абсолютные и относительные ссылки
// приводим к URL на стенде с учётом подкаталога GitHub Pages.
function attrs(tag) {
  const values = Object.create(null);
  for (const [, key, quoted, single, plain] of tag.matchAll(/\s([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    values[key.toLowerCase()] = (quoted ?? single ?? plain ?? '').replaceAll('&amp;', '&');
  }
  return values;
}

function serviceNodes(node) {
  if (Array.isArray(node)) return node.flatMap(serviceNodes);
  if (!node || typeof node !== 'object') return [];
  if ([node['@type']].flat().includes('Service')) return [node];
  return [node['@graph'], node.mainEntity].flatMap(serviceNodes);
}

function checkDetail(main, schema, fail) {
  if (schema.length !== 1 || typeof schema[0].name !== 'string' || !schema[0].name.trim()) {
    fail('Ожидается одна именованная услуга Service в JSON-LD');
  }
  const answers = new Set();
  for (const [, body] of main.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)) {
    const summary = body.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    if (summary && text(summary[1]).includes('?') && text(body.replace(summary[0], ''))) answers.add(text(summary[1]));
  }
  if (answers.size < 3) fail('Нужны три разных вопроса с ответами в details');

  const labels = [...main.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/gi)];
  const questions = new Set();
  for (const match of main.matchAll(/<input\b[^>]*>/gi)) {
    const input = attrs(match[0]);
    if (input.type !== 'checkbox' || 'disabled' in input) continue;
    const label = labels.find(item => {
      const target = attrs(item[1]).for;
      if (target) return input.id === target;
      return item.index < match.index && match.index < item.index + item[0].length;
    });
    const name = input['aria-label'] || (label && text(label[2]));
    if (name?.trim()) questions.add(name.trim());
  }
  if (questions.size !== 3) fail('Нужны три доступных флажка с разными подписями для звонка');
}

function check(slug) {
  const url = slug ? new URL(slug + '/', hub) : hub;
  const file = url.pathname.slice(site.pathname.length) + 'index.html';
  const fail = problem => errors.push(file + ' — ' + problem);
  let html;
  try { html = readFileSync(new URL(file, root), 'utf8'); }
  catch (error) { return fail(error.message); }
  const schema = [];
  const page = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, tag, body) => {
    if (attrs(tag).type === 'application/ld+json') {
      try { schema.push(...serviceNodes(JSON.parse(body))); }
      catch { fail('Не разбирается JSON-LD'); }
    }
    return '';
  });
  const main = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) return fail('Отсутствует main');
  function links(part) {
    return [...part.matchAll(/<a\b[^>]*>/gi)].map(([tag]) => attrs(tag).href)
      .filter(Boolean).map(href => new URL(href, url));
  }
  const actions = links(main);
  if (!actions.some(a => a.href === phone)) fail('Нет прямого звонка в агентство');
  for (const a of actions) {
    if (a.protocol === 'tel:' && ![phone, 'tel:112'].includes(a.href)) fail('Проверьте назначение номера ' + a.href);
  }
  const photo = [...main.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => attrs(tag))
    .filter(img => img.fetchpriority === 'high');
  if (photo.length !== 1 || !photo[0].src || photo[0].loading === 'lazy') fail('Нужно одно приоритетное изображение первого экрана');
  const trail = [...main.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/gi)]
    .find(([, tag]) => /crumb|путь по сайту|хлебные крошки/i.test(tag))?.[2] || '';
  const parents = links(trail).map(a => a.href);
  if (!parents.includes(site.href) || (slug && !parents.includes(hub.href)) || !/aria-current=["']page["']/.test(trail)) {
    fail('Проверьте путь к главной, возврат к списку услуг и отметку текущей страницы');
  }
  const estimates = actions.filter(a => a.origin === site.origin && a.pathname === estimate.pathname);
  if (types.includes(slug) && !estimates.length) fail('Нет перехода к соответствующей смете');
  for (const a of estimates) {
    const selected = a.searchParams.getAll('type');
    if (selected.length > 1 || selected.some(type => !types.includes(type)) ||
        (types.includes(slug) && selected[0] !== slug)) fail('Неверный тип сметы ' + a.href);
  }
  // Редактор отдельно проверяет контекст и подтверждение коммерческих условий.
  const claim = text(main).match(/гарантируем|100\s*%\s*гаранти|без скрытых (?:платежей|доплат)|бесплатный выезд|без переплат|приедем за \d+ минут/iu);
  if (claim) fail('Сверьте обещание «' + claim[0] + '» с условиями агентства');
  if (slug) checkDetail(main, schema, fail);
  else for (const key of services) {
    const target = new URL(key + '/', hub);
    if (!actions.some(a => a.origin === target.origin && a.pathname === target.pathname)) fail('Нет ссылки на ' + key);
  }
}

for (const slug of ['', ...services]) check(slug);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
console.log('Услуги — список и %d страниц, замечаний — %d.', services.length, errors.length);
