const root = 'baza-znaniy/adresa/';
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>';

// Локальная равнопромежуточная проекция с центром в Москве. Только схема, без тайлов.
function diagram(places) {
  const scale = Math.cos(55.755 * Math.PI / 180);
  const coords = places.map(p => [(p.lng - 37.615) * scale, 55.755 - p.lat]);
  const unit = Math.min(...coords.flatMap(([x,y]) => [256 / Math.abs(x), 190 / Math.abs(y)]));
  return `<svg aria-hidden="true" class="ha-orbit" viewBox="-280 -215 560 430">
    <g class="ha-rings">
      <path d="M-272 0H272M0-212V212M-148-148 148 148M-148 148 148-148" stroke-dasharray="2 7"/>
      <circle r="48"/><circle r="100"/><circle r="154"/><circle r="208"/>
      <circle r="201" stroke-dasharray="1 9" stroke-width="5"/>
    </g>
    <g class="ha-dots">${coords.map(([x,y])=>`<circle cx="${(x*unit).toFixed(1)}" cy="${(y*unit).toFixed(1)}" r="3"/>`).join('')}</g>
    <path d="M23 -19 78 -74H153" stroke-width=".8"/>
    <text x="86" y="-86">Москва</text>
  </svg>`;
}

export function homeAtlas(types, places) {
  const data = places.map(p => {
    const [slug, plural, single] = types[p.type];
    const tags = [plural, single, ...(p.aliases || []), p.region === 'mo' ? 'Московская область' : 'Москва'];
    if (p.type === 'morgue' && p.source.includes('sudmedmo.ru')) tags.push('судебно-медицинское отделение смэ');
    return [slug, p.slug, p.name, p.address, p.city, p.region, tags.join(' ')];
  });
  return `<section id="directory-home" class="chapter" aria-labelledby="ha-title">
    <div class="wrap ha-layout">
      <div>
        <p class="kicker">Справочник Москвы и области</p>
        <h2 id="ha-title">Адреса <em>и телефоны</em></h2>
        <p class="ha-copy">Найдите учреждение, чтобы позвонить в справочную или построить маршрут. Перед поездкой уточните часы приёма.</p>
        <div class="ha-controls" role="search" aria-label="Поиск учреждений" hidden>
          <div class="ha-areas" role="group" aria-label="Регион">
            <button type="button" data-area="" aria-pressed="true">Все</button>
            <button type="button" data-area="msk" aria-pressed="false">Москва</button>
            <button type="button" data-area="mo" aria-pressed="false">Подмосковье</button>
          </div>
          <label class="ha-field">
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input type="search" aria-label="Название учреждения, город или адрес" placeholder="Название, город или адрес" autocomplete="off" aria-controls="ha-matches">
          </label>
          <p class="ha-status" role="status"></p>
          <div id="ha-matches" hidden></div>
        </div>
        <div class="ha-cats">${Object.entries(types).map(([type,[slug,name]]) =>
          `<a href="${root}${slug}/" data-kind="${slug}">${name}<span>${places.filter(p=>p.type===type).length}</span>${arrow}</a>`).join('')}
        </div>
      </div>
      <div class="ha-preview">
        <div data-reveal="photo">${diagram(places)}</div>
        <div class="ha-actions">
          <a class="btn" href="${root}?view=map"><svg aria-hidden="true"><use href="#pin"/></svg><span>Открыть карту</span></a>
          <a class="link-arrow" href="${root}">Весь список ${arrow}</a>
        </div>
      </div>
    </div>
    <script type="application/json" id="ha-data">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
  </section>`;
}
