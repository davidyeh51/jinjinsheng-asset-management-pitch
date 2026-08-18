const slides = [...document.querySelectorAll('.slide')];
const currentEl = document.querySelector('.current');
const totalEl = document.querySelector('.total');
const progressEl = document.querySelector('.progress span');
const prevButton = document.querySelector('.prev');
const nextButton = document.querySelector('.next');
const overviewToggle = document.querySelector('.overview-toggle');
const overview = document.querySelector('.overview');
let current = 0;
let touchStartX = 0;

totalEl.textContent = String(slides.length).padStart(2, '0');
slides.forEach((slide, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `${String(index + 1).padStart(2, '0')} · ${slide.dataset.title}`;
  button.addEventListener('click', () => goTo(index));
  overview.append(button);
});

function goTo(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === current));
  currentEl.textContent = String(current + 1).padStart(2, '0');
  progressEl.style.width = `${((current + 1) / slides.length) * 100}%`;
  document.body.classList.toggle('light-controls', slides[current].classList.contains('slide--now'));
  document.querySelectorAll('.overview button').forEach((button, buttonIndex) => button.classList.toggle('is-current', buttonIndex === current));
  overview.classList.remove('is-open');
  overviewToggle.setAttribute('aria-expanded', 'false');
  window.location.hash = `slide-${current + 1}`;
}

prevButton.addEventListener('click', () => goTo(current - 1));
nextButton.addEventListener('click', () => goTo(current + 1));
overviewToggle.addEventListener('click', () => {
  const open = overview.classList.toggle('is-open');
  overviewToggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', (event) => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); goTo(current + 1); }
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) { event.preventDefault(); goTo(current - 1); }
  if (event.key === 'Home') { event.preventDefault(); goTo(0); }
  if (event.key === 'End') { event.preventDefault(); goTo(slides.length - 1); }
  if (event.key === 'Escape') { overview.classList.remove('is-open'); overviewToggle.setAttribute('aria-expanded', 'false'); }
});
document.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
document.addEventListener('touchend', (event) => {
  const delta = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(delta) > 45) goTo(current + (delta < 0 ? 1 : -1));
}, { passive: true });

document.querySelector('.cta').addEventListener('click', async (event) => {
  const message = event.currentTarget.dataset.copy;
  const status = document.querySelector('.copy-status');
  try {
    await navigator.clipboard.writeText(message);
    status.textContent = '洽詢訊息已複製，可直接貼給您的專案窗口。';
  } catch {
    status.textContent = message;
  }
});

const initial = Number(window.location.hash.replace('#slide-', '')) - 1;
goTo(Number.isInteger(initial) && initial >= 0 ? initial : 0);
