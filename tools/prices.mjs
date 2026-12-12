// Источник — публичная карточка агентства. В прайс для договора эти сведения не переносятся.
export const source = 'https://yandex.ru/maps/org/tsentr_dostoynogo_proshchaniya/50511127882/';
export const reference = {
  pohorony:[['Организация похорон',35000]],
  kremaciya:[['Кремация',25000]],
  perevozka:[['Междугородняя перевозка «Груз 200»',20000]],
  groby:[['С тканевой обивкой',6300],['С полированной отделкой',27500]],
  venki:[['Искусственные цветы',3450],['Патриотическое оформление',10500],['Европейское оформление',13500],['Живые цветы',18000]],
  korziny:[['Искусственные цветы',6000],['Живые цветы',12000]],
  kresty:[['Крест на могилу',4200]],
  prinadlezhnosti:[['Покрывало',1200],['Одежда для похорон',7100]]
};
const rub=n=>String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1 ')+' ₽';
export function priceList(...keys) {
 const items=keys.flatMap(key=>reference[key]||[]);
 if(!items.length)return '';
 return `<div class="price-ref"><p class="kicker">Ориентиры стоимости</p>
  <dl>${items.map(([t,price])=>`<div><dt>${t}</dt><dd>${rub(price)}</dd></div>`).join('')}</dl>
  <p>По данным <a href="${source}" target="_blank" rel="noopener">Яндекс Карт</a> на 12.12.2026. Состав, наличие и итоговую стоимость уточните у агента.</p></div>`;
}
