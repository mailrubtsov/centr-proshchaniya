(() => {
  const mast = document.querySelector('.mast');
  const urgent = document.querySelector('#first');
  const nav = mast.querySelector('#navigation');
  const phone = document.createElement('a');
  phone.className = 'dock-tel';
  phone.href = mast.querySelector('.contact').href;
  phone.textContent = '+7 (495) 157-76-29';
  phone.setAttribute('aria-label', 'Позвонить агенту круглосуточно +7 (495) 157-76-29');
  nav.append(phone);
  const dock = () => {
    mast.classList.toggle('is-docked', urgent.getBoundingClientRect().bottom <= 70);
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(dock, {rootMargin:'-70px 0px 0px'}).observe(urgent);
  else window.addEventListener('scroll', dock, {passive:true});
  dock();

  function choose(buttons, selected) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== selected;
    }
  }
  const choices = document.querySelector('#cost .choices');
  const prices = [...choices.querySelectorAll('button')];
  prices.forEach(button => button.addEventListener('click', () => {
    choose(prices, button);
    if (linkedPrice()) history.replaceState(history.state, '', '#' + button.getAttribute('aria-controls'));
  }));
  function linkedPrice() {
    return prices.find(button => '#' + button.getAttribute('aria-controls') === location.hash);
  }
  choose(prices, linkedPrice() || prices[0]);
  choices.hidden = false;

  const gallery = document.querySelector('.ceremony');
  const scenes = [...gallery.querySelectorAll('.scene')];
  const links = [...gallery.querySelectorAll('.scene-links a')];
  const controls = gallery.querySelector('.scene-controls');
  const pad = n => String(n).padStart(2, '0');
  let current = 0;
  function show(index) {
    current = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => {
      scene.hidden = i !== current;
      if (current === i) links[i].setAttribute('aria-current','true');
      else links[i].removeAttribute('aria-current');
    });
    controls.querySelector('span').textContent = pad(current + 1) + ' / ' + pad(scenes.length);
  }
  scenes.forEach((scene, i) => {
    const points = [...scene.querySelectorAll('.scene-image button')];
    points.forEach(point => point.addEventListener('click', () => choose(points, point)));
    choose(points, points[0]);
    links[i].addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(i);
      // На телефоне подписи могут быть уже ниже кадра, когда выбирают вариант.
      if (event.detail && scenes[i].getBoundingClientRect().top < 0) {
        scenes[i].scrollIntoView({block:'start'});
      }
    });
  });
  controls.querySelector('button:first-child').addEventListener('click', () => show(current - 1));
  controls.querySelector('button:last-child').addEventListener('click', () => show(current + 1));
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (links.includes(event.target)) links[current].focus();
    else if (!controls.contains(event.target)) scenes[current].querySelector('[aria-pressed=true]').focus();
  });
  let start;
  gallery.addEventListener('touchstart', event => {
    start = event.target.closest('.scene-image') && event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  gallery.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) show(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
  function linkedScene() {
    return links.findIndex(link => link.hash === location.hash);
  }
  window.addEventListener('hashchange', () => {
    const price = linkedPrice();
    if (price) {
      choose(prices, price);
      document.querySelector('#cost').scrollIntoView({block:'start'});
    }
    const index = linkedScene();
    if (index !== -1) {
      show(index);
      scenes[index].scrollIntoView({block:'start'});
    }
  });
  show(Math.max(0, linkedScene()));
  controls.hidden = false;
  gallery.classList.add('interactive');
})();
