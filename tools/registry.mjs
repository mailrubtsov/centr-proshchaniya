import fs from 'node:fs';
const read = name => JSON.parse(fs.readFileSync(new URL('./'+name+'.json',import.meta.url),'utf8'));
export const detailed = ['places','add-moscow','add-morgues','add-crematories'].flatMap(read);
export const listings = ['add-more','add-temples','add-oblast'].flatMap(read);
export const places = [...detailed,...listings];
export const mapped = p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng);
export const queryTags = (p,types) => [
  p.type==='temple' ? 'Храмы' : types[p.type][1], types[p.type][2],
  p.region==='mo'?'Московская область':'Москва', ...(p.aliases||[]),
  p.type==='morgue' && (p.source.includes('sudmedmo.ru')||p.slug.startsWith('bsme-'))?'судебно-медицинское отделение смэ':''
].join(' ');
export const categoryName = p=>p.type==='temple'?'Храмы и общины':null;
export const route = p=>mapped(p) ? 'https://yandex.ru/maps/?rtext=~'+p.lat+'%2C'+p.lng+'&rtt=auto'
 : 'https://yandex.ru/maps/?text='+encodeURIComponent(p.name+' '+p.address);
// Номер раздела зависит от постоянного кода, не от порядка обновления реестра.
export function grouping(p) {
  let hash = 0;
  for (const char of p.slug) hash = (hash*31+char.charCodeAt(0))>>>0;
  return p.region+'-'+String(1+hash%32).padStart(2,'0');
}
export function generateRegistry({page,types,atlas,link,escape,crumbs,agencyHelp}) {
  const paths = new Map(detailed.map(p=>[p.slug,types[p.type][0]+'/'+p.slug+'/']));
  for(const [type, [slug,title,,,help,q1,q2]] of Object.entries(types)){
    const category=atlas+slug+'/';
    const sections={};
    for (const p of listings) if (p.type===type) (sections[grouping(p)]??=[]).push(p);
    for(const [key,items] of Object.entries(sections)) {
      const area=key.startsWith('mo-')?'Подмосковье':'Москва';
      const path=slug+'/spisok-'+key+'/';
      items.sort((a,b)=>a.city.localeCompare(b.city,'ru')||a.name.localeCompare(b.name,'ru'));
      for(const p of items) paths.set(p.slug,path+'#'+p.slug);
      page(atlas+path,title+' · '+area+' · список '+key.slice(-2),'Справочные сведения и первоисточники. '+area+'. '+title+'.',()=>`
        <section class="wrap place-title">${crumbs([atlas,'Адреса и карта'],[category,title],[null,area])}
        <h1>${title} <em>· ${area}</em></h1><p class="lead">${q1} ${q2}</p></section>
        <section class="paper"><div class="wrap registry">
        ${items.map(p=>`<article id="${p.slug}">
          <p class="kicker">${escape(p.city)}</p><h2>${escape(p.name)}</h2>
          <p class="place-address">${escape(p.address)}</p>
          ${p.phone?`<a class="direct" href="tel:+${p.phone.replace(/\D/g,'')}" data-action="institution">${p.phone}</a><p>${escape(p.phoneLabel)}</p>`:'<p>Телефон не подтверждён. Проверьте контакты в источнике.</p>'}
          ${p.hours?`<p>${escape(p.hours)}</p>`:''}<p>${escape(p.info)}</p>
          <div class="actions"><a class="under" data-action="route" target="_blank" rel="noopener" href="${escape(route(p))}">${mapped(p)?'Маршрут к ориентиру':'Поиск в Яндекс Картах'}</a>
          <a class="under" href="${escape(p.source)}" target="_blank" rel="noopener">${p.referenceUrl?'Реестр области':'Источник · '+p.checked.split('-').reverse().join('.')}</a>
          ${p.addressSource?`<a class="under" href="${escape(p.addressSource)}" target="_blank" rel="noopener">Адрес прихода</a>`:''}
          ${mapped(p)?link(category+'?view=map&amp;area=all#place='+p.slug,'На карте справочника','under'):''}
          ${link(category,'К поиску','under')}</div></article>`).join('')}
        </div></section>${agencyHelp(types[type][3],help)}`);
    }
  }
  const index=places.map((p,i)=>({
    path:paths.get(p.slug), kind:types[p.type][0], label:categoryName(p)||types[p.type][2], slug:p.slug,
    name:p.name,address:p.address,region:p.region,city:p.city,
    tags:queryTags(p,types),lat:p.lat,lng:p.lng,phone:p.phone,phoneLabel:p.phoneLabel,
    n:i+1
  }));
  fs.writeFileSync('assets/atlas.json',JSON.stringify(index)+'\n');
  return paths;
}
