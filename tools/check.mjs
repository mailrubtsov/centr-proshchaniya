import {places as directorySource, mapped} from './registry.mjs';
// Проверяет готовую статическую сборку без браузера, сети и сторонних пакетов.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const base = new URL('https://mailrubtsov.github.io/centr-proshchaniya/');
const privateDirs = new Set(['dist', 'tools', 'review', 'docs', 'node_modules', 'coverage', 'test-results']);
const files = new Set();
const pages = new Map();
const titles = new Map();
const refs = [];
const errors = [];
const read = file => readFileSync(file, 'utf8');
const fail = (file, issue) => errors.push(file + ' — ' + issue);
const agent = 'tel:+74951577629';

function inventory(dir = '') {
  for (const entry of readdirSync(dir || '.', { withFileTypes: true })) {
    if (entry.name.startsWith('.') || privateDirs.has(entry.name)) continue;
    if (entry.isDirectory()) inventory(dir + entry.name + '/');
    if (entry.isFile()) files.add(dir + entry.name);
  }
}

// Разбор формата шаблонов проекта. Содержимое скриптов и комментариев
// не должно создавать ложных id и ссылок в проверяемой разметке.
function attributes(raw) {
  const attrs = Object.create(null);
  for (const [, name, dq, sq, plain] of raw.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attrs[name.toLowerCase()] = (dq ?? sq ?? plain ?? '').replaceAll('&amp;', '&');
  }
  return attrs;
}

function checkPage(file) {
  const ids = new Set();
  const targets = [];
  const meta = [];
  const markup = read(file)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, source) => {
      if (attributes(attrs).type === 'application/ld+json') {
        try { JSON.parse(source); } catch { fail(file, 'Ошибка JSON-LD'); }
      }
      return '<script' + attrs + '></script>';
    });
  const placeholder = markup.match(/\$\{[^}]*\}|\{\{[^}]+\}\}|\b(?:undefined|NaN|null)\b|\[object Object\]|�/);
  if (placeholder) fail(file, 'Остаток шаблона «' + placeholder[0] + '»');
  for (const name of ['title', 'h1']) {
    const matches = [...markup.matchAll(new RegExp('<' + name + '\\b[^>]*>([\\s\\S]*?)</' + name + '>', 'gi'))];
    const value = matches[0]?.[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (matches.length !== 1 || !value) fail(file, 'Нужен один непустой ' + name);
    else if (name === 'title') {
      if (titles.has(value)) fail(file, 'Одинаковый title с ' + titles.get(value));
      titles.set(value, file);
    }
  }
  for (const [, tag, raw] of markup.matchAll(/<([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const attr = attributes(raw);
    if (tag === 'meta') meta.push(attr);
    if ('id' in attr) {
      if (!attr.id || /\s/.test(attr.id)) fail(file, 'Некорректный id «' + attr.id + '»');
      if (ids.has(attr.id)) fail(file, 'Повторяющийся id ' + attr.id);
      ids.add(attr.id);
    }
    for (const key of ['aria-controls', 'aria-labelledby', 'aria-describedby', 'for']) {
      if (key in attr) for (const id of attr[key].trim().split(/\s+/)) targets.push([key, id]);
    }
    if (tag === 'img' && !('alt' in attr)) fail(file, 'Нет alt для ' + attr.src);
    if (tag === 'img' && !attr.src && !attr.srcset) fail(file, 'Нет пути к изображению');
    if (tag === 'a' && !attr.href) fail(file, 'Пустая ссылка');
    if (attr['data-action'] === 'agent' && attr.href !== agent) fail(file, 'Неверный номер агентства');
    if (attr['data-action'] === 'institution' && attr.href === agent) fail(file, 'Номер агентства вместо справочной');
    for (const key of ['href', 'src', 'poster']) {
      if (key in attr) refs.push([file, attr[key]]);
    }
    if (attr.srcset && !attr.srcset.startsWith('data:')) {
      for (const item of attr.srcset.split(',')) refs.push([file, item.trim().split(/\s+/)[0]]);
    }
  }
  const descriptions = meta.filter(item => item.name === 'description');
  if (descriptions.length !== 1 || !descriptions[0].content?.trim()) fail(file, 'Нужен один непустой description');
  if (file !== '404.html' && !meta.some(item => item.name === 'robots' && /\bnoindex\b/i.test(item.content))) {
    fail(file, 'На стенде GitHub Pages обязателен noindex');
  }
  for (const [key, id] of targets) if (!ids.has(id)) fail(file, key + ' ссылается на отсутствующий id «' + id + '»');
  pages.set(file, ids);
}

function checkReference(file, ref) {
  if (!ref.trim() || ref === '#') return fail(file, 'Пустой адрес');
  let url, path, hash;
  try {
    url = new URL(ref, new URL(file, base));
    if (['tel:', 'mailto:', 'data:'].includes(url.protocol)) return;
    if (!['https:', 'http:'].includes(url.protocol)) return fail(file, 'Недопустимый адрес ' + ref);
    if (url.host !== base.host) return;
    if (!url.pathname.startsWith(base.pathname)) return fail(file, 'Переход за пределы проекта ' + ref);
    path = decodeURIComponent(url.pathname.slice(base.pathname.length));
    hash = decodeURIComponent(url.hash.slice(1));
  } catch {
    return fail(file, 'Некорректный адрес ' + ref);
  }
  if (!path || path.endsWith('/')) path += 'index.html';
  if (!files.has(path)) return fail(file, 'Не найден файл ' + ref);
  if (hash.startsWith('place=')) {
    if(!directorySource.some(p=>mapped(p)&&p.slug===hash.slice(6)))fail(file,'Нет точки '+hash);
    return;
  }
  if (hash && pages.has(path) && !pages.get(path).has(hash)) fail(file, 'Не найден якорь ' + ref);
}

function checkDirectory() {
  const places = directorySource;
  const keys = new Set();
  for (const [index, place] of places.entries()) {
    const key = place.slug;
    if (place.related?.some(id=>id===key || !places.some(p=>p.slug===id))) fail(key,'Некорректная связь мест');
    const label = 'Реестр [' + index + '] ' + key;
    if (keys.has(key)) fail(label, 'Повторный идентификатор учреждения');
    keys.add(key);
    for (const field of ['name', 'address', 'city', 'type', 'info']) {
      if (typeof place[field] !== 'string' || !place[field].trim()) fail(label, 'Отсутствует ' + field);
    }
    if (typeof place.slug !== 'string' || !/^[a-z0-9-]+$/.test(place.slug)) fail(label, 'Некорректный slug');
    if (!['msk', 'mo'].includes(place.region)) fail(label, 'Неизвестный регион');
    const phone = String(place.phone).replace(/\D/g, '');
    if (place.phone!==null && (!place.phoneLabel || !/^7\d{10}$/.test(phone) || 'tel:+' + phone === agent)) fail(label, 'Проверьте телефон учреждения');
    if (place.phone===null && place.phoneLabel!==null) fail(label,'Указано назначение без телефона');
    if (!(place.lat===null && place.lng===null && place.geoSource===null) && (!Number.isFinite(place.lat) || !Number.isFinite(place.lng) ||
        place.lat < 54 || place.lat > 57 || place.lng < 35 || place.lng > 41)) fail(label, 'Проверьте координаты');
    if(/(?:^|[ ,])(?:кв\.|квартира|домашний адрес)/i.test(place.address))fail(label,'Проверить адрес до публикации');
    for (const field of ['source',...(mapped(place)?['geoSource']:[]),...['referenceUrl','addressSource','hallSource'].filter(key=>place[key])]) {
      try {
        if (!['http:', 'https:'].includes(new URL(place[field]).protocol)) fail(label, 'Проверьте ' + field);
      } catch { fail(label, 'Отсутствует корректный ' + field); }
    }
    const date = new Date(place.checked);
    if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== place.checked) fail(label, 'Проверьте дату сверки');
  }
  return places.length;
}

inventory();
if (!files.has('index.html')) fail('index.html', 'Нет главной страницы');
for (const file of files) {
  if (file.endsWith('.html')) checkPage(file);
  if (file.startsWith('assets/vendor/')) continue;
  if (file.endsWith('.css')) {
    for (const [, url] of read(file).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      if (!url.startsWith('#')) refs.push([file, url]);
    }
  }
  if (file.endsWith('.js')) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) fail(file, result.stderr || result.error?.message || 'Ошибка проверки JS');
  }
}
for (const [file, ref] of refs) checkReference(file, ref);
const places = checkDirectory();

