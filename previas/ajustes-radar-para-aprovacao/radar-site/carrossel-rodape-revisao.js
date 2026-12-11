const track = document.querySelector('.layer-track');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)');
let inView = false;
let paused = false;
let dragging = false;
let timer;

function move(direction) {
  const slides = [...track.children];
  const end = track.scrollWidth - track.clientWidth;
  const stops = [...new Set(slides.map(slide => Math.min(slide.offsetLeft - slides[0].offsetLeft, end)))];
  const current = stops.reduce((best, point, index) =>
    Math.abs(point - track.scrollLeft) < Math.abs(stops[best] - track.scrollLeft) ? index : best, 0);
  const next = (current + direction + stops.length) % stops.length;
  const wrapped = next !== current + direction;
  track.scrollTo({left: stops[next], behavior: reducedMotion.matches || wrapped ? 'instant' : 'smooth'});
}

function schedule(delay = desktopPointer.matches ? 4600 : 6200) {
  clearTimeout(timer);
  if (paused || dragging || !inView || document.hidden || reducedMotion.matches || track.matches(':focus-visible')) return;
  timer = setTimeout(() => {
    move(1);
    schedule();
  }, delay);
}

track.addEventListener('keydown', event => {
  if (event.key === ' ') {
    event.preventDefault();
    paused = !paused;
    schedule();
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  }
});
track.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') return;
  dragging = true;
  schedule();
});
for (const event of ['pointerup', 'pointercancel']) {
  track.addEventListener(event, () => {
    if (!dragging) return;
    dragging = false;
    schedule(12000);
  });
}
for (const event of ['focus', 'blur']) {
  track.addEventListener(event, () => requestAnimationFrame(() => schedule()));
}
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  schedule();
}, {threshold: 0.25}).observe(track);
document.addEventListener('visibilitychange', () => schedule());
reducedMotion.addEventListener('change', () => schedule());
desktopPointer.addEventListener('change', () => schedule());
