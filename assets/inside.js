(() => {
  const $ = selector => document.querySelector(selector);
  const expand = $('#expand');
  const sections = [...document.querySelectorAll('.plan details')];
  function update() {
    expand.textContent = sections.every(x => x.open) ? 'Свернуть все разделы' : 'Раскрыть все разделы';
  }
  expand?.addEventListener('click', () => {
    const open = !sections.every(x => x.open);
    sections.forEach(section => { section.open = open; });
  });
  sections.forEach(section => section.addEventListener('toggle', update));

  $('#share')?.addEventListener('click', async () => {
    const title = $('h1').textContent;
    const url = location.href.split('?')[0];
    const text = [title, $('.address').textContent, $('dt').textContent, $('.tel').textContent].join(' · ');
    try {
      if (navigator.share) return await navigator.share({ title, text, url });
      await navigator.clipboard.writeText(text + ' ' + url);
      $('#feedback').textContent = 'Адрес, телефон и ссылка скопированы';
    } catch (e) {
      if (e.name !== 'AbortError') $('#feedback').textContent = text + ' ' + url;
    }
  });

  if (!$('#map')) return;
  const results = $('.results');
  const input = $('input[type=search]');
  const area = $('#area');
  const cards = [...document.querySelectorAll('[data-lat]')];
  const points = cards.map((el, i) => ({
    el, n: String(i+1).padStart(2,'0'), title: el.dataset.name,
    latlng: [+el.dataset.lat,+el.dataset.lng]
  }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let filtered = points;
  let map, layer, selected, good = false;
  const note = $('#map-note');
  const clean = s => s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
  const prepare = () => {
    const params = new URLSearchParams(location.search);
    if (['msk','mo'].includes(params.get('area'))) area.value = params.get('area');
    else area.value = '';
    input.value = '';
  };
  function filter() {
    const terms = clean(input.value).split(' ');
    filtered = points.filter(({el}) => {
      const row = clean(el.dataset.query);
      el.hidden = Boolean(area.value && el.dataset.region !== area.value) || !terms.every(t => row.includes(t));
      el.classList.remove('current');
      return !el.hidden;
    });
    selected = null;
    map?.closePopup();
    results.scrollTop = 0;
    $('.empty').hidden = filtered.length !== 0;
    $('#count').textContent = 'Найдено · ' + filtered.length;
    $('#fit').hidden = !window.L || !filtered.length;
    for (const link of document.querySelectorAll('.tabs a')) {
      link.search = area.value ? '?area=' + area.value : '';
    }
    if (map) fit();
  }
  if (results) {
    prepare();
    input.addEventListener('input', filter);
    area.addEventListener('change', () => {
      history.replaceState(null,'',location.pathname+(area.value?'?area='+area.value:''));
      filter();
    });
    $('#clear').addEventListener('click', () => {
      history.replaceState(null,'',location.pathname);
      prepare();
      filter();
      input.focus();
    });
    filter();
  }
  if (!window.L) {
    note.hidden = false;
    if ($('#fit')) $('#fit').hidden = true;
    document.querySelectorAll('.locate').forEach(el => { el.disabled = true; });
    return;
  }

  map = L.map('map', {
    minZoom:7, preferCanvas:true,
    zoomControl:false, scrollWheelZoom:false, zoomSnap:.25,
    zoomAnimation: !reduce.matches, fadeAnimation: !reduce.matches, attributionControl:false
  });
  L.control.zoom({position:'bottomright', zoomInTitle:'Приблизить', zoomOutTitle:'Отдалить'}).addTo(map);
  L.control.attribution({prefix:false,position:'bottomleft'}).addTo(map);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  });
  tiles.on('tileload', () => { good=true; note.hidden = true; });
  tiles.on('load', () => { note.hidden = good; });
  tiles.addTo(map);
  layer = L.layerGroup().addTo(map);
  function fit() {
    map.closePopup();
    if (filtered.length === 1) map.setView(filtered[0].latlng,15,{animate:false});
    else if (filtered.length) map.fitBounds(filtered.map(p => p.latlng),{padding:[44,51],maxZoom:13,animate:false});
    else map.setView([55.75,37.61],9,{animate:false});
    draw();
  }
  function select(point, fromList) {
    selected = point;
    if (!results) return;
    const el = point.el;
    for (const card of cards) card.classList.toggle('current',card === el);
    if (fromList) {
      map.setView(point.latlng,15,{animate:false});
      if (matchMedia('(max-width:800px)').matches) $('.map-box').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
    } else {
      results.scrollTop += el.getBoundingClientRect().top - results.getBoundingClientRect().top;
    }
    draw();
    const jump = el.querySelector('h3 a').cloneNode(true);
    jump.textContent += ' ↗';
    const popup = document.createElement('div');
    popup.append(jump);
    for (const selector of ['.direct', 'small', '.external']) {
      popup.append(el.querySelector(selector).cloneNode(true));
    }
    L.popup({offset:[0,-12],maxWidth:210}).setLatLng(point.latlng).setContent(popup).openOn(map);
  }
  function draw() {
    layer.clearLayers();
    // Если точки близко, выносим номер в сторону и соединяем его с адресом.
    const labels = [];
    for (const point of filtered) {
      const origin = map.latLngToLayerPoint(point.latlng);
      let label = origin;
      for (let k=0; k<40 && labels.some(l => l.distanceTo(label)<39); k++) {
        const radius = 44 * (1 + Math.floor(k/8));
        label = origin.add([Math.cos(k*Math.PI/4)*radius,Math.sin(k*Math.PI/4)*radius]);
      }
      labels.push(label);
      const xy = map.layerPointToLatLng(label);
      if (origin!==label) L.polyline([point.latlng,xy],{color:'#654521',weight:2,interactive:false}).addTo(layer);
      const icon = L.divIcon({className: 'point'+(selected===point?' active':''),html:point.n,iconSize:[34,34]});
      const marker = L.marker(xy,{icon,title:point.title,keyboard:!!results,interactive:!!results}).addTo(layer);
      marker.getElement().setAttribute('aria-label',point.title);
      if (results) marker.on('click',()=>select(point,false));
    }
  }
  if (results) {
    for (const point of points) point.el.querySelector('.locate').addEventListener('click',()=>select(point,true));
    $('#fit').addEventListener('click',fit);
  }
  fit();
  map.on('zoomend',draw);
  map.on('popupopen', event => {
    const close = event.popup.getElement().querySelector('.leaflet-popup-close-button');
    close?.setAttribute('aria-label','Закрыть');
    close?.setAttribute('title','Закрыть');
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { map.invalidateSize(); fit(); }).observe($('#map'));
  }
})();
