import fs from 'node:fs';
import {places,mapped} from './registry.mjs';
const root=new URL('../review/',import.meta.url);
fs.mkdirSync(root,{recursive:true});
const index=JSON.parse(fs.readFileSync(new URL('../assets/atlas.json',import.meta.url),'utf8'));
const labels={morgue:'Морг',crematory:'Крематорий',temple:'Храмы и общины',cemetery:'Кладбище',hall:'Залы прощания',columbarium:'Колумбарий'};
const rows=[['Код','Тип','Регион','Город или округ','Название','Адрес или ориентир','Телефон','Назначение номера','Часы и условия','Широта','Долгота','Есть ориентир на карте','Примечание','Дата сбора','Источник или реестр','Дополнительная сверка','Источник координат','Страница сайта']];
for(const [i,p] of places.entries()) {
  if(index[i]?.slug!==p.slug)throw Error('Сначала пересоберите сайт');
  rows.push([p.slug,labels[p.type],p.region==='mo'?'Московская область':'Москва',p.city,p.name,p.address,
    p.phone,p.phoneLabel,p.hours,p.lat,p.lng,mapped(p)?'Да':'Нет',p.info,p.checked,p.source,p.referenceUrl||p.addressSource||p.hallSource,p.geoSource,
    'https://mailrubtsov.github.io/centr-proshchaniya/baza-znaniy/adresa/'+index[i].path]);
}
const value=x=>{
  let s=String(x??'').replace(/[\r\n\t]+/g,' ').trim();
  if(/^[=+@-]/.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
};
fs.writeFileSync(new URL('directory.csv',root),'\uFEFF'+rows.map(row=>row.map(value).join(';')).join('\r\n')+'\r\n');
fs.writeFileSync(new URL('directory.json',root),JSON.stringify(places,null,2)+'\n');
console.log('Записей в выгрузке',rows.length-1);
