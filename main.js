(() => {
  function revealAnswer(hash) {
    const answer = document.getElementById(hash?.slice(1));
    if (answer?.matches('.answers details')) answer.open = true;
  }
  function followHash() { revealAnswer(location.hash); }
  followHash();
  window.addEventListener('hashchange', followHash);

  document.addEventListener('click', event => {
    const { target, clientX, clientY } = event;
    const trigger = target.closest('[data-dialog]');
    if (trigger) {
      const dialog = document.getElementById(trigger.dataset.dialog);
      if (!dialog?.showModal) return;
      event.preventDefault();
      trigger.closest('dialog[open]')?.close();
      dialog.showModal();
      return;
    }

    const link = target.closest('a[href]');
    if (link?.hash) revealAnswer(link.hash);
    if (link || target.closest('[data-close]')) {
      if (!link) event.preventDefault();
      target.closest('dialog[open]')?.close();
    } else if (target.matches('dialog[open]')) {
      const { left, right, top, bottom } = target.getBoundingClientRect();
      if (clientX < left || clientX > right || clientY < top || clientY > bottom) target.close();
    }
  });

  const services = document.querySelectorAll('button[data-service]');
  const illustrations = document.querySelectorAll('figure[data-illustration]');
  function selectService({ currentTarget }) {
    services.forEach(button => button.classList.toggle('is-current', button === currentTarget));
    illustrations.forEach(figure => {
      const active = figure.dataset.illustration === currentTarget.dataset.service;
      figure.classList.toggle('is-current', active);
      figure.setAttribute('aria-hidden', String(!active));
    });
  }
  services.forEach(button => {
    button.addEventListener('mouseenter', selectService);
    button.addEventListener('focus', selectService);
    button.addEventListener('click', selectService);
  });

  for (const section of document.querySelectorAll('#memory, #first')) {
    const buttons = section.querySelectorAll('button[aria-controls]');
    buttons.forEach(button => button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-controls');
      buttons.forEach(item => {
        const name = item.getAttribute('aria-controls');
        item.setAttribute('aria-pressed', String(selected === name));
        document.getElementById(name).hidden = selected !== name;
      });
    }));
  }
  document.querySelector('#print-guide').addEventListener('click', () => window.print());
})();

(() => {
  const mast = document.querySelector('.mast');
  const menu = mast.querySelector('.menu');
  const nav = mast.querySelector('nav');
  const mobile = matchMedia('(max-width:940px)');
  const triggers = nav.querySelectorAll('.nav-trigger');
  let active, hover, closeTimer, hoverTimer;
  const expanded = () => menu.getAttribute('aria-expanded') === 'true';

  function setGroup(button, byHover = false) {
    clearTimeout(closeTimer);
    clearTimeout(hoverTimer);
    active = button;
    hover = byHover;
    triggers.forEach(item => {
      item.setAttribute('aria-expanded', String(item === active));
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== active;
    });
  }

  function closeAll() {
    setGroup(null);
    menu.setAttribute('aria-expanded', 'false');
  }

  menu.addEventListener('click', () => {
    if (expanded()) closeAll();
    else {
      menu.setAttribute('aria-expanded', 'true');
      nav.scrollTop = 0;
    }
  });
  triggers.forEach(button => {
    button.addEventListener('click', () => setGroup(active === button && !hover ? null : button));
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || mobile.matches) return;
      clearTimeout(closeTimer);
      if (button !== active) hoverTimer = setTimeout(() => setGroup(button, true), 210);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      setGroup(button);
      button.nextElementSibling.querySelector('a,button')?.focus();
    });
  });
  nav.addEventListener('pointerleave', () => {
    if (hover && !mobile.matches) closeTimer = setTimeout(closeAll, 280);
  });
  nav.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  nav.addEventListener('click', event => {
    if (!event.target.closest('a, [data-dialog]')) return;
    if (event.target.closest('[data-dialog]')) (expanded() ? menu : active)?.focus({ preventScroll:true });
    closeAll();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (active) {
      active.focus();
      setGroup(null);
    } else if (expanded()) {
      menu.focus();
      closeAll();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) closeAll();
  });
  document.addEventListener('focusin', ({ target }) => {
    if (target === document.body) return;
    if (!mast.contains(target)) closeAll();
    else if (active && !active.parentElement.contains(target) && !mobile.matches) setGroup(null);
  });
  mobile.addEventListener('change', closeAll);

  mast.querySelectorAll('.copy-tel').forEach(button => {
    const feedback = button.nextElementSibling;
    let timer;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(mast.querySelector('.contact span').textContent);
        feedback.textContent = 'Номер скопирован';
      } catch {
        feedback.textContent = 'Номер для копирования +7 (495) 157-76-29';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { feedback.textContent = ''; }, 3200);
    });
  });
})();
