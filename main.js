(() => {
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('navigation');

  if (toggle && nav) {
    const mobile = matchMedia('(max-width: 980px)');
    const isOpen = () => nav.classList.contains('is-open');
    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) nav.querySelector('a[href], button')?.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', () => setMenu(mobile.matches && !isOpen()));
    mobile.addEventListener('change', () => setMenu(false));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });
    function closeOutside({ target }) {
      if (isOpen() && !toggle.contains(target) && !nav.contains(target)) setMenu(false);
    }
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('click', closeOutside);
    nav.addEventListener('click', ({ target }) => {
      if (!isOpen() || !target.closest('a, [data-dialog]')) return;
      setMenu(false);
      if (target.closest('[data-dialog]')) toggle.focus();
    });
  }

  document.addEventListener('click', event => {
    const { target, clientX, clientY } = event;
    const trigger = target.closest('[data-dialog]');
    if (trigger) {
      const dialog = document.getElementById(trigger.dataset.dialog);
      if (!dialog?.showModal) return;
      event.preventDefault();
      dialog.showModal();
    } else if (target.closest('[data-close]')) {
      target.closest('dialog')?.close();
    } else if (target.matches('dialog[open]')) {
      const { left, right, top, bottom } = target.getBoundingClientRect();
      if (clientX < left || clientX > right || clientY < top || clientY > bottom) target.close();
    }
  });

  document.querySelector('a[href="#first"]')?.addEventListener('click', () => {
    document.getElementById('first').open = true;
  });

  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const slides = [...hero.querySelectorAll('[data-slide]')];
  if (slides.length < 2) return;
  const indicators = hero.querySelectorAll('[data-indicator]');
  const counter = hero.querySelector('[data-index]');
  let current = 0;
  let requested = current;

  async function show(index) {
    requested = index = (index + slides.length) % slides.length;
    if (index === current) return;
    const picture = slides[index];
    const image = picture.querySelector('img');
    if (!image.hasAttribute('src') || (image.complete && !image.naturalWidth)) {
      picture.querySelectorAll('[data-srcset]').forEach(source => {
        source.srcset = source.dataset.srcset;
      });
      if (image.dataset.src) image.src = image.dataset.src;
    }
    try {
      await image.decode();
    } catch {
      if (requested === index) requested = current;
      return;
    }
    // Быстрые нажатия могут изменить выбор до завершения загрузки.
    if (index !== requested) return;
    slides[current].classList.remove('is-active');
    picture.classList.add('is-active');
    current = index;
    if (counter) counter.textContent = String(index + 1).padStart(2, '0');
    indicators.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  }

  hero.querySelector('[data-prev]')?.addEventListener('click', () => show(requested - 1));
  hero.querySelector('[data-next]')?.addEventListener('click', () => show(requested + 1));
  indicators.forEach((button, i) => button.addEventListener('click', () => show(i)));
  hero.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(requested + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  let start;
  hero.addEventListener('touchstart', ({ touches }) => {
    start = touches.length === 1 ? touches[0] : null;
  }, { passive: true });
  hero.addEventListener('touchend', ({ changedTouches }) => {
    if (!start) return;
    const dx = changedTouches[0].clientX - start.clientX;
    const dy = changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) show(requested - Math.sign(dx));
  }, { passive: true });
})();