// Проверяем переходы, которые создаются только после выбора на главной.
const home = read('index.html');
const directory = JSON.parse(read('assets/atlas.json'));
const targets = new Set(directory.map(p=>'baza-znaniy/adresa/'+p.path));
if (targets.size !== places || directory.length !== places) fail('assets/atlas.json', 'Неполный список учреждений');
for (const path of targets) checkReference('index.html', path);
for(const [i,p] of directory.entries()){
  const original=directorySource[i];
  for(const key of ['slug','address','name','lat','lng','region','city','phone','phoneLabel'])
    if(original?.[key]!==p[key])fail(p.slug,'Не совпадает '+key);
  if(!p.path.endsWith('/'+p.slug+'/')&&!p.path.endsWith('#'+p.slug))fail(p.slug,'Неверный путь карточки');
}
const estimate = read('smeta/index.html');
for (const type of ['pohorony', 'kremaciya', 'perevozka']) {
  if (!home.includes('href="smeta/?type=' + type + '"') || !estimate.includes('data-type="' + type + '"')) {
    fail('index.html', 'Не найден вариант сметы ' + type);
  }
}
for (const slug of ['doma','v-bolnice','v-drugom-gorode','v-obshchestvennom-meste']) {
  if (!home.includes('href="pervye-shagi/' + slug + '/"')) fail('index.html', 'Нет памятки ' + slug);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
console.log('Страниц — %d, ссылок и ресурсов — %d, учреждений — %d, ошибок — %d.',
  pages.size, refs.length, places, errors.length);
