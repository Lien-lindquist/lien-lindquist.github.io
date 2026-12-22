// Мобильное меню
const burger = document.querySelector('.burger');
const header = document.querySelector('.header');

function setMenu(open) {
  header.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

burger.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Шапка: вниз уезжает вместе со страницей, возвращается, если прокрутить вверх на SHOW_AFTER
const SHOW_AFTER = 60; // px
let lastY = Math.max(0, window.scrollY);
let hidden = 0;        // на сколько пикселей шапка убрана вверх
let scrolledUp = 0;    // сколько прокручено вверх подряд
let jumping = false;   // идёт переход по пункту меню
let jumpTimer;

function moveHeader(px, smooth) {
  hidden = px;
  header.classList.toggle('is-returning', smooth);
  header.style.transform = px ? `translateY(${-px}px)` : '';
}

function headerHeight() {
  return header.offsetHeight + 10;
}

// Сколько прокручено с момента, когда шапка прилипла к верху экрана
function stuck(y) {
  return Math.max(0, y + parseFloat(getComputedStyle(header).top));
}

function endJumpSoon() {
  clearTimeout(jumpTimer);
  jumpTimer = setTimeout(() => { jumping = false; }, 200);
}

window.addEventListener('scroll', () => {
  const y = Math.max(0, window.scrollY);
  const delta = y - lastY;
  const moved = stuck(y) - stuck(lastY);
  lastY = y;

  if (jumping) { endJumpSoon(); return; }
  if (header.classList.contains('is-open')) return;

  if (delta > 0) {
    scrolledUp = 0;
    moveHeader(Math.min(hidden + moved, headerHeight()), false);
  } else if (delta < 0 && hidden) {
    scrolledUp -= delta;
    // в самом верху страницы ждать не нужно
    if (scrolledUp >= SHOW_AFTER || y < headerHeight()) moveHeader(0, true);
  }
}, { passive: true });

// Во время перехода шапка скрыта, чтобы не закрывать заголовок секции
document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => {
  jumping = true;
  scrolledUp = 0;
  moveHeader(headerHeight(), true);
  endJumpSoon();
}));

// Переход клавишей Tab: шапка должна быть видна
header.addEventListener('focusin', (e) => {
  if (!jumping && e.target.matches(':focus-visible')) moveHeader(0, true);
});

// Лента инструментов: копии списка, чтобы прокрутка была бесшовной
const track = document.querySelector('.tools__track');
const list = track.querySelector('ul');
for (let i = 0; i < 2; i++) {
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  track.append(copy);
}
track.classList.add('is-running');
