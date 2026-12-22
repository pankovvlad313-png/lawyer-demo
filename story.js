// One native scroll timeline, also used in the offline preview.
(() => {
  const find = selector => document.querySelector(selector);
  const hero = find('.hero');
  if (!hero || hero.dataset.timeline) return;
  hero.dataset.timeline = 'ready';
  const opening = find('.opening');
  const art = find('.tableau');
  const statue = find('.statue');
  const orbit = find('.orbit');
  const seal = find('.seal');
  const ring = find('.lettering');
  const office = find('.office');
  const bio = find('.bio');
  const desk = office.querySelector('img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = t => t * t * (3 - 2 * t);
  const phase = (x, start, end) => ease(clamp((x - start) / (end - start)));
  let finished = false;
  let frame, height, width, start, size, seam;

  function measure() {
    height = window.innerHeight;
    width = hero.clientWidth;
    start = art.offsetTop;
    size = statue.offsetWidth;
    seam = hero.offsetHeight;
    render();
  }
  function render() {
    frame = 0;
    if (reduce.matches) return;
    const y = Math.max(0, window.scrollY);
    finished = y >= seam;
    const cameraY = Math.min(y, seam);
    const narrow = width <= 820;
    // The title gives way to the face. Keep the original sculpture proportions.
    const advance = phase(y, 0, start + size * .45);
    const zoom = 1 + advance * (narrow ? .09 : .36);
    const travel = Math.min(cameraY, start) * .19 + Math.max(0, cameraY - start) * .56;
    const drift = narrow ? 0 : -.019 * size * advance;
    opening.style.transform = 'translateY(' + (-Math.min(y, start) * .19) + 'px)';
    opening.style.opacity = 1 - phase(y, start * .32, start * .96);
    statue.style.transform = 'translate3d(' + drift + 'px,' + travel + 'px,0) scale(' + zoom + ')';
    orbit.style.transform = 'translateY(' + travel * .62 + 'px) scale(' + (1 + advance * .14) + ')';

    // Follow the clasp until the rotating seal locks onto the top of the desk.
    const gap = seam - (start + travel + size * .526 * zoom);
    const join = phase(gap / size, .18, .005);
    const reveal = phase(gap / size, .26, .09);
    const offset = -Math.max(0, gap) * (1 - join);
    const claspX = ((narrow ? .07 : 0) + .019 * zoom) * size + drift;
    seal.style.transform = 'translate3d(' + claspX * (1 - join) + 'px,' + offset + 'px,0) scale(' + (.35 + .65 * reveal) + ')';
    seal.style.opacity = reveal;
    const depth = phase(y + height - seam, 0, height);
    ring.style.transform = 'rotate(' + (-112 + 112 * depth) + 'deg)';
    const inset = (1 - depth) * (narrow ? 4 : 7);
    office.style.clipPath = 'inset(0 ' + inset + '% 0 round ' + inset * 4 + 'px ' + inset * 4 + 'px 0 0)';
    desk.style.transform = 'scale(' + (1.12 - depth * .12) + ')';
    const intro = phase(y + height - seam, 30, height * .57);
    bio.style.opacity = intro;
    bio.style.transform = 'translateY(' + ((1 - intro) * 40) + 'px)';

  }
  function scroll() {
    if (finished && window.scrollY >= seam) return;
    if (!frame && !reduce.matches) frame = requestAnimationFrame(render);
  }
  function mode() {
    if (reduce.matches) {
      [opening, statue, orbit, seal, ring, office, desk, bio].forEach(el => {
        for (const key of ['opacity', 'transform', 'clip-path']) el.style.removeProperty(key);
      });
    } else measure();
  }
  const resize = new ResizeObserver(measure);
  [hero, bio].forEach(el => resize.observe(el));
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('pageshow', mode);
  reduce.addEventListener('change', mode);
  mode();
})();

// Local integration point. Never include contact fields or the draft.
document.addEventListener('click', event => {
  const target = event.target.closest('a[href^="tel:"], .consultationTrigger');
  if (target) window.dispatchEvent(new CustomEvent('lawyer:metric', {
    detail: target.matches('a') ? 'call_click' : 'draft_open'
  }));
});
