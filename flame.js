// Профиль пламени привязан к фитилю в координатах натюрморта 1672 × 941.
(() => {
  const photo = document.querySelector('.still img');
  const canvas = document.querySelector('.fire');
  const ctx = canvas.getContext('2d');
  if (!ctx || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { width, height } = canvas;
  const frame = ctx.createImageData(width, height);
  const ramp = v => Math.min(1, Math.max(0, v));
  const sin = Math.sin;
  let visible = false, timer = 0, last = 0, backdrop;

  // Берём пробу янтарного ореола по обе стороны огня. Нижний край
  // сливается с неподвижной синей частью огня у фитиля.
  function sample() {
    const source = document.createElement('canvas');
    source.width = width;
    source.height = height;
    const c = source.getContext('2d');
    c.drawImage(photo, -788, -170, 1672, 941);
    const bytes = c.getImageData(0, 0, width, height).data;
    // До декодирования WebP некоторые браузеры возвращают прозрачный буфер.
    const center = (Math.floor(height/2)*width + 19)*4;
    if (bytes[center+3] < 250 || bytes[center] < 60) return null;
    const bg = new Float32Array(bytes.length);
    for (let y = 0; y < height; y++) {
      const row = y * width * 4;
      for (let x = 0; x < width; x++) {
        const d = x - 47.5;
        const i = row + x * 4;
        const w = ramp((44 - Math.abs(d)) / 18) * ramp(y / 26) * ramp((154 - y) / 18);
        for (let k = 0; k < 3; k++) {
          const left = bytes[row + 4 * 19 + k];
          const right = bytes[row + 4 * 76 + k];
          bg[i + k] = left + (right - left) * (d / 57 + .5);
        }
        frame.data[i + 3] = 255 * w;
      }
    }
    return bg;
  }

  function paint(time) {
    timer = requestAnimationFrame(paint);
    if (time - last < 33) return;
    last = time;
    const t = time / 1000;
    const length = 111 + 6 * sin(t * 3.4) + 3.7 * sin(t * 7.7) + 1.8 * sin(t * 13);
    const pixels = frame.data;
    for (let y = 0; y < height; y++) {
      const rise = (160 - y) / length;
      const phase = t - rise * .18;
      const wind = 7 * sin(phase * 2.75) + 3.2 * sin(phase * 6.2) + 1.5 * sin(phase * 11.6);
      const axis = 47.4 + wind * rise ** 2 + sin(t * 5 - rise * 7) * rise;
      const radius = 12.1 * (1 - rise ** 2.28) * (1 + .048 * sin(phase * 8));
      const tip = ramp((1 - rise) * 17);
      const heat = 1 - .34 * rise ** 4;
      const halo = ramp((1.28 - rise) * 3.8) * (1 + .07 * sin(phase * 9));
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const edge = Math.abs(x - axis) - radius;
        const light = halo / (1 + (Math.max(0, edge) / 11) ** 2);
        const core = tip * ramp(.5 - edge * .47);
        const inner = core * ramp(.5 - edge * .18) * heat;
        pixels[i] = backdrop[i] + 106 * light + 53 * core;
        pixels[i+1] = backdrop[i+1] + 78 * light + 40 * core + 43 * inner;
        pixels[i+2] = backdrop[i+2] + 30 * light + 45 * core + 115 * inner;
      }
    }
    ctx.putImageData(frame, 0, 0);
  }

  let paused = false;
  const toggle = document.querySelector('.pause-fire');
  toggle.addEventListener('click', () => {
    paused = !paused;
    document.documentElement.classList.toggle('still-mode', paused);
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.setAttribute('aria-label', paused ? 'Возобновить движение' : 'Приостановить движение');
    toggle.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
    sync();
  });
  function sync() {
    toggle.hidden = reduced.matches;
    cancelAnimationFrame(timer);
    canvas.hidden = paused || reduced.matches || !visible || document.hidden;
    if (canvas.hidden || !photo.complete || !photo.naturalWidth) {
      canvas.hidden = true;
      return;
    }
    try {
      backdrop ||= sample();
      if (!backdrop) {
        canvas.hidden = true;
        return;
      }
      timer = requestAnimationFrame(paint);
    } catch {
      canvas.hidden = true; // Локальный просмотр без доступа к пикселям.
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(photo);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  photo.addEventListener('load', () => {
    backdrop = null;
    sync();
  });
})();
