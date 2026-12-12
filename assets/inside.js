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
    const url = location.origin + location.pathname;
    const text = [title, $('.place-address').textContent, $('dt').textContent, $('.tel').textContent,$('.place-hours').textContent, $('.place-info').textContent, 'Уточните точку входа у учреждения.',...Array.from(document.querySelectorAll('.checklist li'),el=>el.textContent)].join(' · ');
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
  const mobile = matchMedia('(max-width:800px)');
  const toggle = $('.map-toggle');
  const grid = $('.directory-grid');
  const old = history.state?.directory;
  const mapRequested = new URLSearchParams(location.search).get('view') === 'map';
  let mobileMap = old?.mobileMap ?? mapRequested;
  function syncTabs() {
    for (const link of document.querySelectorAll('.tabs a')) {
      const params = new URLSearchParams();
      if (!city) params.set('area',area.value || 'all');
      if (mobileMap) params.set('view','map');
      link.search = params.toString();
    }
  }
  function openMap(open) {
    if (!grid) return;
    grid.classList.toggle('collapsed', mobile.matches && !open);
    toggle.hidden = !mobile.matches || !window.L;
    toggle.textContent = open ? 'Скрыть карту' : 'Показать карту';
    toggle.setAttribute('aria-expanded', String(open));
    $('#fit').hidden = !open || !window.L || !filtered.length;
    if(open && map) map.invalidateSize();
  }
  let city = '';
  let rememberTimer;
  function remember() {
    const directory = {query: input.value, region:area.value, city, top:results.scrollTop, mobileMap};
    try { history.replaceState({...history.state, directory},''); } catch {}
  }
  function setMobileMap(open) {
    mobileMap = open;
    openMap(!mobile.matches || open);
    syncTabs();
    remember();
  }
  function filter() {
    const term = input.value.trim().toLowerCase();
    const matches = el=>window.cdpMatch ? cdpMatch(el.dataset.query,term) : el.dataset.query.toLowerCase().includes(term);
    filtered = points.filter(({el}) => {
      el.hidden = Boolean(area.value && el.dataset.region !== area.value) || !matches(el);
      el.classList.remove('current');
      return !el.hidden;
    });
    const priority = city && city !== 'Москва' && city !== 'Московская область';
    const local = p => priority && p.el.dataset.city === city;
    filtered.sort((a,b)=>Number(local(b))-Number(local(a)));
    for (const item of filtered) results.append(item.el);
    const message = $('.area-note');
    message.hidden = !priority;
    if(priority) message.textContent = filtered.some(local) ?
      'Сначала показаны учреждения вашего города · ' + city :
      'В городе «'+city+'» совпадений пока нет. Ниже показаны результаты по области.';
    selected = null;
    map?.closePopup();
    results.scrollTop = 0;
    $('.empty').hidden = filtered.length !== 0;
    $('#count').textContent = 'Найдено · ' + filtered.length;
    $('#fit').hidden = !window.L || !filtered.length || (mobile.matches && grid.classList.contains('collapsed'));
    syncTabs();
    if (map) fit();
    clearTimeout(rememberTimer);
    rememberTimer = setTimeout(remember, 160);
  }
  if (results) {
    const updateLayout = () => openMap(!mobile.matches || (mobileMap && !!window.L));
    updateLayout();
    toggle.addEventListener('click',()=>setMobileMap(!mobileMap));
    mobile.addEventListener('change',updateLayout);
    const param = new URLSearchParams(location.search).get('area');
    const useCity = value => {
      city = value || '';
      area.value = city ? (city === 'Москва' ? 'msk' : 'mo') : '';
    };
    if(old) {
      area.value=old.region;
      input.value=old.query;
      city=old.city;
    } else if (['msk','mo','all'].includes(param)) area.value = param === 'all' ? '' : param;
    else {
      try { useCity(localStorage.getItem('cdp:city')); } catch {}
    }
    input.addEventListener('input', filter);
    document.addEventListener('citychange',event=>{
      history.replaceState(null,'',location.pathname);
      useCity(event.detail);
      filter();
    });
    area.addEventListener('change', () => {
      city = '';
      history.replaceState(null,'',location.pathname+'?area='+(area.value||'all'));
      filter();
    });
    $('#clear').addEventListener('click', () => {
      useCity('');
      input.value='';
      history.replaceState(null,'',location.pathname+'?area=all');
      filter();
      input.focus();
    });
    filter();
    if(old) results.scrollTop=old.top;
    else if (mapRequested) requestAnimationFrame(() => grid.scrollIntoView({block:'start',behavior:'instant'}));
    window.addEventListener('pagehide',remember);
    results.addEventListener('click',remember);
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
  tiles.on('loading', () => { good=false; });
  tiles.on('tileerror', () => { note.hidden = false; });
  tiles.on('tileload', () => { good=true; note.hidden = true; });
  tiles.on('load', () => { note.hidden = good; });
  tiles.addTo(map);
  layer = L.layerGroup().addTo(map);
  function fit() {
    selected=null;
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
      if(mobile.matches) setMobileMap(true);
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
    // До масштаба квартала показываем группы, вблизи — отдельные объекты.
    const groups = [];
    const clustered = map.getZoom() < 14 && !selected;
    for (const point of filtered) {
      const px = map.latLngToLayerPoint(point.latlng);
      const group = clustered && groups.find(g=>g.px.distanceTo(px)<51);
      if (group) group.items.push(point);
      else groups.push({px, items:[point]});
    }
    // Если точки близко, выносим номер в сторону и соединяем его с адресом.
    const labels = [];
    for (const {items} of groups) {
      const point = items[0];
      if (items.length>1) {
        const title = 'Приблизить группу учреждений, всего ' + items.length;
        const icon = L.divIcon({className:'point cluster', html:String(items.length), iconSize:[42,42]});
        const marker=L.marker(point.latlng,{icon,title}).addTo(layer);
        marker.getElement().setAttribute('aria-label',title);
        marker.on('click',()=>map.setView(point.latlng,Math.min(14,map.getZoom()+2),{animate:!reduce.matches}));
        continue;
      }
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
  map.on('zoomend',()=>{if(map.getZoom()<14)selected=null;draw();});
  map.on('popupopen', event => {
    const close = event.popup.getElement().querySelector('.leaflet-popup-close-button');
    close?.setAttribute('aria-label','Закрыть');
    close?.setAttribute('title','Закрыть');
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { map.invalidateSize(); if(!selected) fit(); }).observe($('#map'));
  }
})();
