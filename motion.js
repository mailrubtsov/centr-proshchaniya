(() => {
  const page = document.documentElement;
  const intro = document.querySelector('.intro-mark');
  const glow = document.querySelector('.still .flame-glow');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Считаем смещение от центра экрана до центра огня при каждой смене кадрирования.
  function alignFlame() {
    const frame = intro.getBoundingClientRect();
    const light = glow.getBoundingClientRect();
    const photo = glow.closest('.still').getBoundingClientRect();
    const dx = light.left + light.width / 2 - frame.left - frame.width / 2;
    const dy = light.top + light.height / 2 - frame.top - frame.height / 2;
    intro.style.setProperty('--flight-x', dx + 'px');
    intro.style.setProperty('--flight-y', dy + 'px');
    // В обоих вариантах фото огонь занимает от 24 до 36% высоты.
    intro.style.setProperty('--flame-height', photo.height * .12 + 'px');
  }

  // Начать чтение, прокрутку или звонок можно сразу.
  const input = new AbortController();
  const options = { passive: true, signal: input.signal };
  function skipIntro() {
    input.abort();
    page.classList.add('intro-skipped');
    intro?.remove();
  }
  let seen = false;
  try { seen = sessionStorage.getItem("cdp:intro") === "1"; if (intro) sessionStorage.setItem("cdp:intro","1"); } catch {}
  if (seen || !intro || !glow || reduced.matches || scrollY > 0 || (location.hash && location.hash !== '#top')) {
    skipIntro();
  } else {
    alignFlame();
    window.addEventListener('resize', alignFlame, options);
    for (const type of ['pointerdown', 'keydown', 'scroll', 'focusin']) {
      window.addEventListener(type, skipIntro, options);
    }
    reduced.addEventListener('change', skipIntro, options);
    setTimeout(skipIntro, 2850);
  }

  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduced.matches || target.closest(':target:not(#top)')) continue;
      target.classList.add('entering');
      function finish(event) {
        if (event.target !== target) return;
        target.classList.remove('entering');
        target.removeEventListener('animationend', finish);
        target.removeEventListener('animationcancel', finish);
      }
      target.addEventListener('animationend', finish);
      target.addEventListener('animationcancel', finish);
    }
  });
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
})();
