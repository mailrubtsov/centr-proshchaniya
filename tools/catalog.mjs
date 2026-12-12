import { readFileSync, lstatSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const categories = ['groby','venki','korziny','kresty','prinadlezhnosti','urny'];
const stock = new Map([['available','В наличии'],['order','Под заказ'],['absent','Нет в наличии']]);
const fields = ['sku','category','status','price','stock','image','approved','rights','checked','until',
  'name','alt','size','features','delivery','replacement','source','reviewer'];
const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'","&#39;");
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;

export function validateProducts(rows) {
  if (!Array.isArray(rows)) throw Error('Каталог должен быть массивом');
  const ids = new Set();
  for (const [i,p] of rows.entries()) {
    function fail(field) { throw Error(`Каталог, запись ${i+1}. Проверьте поле «${field}»`); }
    if (!p || typeof p !== 'object' || Array.isArray(p)) fail('объект товара');
    for (const k of Object.keys(p)) if (!fields.includes(k)) fail(k);
    if (typeof p.sku !== 'string' || !/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(p.sku) || ids.has(p.sku)) fail('sku');
    ids.add(p.sku);
    if (!categories.includes(p.category)) fail('category');
    if (!['draft','published'].includes(p.status)) fail('status');
    if (p.status === 'draft') continue;
    for (const k of ['approved','rights']) if (p[k] !== true) fail(k);
    if (!Number.isSafeInteger(p.price) || p.price <= 0) fail('price');
    if (!stock.has(p.stock)) fail('stock');
    for (const k of ['name','alt','size','features','delivery','replacement','source','reviewer']) {
      const v = p[k];
      if (typeof v !== 'string' || !v.trim() || v !== v.trim() || v.length > (k==='size'?60:300) ||
          /[<>\u0000-\u001f\u007f]/.test(v)) fail(k);
    }
    if (!isDate(p.checked) || p.checked > today) fail('checked');
    if (!isDate(p.until) || p.until < p.checked) fail('until');
    if (typeof p.image !== 'string' || !/^[a-z0-9_-]+\.webp$/.test(p.image)) fail('image');
    const file = new URL('../assets/'+p.image, import.meta.url);
    const stat = lstatSync(file,{throwIfNoEntry:false});
    if (!stat?.isFile() || !stat.size) fail('image');
  }
  return rows.filter(p => p.status === 'published' && p.until >= today);
}

const rows = JSON.parse(readFileSync(new URL('./products.json',import.meta.url),'utf8'));
const active = validateProducts(rows);

function render(items,a) {
  if (!items.length) return '';
  if (!/^(?:\.\.\/)*assets\/$/.test(a)) throw Error('Проверьте путь к фотографиям');
  const sizes = [...new Set(items.map(p=>p.size))].sort((x,y)=>x.localeCompare(y,'ru',{numeric:true}));
  return `<link rel="stylesheet" href="${a}products.css">
<section class="wrap block products" aria-label="Модели и цены" data-products>
<h2>Модели и цены</h2>
<div class="product-filters" hidden>
<label>Размер<select data-size-filter><option value="">Все размеры</option>${sizes.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label>
<label>Цена до, ₽<input data-limit type="number" min="0" step="1" inputmode="numeric" placeholder="Без ограничения"></label>
<label>Наличие<select data-stock-filter><option value="">Все варианты</option>${[...stock].filter(([key])=>items.some(p=>p.stock===key)).map(([key,title])=>`<option value="${key}">${title}</option>`).join('')}</select></label>
<button type="button" data-clear>Сбросить фильтры</button></div>
<p role="status" data-product-count></p>
<div class="product-grid">${items.map(p=>`<article id="sku-${p.sku}" data-stock="${p.stock}" data-price="${p.price}" data-size="${esc(p.size)}">
<img width="640" height="480" loading="lazy" src="${a}${p.image}" alt="${esc(p.alt)}">
<div><small>Артикул ${p.sku} · ${stock.get(p.stock)}</small><h3>${esc(p.name)}</h3>
<strong>${p.price.toLocaleString('ru-RU')} ₽</strong>
<p>Размер — ${esc(p.size)}</p><p>${esc(p.features)}</p>
<details><summary>Доставка и замена</summary><p>${esc(p.delivery)}</p><p>${esc(p.replacement)}</p></details>
<small>Проверено ${p.checked.split('-').reverse().join('.')} · Цена действует до ${p.until.split('-').reverse().join('.')}</small>
<a class="under" data-action="agent" href="tel:+74951577629">${p.stock==='absent'?'Спросить об аналогах':'Обсудить с агентом'} · ${p.sku}</a></div>
</article>`).join('')}</div>
</section><script defer src="${a}products.js"></script>`;
}

export function productList(category,assets='../../assets/') {
  return render(active.filter(p=>p.category===category),assets);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.argv[2] === '--self-test') {
    // Только в памяти тестового процесса. В сборку эти значения не попадают.
    const demo = {sku:'TEST',status:'published',category:'venki',price:1,stock:'order',image:'goods-4.webp',
      approved:true,rights:true,checked:today,until:today,name:'Тест & "тест"',alt:'Тест',size:'Тест',features:'Тест',
      delivery:'Тест',replacement:'Тест',source:'Тест',reviewer:'Тест'};
    const invalid = [{price:0},{price:1.5},{stock:'constructor'},{category:'test'},{rights:false},
      {approved:'true'},{source:''},{image:'../goods-4.webp'},{image:'missing-cdp-test.webp'},
      {checked:'2025-02-29'},{until:'2001-01-01'},{alt:'<script>'},{status:'publish'},{html:'test'}];
    for (const patch of invalid) assert.throws(()=>validateProducts([{...demo,...patch}]));
    assert.throws(()=>validateProducts([demo,demo]));
    for (const input of [[],[{...demo,status:'draft'}],[{...demo,checked:'2000-01-01',until:'2000-01-02'}]]) {
      assert.equal(render(validateProducts(input),'../../assets/'),'');
    }
    const html = render(validateProducts([demo]),'../../assets/');
    assert.match(html,/Тест &amp; &quot;тест&quot;/);
    assert.match(html,/data-stock="order"/);
    assert.match(html,/tel:\+74951577629/);
    console.log('Каталог прошёл 21 проверку');
  }
  console.log('Записей в каталоге',rows.length,'· к публикации',active.length);
}
