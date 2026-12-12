(async () => {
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
    const text = [title, $('.place-address').textContent, $('dt').textContent, $('.tel')?.textContent||'Телефон не подтверждён',$('.place-hours').textContent, $('.place-info').textContent, 'Уточните точку входа у учреждения.',...Array.from(document.querySelectorAll('.checklist li'),el=>el.textContent)].join(' · ');
    try {
      if (navigator.share) return await navigator.share({ title, text, url });
      await navigator.clipboard.writeText(text + ' ' + url);
      $('#feedback').textContent = 'Сведения об учреждении и ссылка скопированы';
    } catch (e) {
      if (e.name !== 'AbortError') $('#feedback').textContent = text + ' ' + url;
    }
  });

  if (!$('#map')) return;
  const results = $('.results');
  const root = $('.directory');
  const input = $('.filters input');
  const area = $('#area');
  const hasPhone = $('#has-phone'), hasPoint = $('#has-point');
  const more = $('#more-results');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:800px)');
  const toggle = $('.map-toggle');
  const grid = $('.directory-grid');
  const note = $('#map-note');
  const old = history.state?.directory;
  const params = new URLSearchParams(location.search);
  const placeKey=new URLSearchParams(location.hash.slice(1)).get('place');
  const mapRequested = params.get('view')==='map';
  let mobileMap = old?.mobileMap ?? mapRequested;
  let map, layer, selected, good=false, city='', rememberTimer;
  let points=[], filtered=[], matches=[], limit=20;
  const make=(tag,cls,text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text)el.textContent=text;
    return el;
  };
  function card(p){
    if (p.el) return p.el;
    const el = make('article');
    const div = make('div');
    if (p.latlng) {
      const pin=make('button','locate',p.n);
      pin.disabled=!window.L;
      pin.setAttribute('aria-label','Показать на карте — '+p.title);
      pin.addEventListener('click',()=>select(p,true));
      el.append(pin);
    } else el.append(make('span','no-pin','—'));
    div.append(make('p','kicker',p.label+' · '+p.city));
    const h=make('h3');
    const link=make('a','',p.title);
    link.href=root.dataset.base+p.path;
    h.append(link);
    div.append(h,make('p','',p.address));
    if(p.phone) {
      const phone=make('a','direct',p.phone);
      phone.href='tel:+'+p.phone.replace(/\D/g,'');
      phone.dataset.action='institution';
      div.append(phone,make('small','',p.phoneLabel));
    } else div.append(make('small','missing','Телефон не подтверждён'));
    const actions=make('div','actions');
    const detail=make('a','under','Подробнее ↗');
    detail.href=link.href;
    const route=make('a','external',p.latlng?'Маршрут ↗':'Поиск адреса ↗');
    route.href='https://yandex.ru/maps/?'+(p.latlng?'rtext=~'+p.lat+'%2C'+p.lng+'&rtt=auto':'text='+encodeURIComponent(p.name+' '+p.address));
    route.dataset.action='route';
    route.target='_blank';
    route.rel='noopener';
    actions.append(detail,route);
    div.append(actions);
    el.append(div);
    p.el=el;
    return el;
  }
  function show(start=0) {
    const fragment=document.createDocumentFragment();
    for(const p of matches.slice(start,limit))fragment.append(card(p));
    more.before(fragment);
    more.hidden=limit>=matches.length;
    if(!more.hidden)more.textContent='Показать ещё · '+Math.min(20,matches.length-limit);
  }
  function syncTabs() {
    for (const link of document.querySelectorAll('.tabs a')) {
      const state=new URLSearchParams();
      if(!city)state.set('area',area.value||'all');
      if(mobileMap)state.set('view','map');
      if(hasPhone.checked)state.set('phone','1');
      if(hasPoint.checked)state.set('point','1');
      link.search=state.toString();
      link.hash=input.value.trim()?'find='+encodeURIComponent(input.value.trim()):'';
    }
  }
  function openMap(open) {
    if (!grid) return;
    const available=window.L && filtered.length>0;
    grid.classList.toggle('collapsed', !available || mobile.matches && !open);
    grid.classList.toggle('list-only',!available);
    toggle.hidden = !mobile.matches || !available;
    toggle.textContent = open ? 'Скрыть карту' : 'Показать карту';
    toggle.setAttribute('aria-expanded',String(open));
    $('#fit').hidden = !open || !available;
    if(open && map && available) map.invalidateSize();
  }
  function remember() {
    const directory={query:input.value,region:area.value,city,top:results.scrollTop,mobileMap,limit,phone:hasPhone.checked,point:hasPoint.checked};
    try { history.replaceState({...history.state, directory},''); } catch {}
  }
  function setMobileMap(open) {
    mobileMap=open;
    openMap(!mobile.matches||open);
    syncTabs();
    remember();
    if(open && map && !selected)fit();
  }
  function filter(initial=false){
    const term=input.value.trim().toLowerCase();
    const priority = city && city !== 'Москва' && city !== 'Московская область';
    const local = p => priority && p.city===city;
    matches=points.filter(p=>(!area.value||p.region===area.value) && (!hasPhone.checked||p.phone) &&
      (!hasPoint.checked||p.latlng) && (!term||(window.cdpMatch?cdpMatch(p.query,term):p.query.toLowerCase().includes(term))));
    if(priority)matches.sort((a,b)=>Number(local(b))-Number(local(a)));
    filtered=matches.filter(p=>p.latlng);
    const message = $('.area-note');
    message.hidden=!priority;
    if(priority) message.textContent=matches.some(local)?'Сначала показаны учреждения вашего города · '+city:
      'В городе «'+city+'» совпадений пока нет. Ниже показаны результаты по области.';
    selected?.el?.classList.remove('current');
    selected=null;
    map?.closePopup();
    results.querySelectorAll('article').forEach(el=>el.remove());
    limit=initial && old?.limit || 20;
    show();
    results.scrollTop=0;
    $('.empty').hidden=!!matches.length;
    $('#count').textContent='Найдено '+matches.length+(window.L?' · На карте '+filtered.length:' · Карта недоступна');
    openMap(!mobile.matches||mobileMap);
    syncTabs();
    if(map && filtered.length && !grid.classList.contains('collapsed'))fit();
    clearTimeout(rememberTimer);
    rememberTimer=setTimeout(remember,150);
  }
  if(results) {
    try {
      const response=await fetch(root.dataset.base+'../../assets/atlas.json?v=10');
      if(!response.ok)throw Error();
      const data=await response.json();
      points=data.filter(p=>!root.dataset.kind||p.kind===root.dataset.kind).map((p,i)=>({...p,
        title:p.name,n:String(i+1).padStart(2,'0'),latlng:p.lat?[p.lat,p.lng]:null,
        query:[p.name,p.address,p.city,p.tags,p.slug].join(' ')
      }));
    } catch {
      $('#load-warning').hidden=false;
      points=Array.from(results.querySelectorAll('article'),(el,i)=>({
        el,city:el.dataset.city,region:el.dataset.region,query:el.dataset.query,
        phone:el.querySelector('.direct')?.textContent,n:String(i+1).padStart(2,'0'),
        title:el.querySelector('h3').textContent,latlng:el.dataset.lat?[+el.dataset.lat,+el.dataset.lng]:null
      }));
      for(const p of points)p.el.querySelector('.locate')?.addEventListener('click',()=>select(p,true));
    }
    $('.quick-filters').hidden=false;
    const useCity=value=>{ city=value||'';area.value=city?(city==='Москва'?'msk':'mo'):''; };
    if(old){
      area.value=old.region;
      input.value=old.query;
      city=old.city;
    } else {
      const param=params.get('area');
      if(['msk','mo','all'].includes(param))area.value=param==='all'?'':param;
      else try { useCity(localStorage.getItem('cdp:city')); } catch {}
      input.value=new URLSearchParams(location.hash.slice(1)).get('find')||'';
    }
    hasPhone.checked=old?.phone??params.has('phone');
    hasPoint.checked=old?.point??params.has('point');
    more.addEventListener('click',()=>{
      const next=limit;
      limit+=20;
      show(next);
      matches[next]?.el.querySelector('a')?.focus();
      remember();
    });
    input.addEventListener('input',()=>filter());
    for(const el of [hasPhone,hasPoint])el.addEventListener('change',()=>filter());
    document.addEventListener('citychange',event=>{useCity(event.detail);filter()});
    area.addEventListener('change',()=>{city='';filter()});
    $('#clear').addEventListener('click',()=>{
      useCity(''); input.value='';hasPhone.checked=hasPoint.checked=false;
      history.replaceState(null,'',location.pathname+'?area=all');
      filter();input.focus();
    });
    toggle.addEventListener('click',()=>setMobileMap(!mobileMap));
    mobile.addEventListener('change',()=>openMap(!mobile.matches||mobileMap));
    if(!old && placeKey){
      const target=points.find(p=>p.slug===placeKey);
      if(target) input.value=target.title;
    }
    filter(true);
    if(old)results.scrollTop=old.top;
    else if(mapRequested)requestAnimationFrame(()=>grid.scrollIntoView({block:'start',behavior:'instant'}));
    window.addEventListener('pagehide',remember);
    results.addEventListener('click',remember);
  } else {
    const el=$('[data-lat]');
    if(!el)return;
    filtered=[{el,n:'01',title:el.dataset.name,latlng:[+el.dataset.lat,+el.dataset.lng]}];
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
    selected?.el?.classList.remove('current');
    selected=null;
    map.closePopup();
    if(grid?.classList.contains('collapsed'))return;
    if (filtered.length === 1) map.setView(filtered[0].latlng,15,{animate:false});
    else if (filtered.length) map.fitBounds(filtered.map(p => p.latlng),{padding:[44,51],maxZoom:13,animate:false});
    else map.setView([55.75,37.61],9,{animate:false});
    draw();
  }
  function select(point, fromList) {
    selected?.el?.classList.remove('current');
    selected = point;
    if (!results) return;
    const index=matches.indexOf(point);
    if(index>=limit){
      matches.splice(index,1);
      matches.unshift(point);
      results.querySelectorAll('article').forEach(el=>el.remove());
      show();
    }
    const el=card(point);
    el.classList.add('current');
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
      if(el.querySelector(selector))popup.append(el.querySelector(selector).cloneNode(true));
    }
    L.popup({offset:[0,-12],maxWidth:210}).setLatLng(point.latlng).setContent(popup).openOn(map);
  }
  function draw() {
    layer.clearLayers();
    // До масштаба квартала показываем группы, вблизи — отдельные объекты.
    const groups = [];
    const visibleBounds=map.getBounds().pad(.15);
    const clustered = map.getZoom() < 14 && !selected;
    for (const point of filtered) {
      if(!visibleBounds.contains(point.latlng))continue;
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
        marker.getElement()?.setAttribute('aria-label',title);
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
      marker.getElement()?.setAttribute('aria-label',point.title);
      if (results) marker.on('click',()=>select(point,false));
    }
  }
  if (results) {

    $('#fit').addEventListener('click',fit);
  }
  // При первой загрузке карта может быть скрыта. Leaflet добавляет слои
  // после первого setView, поэтому ждём готовности до подписки на moveend.
  fit();
  map.whenReady(()=>{
    map.on('moveend',()=>{if(map.getZoom()<14)selected=null;draw();});
  });
  if(placeKey && !old){
    const target=filtered.find(p=>p.slug===placeKey);
    if(target) select(target,true);
  }
  map.on('popupopen', event => {
    const close = event.popup.getElement().querySelector('.leaflet-popup-close-button');
    close?.setAttribute('aria-label','Закрыть');
    close?.setAttribute('title','Закрыть');
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { map.invalidateSize(); if(!selected) fit(); }).observe($('#map'));
  }
})();
