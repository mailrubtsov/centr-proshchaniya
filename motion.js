(() => {
  const page = document.documentElement;
  const intro = document.querySelector('.intro-mark');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Начать чтение, прокрутку или звонок можно сразу.
  const input = new AbortController();
  function skipIntro() {
    input.abort();
    page.classList.add('intro-skipped');
    intro?.remove();
  }
  if (reduced.matches || scrollY > 0 || (location.hash && location.hash !== '#top')) {
    skipIntro();
  } else {
    for (const type of ['pointerdown', 'keydown', 'scroll', 'focusin']) {
      window.addEventListener(type, skipIntro, { passive: true, signal: input.signal });
    }
    reduced.addEventListener('change', skipIntro, { signal: input.signal });
    setTimeout(skipIntro, 1700);
  }

  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduced.matches || target.closest(':target:not(#top)')) continue;
      target.classList.add('entering');
      target.addEventListener('animationend', event => {
        if (event.target === target) target.classList.remove('entering');
      }, { once: true });
    }
  });
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
})();
