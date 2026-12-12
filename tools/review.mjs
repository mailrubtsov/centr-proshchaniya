// Локальная очередь повторных проверок. Независима от публичного сайта.
import {readFileSync} from 'node:fs';
const places=JSON.parse(readFileSync(new URL('./places.json',import.meta.url)));
const defaultDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const asOf=process.argv[2]||defaultDate;
const today=Date.parse(asOf);
if(!Number.isFinite(today)||new Date(today).toISOString().slice(0,10)!==asOf)throw Error('Формат даты ГГГГ-ММ-ДД');
const queue=places.map(p=>({...p,days:Math.round((today-Date.parse(p.checked))/86400000)}))
  .filter(p=>p.days>=30||p.days<0||!Number.isFinite(p.days)).sort((a,b)=>b.days-a.days);
console.log('Сверка на',asOf,'· всего карточек',places.length,'· требуют проверки',queue.length);
for(const p of queue) console.log([p.slug,p.name,p.city,p.checked,p.source,p.geoSource].join(' | '));
if(queue.length)process.exitCode=1;
