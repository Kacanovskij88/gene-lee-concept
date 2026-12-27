const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
const toggle = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });

// Hide the phone bar while the full booking section is on screen, so buttons aren't doubled.
new IntersectionObserver(([e]) => document.querySelector('.bar').classList.toggle('away', e.isIntersecting), { threshold: .2 })
  .observe(document.getElementById('book'));

// Before/after: drag or tap anywhere on the photo; arrow keys work through the hidden range input.
document.querySelectorAll('.ba').forEach(box => {
  const range = box.querySelector('input');
  const set = v => { range.value = v; box.style.setProperty('--p', range.value + '%'); };
  const move = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); move(e); });
  box.addEventListener('pointermove', e => { if (box.hasPointerCapture(e.pointerId)) move(e); });
  range.addEventListener('input', () => set(range.value));
});

// Reviews: six cards of equal length, "Read more" only where text is cut, then the rest on request.
const quotes = document.getElementById('quotes');
const showAll = document.querySelector('.show-all');
quotes.classList.add('clamp', 'few');
showAll.hidden = false;
const readMore = [...quotes.querySelectorAll('figure')].map(fig => {
  const text = fig.querySelector('blockquote');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'more-btn';
  btn.textContent = 'Read more';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', text.id);
  text.after(btn);
  btn.addEventListener('click', () => {
    const open = fig.classList.toggle('open');
    btn.textContent = open ? 'Read less' : 'Read more';
    btn.setAttribute('aria-expanded', open);
  });
  return { fig, text, btn };
});
const measure = () => readMore.forEach(({ fig, text, btn }) => {
  if (!fig.classList.contains('open') && text.clientHeight) btn.hidden = text.scrollHeight <= text.clientHeight + 2;
});
showAll.addEventListener('click', () => {
  const few = quotes.classList.toggle('few');
  showAll.textContent = few ? 'Read all 17 reviews' : 'Show fewer reviews';
  showAll.setAttribute('aria-expanded', !few);
  if (few) document.getElementById('reviews').scrollIntoView();
  measure();
});
addEventListener('resize', measure);
document.fonts.ready.then(measure);

// Motion. Everything stays visible if this never runs or the visitor prefers less movement.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    e.target.classList.remove('pre');
    reveal.unobserve(e.target);
    // drop the helper classes afterwards so hover effects behave normally
    setTimeout(() => e.target.classList.remove('reveal'), 1400);
  }), { rootMargin: '0px 0px -8% 0px' });
  const items = 'main section:not(.hero) > h2, .sec-head, .center, .facts div, .group-name, .rows details, .compare article, .doctor figure, .doctor > div, .quotes figure:nth-child(-n+6), .steps li, .book .actions';
  document.querySelectorAll(items).forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    const i = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--d', (i % 4) * 0.08 + 's');
    el.classList.add('reveal', 'pre');
    reveal.observe(el);
  });

  // Newly opened reviews arrive one after another.
  showAll.addEventListener('click', () => {
    if (quotes.classList.contains('few')) return;
    quotes.querySelectorAll('figure:nth-child(n+7)').forEach((f, i) => {
      f.style.setProperty('--d', Math.min(i, 8) * 0.05 + 's');
      f.classList.add('just-shown');
    });
  });

  // Each slider sweeps once when first seen, to show it can be dragged. Any touch stops it.
  const hint = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const box = e.target;
    hint.unobserve(box);
    let stop = false;
    const cancel = () => { stop = true; };
    box.addEventListener('pointerdown', cancel, { once: true });
    box.querySelector('input').addEventListener('keydown', cancel, { once: true });
    const t0 = performance.now() + 250;
    const step = now => {
      if (stop) return;
      const t = Math.min(Math.max((now - t0) / 1800, 0), 1);
      const ease = t * t * (3 - 2 * t);
      box.style.setProperty('--p', 50 + 24 * Math.sin(ease * Math.PI * 2) + '%');
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  document.querySelectorAll('.ba').forEach(box => hint.observe(box));
}
