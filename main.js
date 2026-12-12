(() => {
  const first = document.querySelector('details#first');
  function openFirst() {
    if (first) first.open = true;
  }
  function followHash() {
    if (location.hash === '#first') openFirst();
  }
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
    if (link?.getAttribute('href') === '#first') openFirst();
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
})();
