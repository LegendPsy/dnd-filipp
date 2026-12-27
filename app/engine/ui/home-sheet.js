// ШТОРКА ГЛАВНОЙ: выезжает снизу, уходит вниз крестиком, нажатием мимо и жестом за шапку. Одна на «Готовых героев» (home.js) и окно
// аккаунта (account.js). Вид — windows.css, «Главная».
import { closeBtn } from './buttons.js';

/**
 * @param {string} title
 * @param {{page?: boolean, over?: boolean, onClosed?: () => void}} [o] page — на большом экране не выезжает, а сразу лежит второй
 *   страницей; over — встаёт поверх и на большом экране
 * @returns {{el: HTMLElement, body: HTMLElement, open: (slide: boolean) => void, close: () => void}}
 */
export function homeSheet(title, o = {}) {
  const div = (/** @type {string} */ cls) => Object.assign(document.createElement('div'), { className: cls });
  const wrap = div('home-shelf' + (o.over ? ' is-over' : '')), dim = div('home-shelf-dim'), box = div('home-shelf-box');
  wrap.hidden = true;
  box.setAttribute('role', o.page ? 'region' : 'dialog');
  if (!o.page) box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', title);

  const head = div('home-shelf-head'), body = div('home-shelf-body');
  const grab = document.createElement('span');
  grab.className = 'home-shelf-grab';
  grab.setAttribute('aria-hidden', 'true');
  const t = document.createElement('h2');
  t.className = 'home-shelf-t';
  t.textContent = title;
  const x = closeBtn(() => close(), 'home-shelf-x');
  x.dataset.press = '';
  head.append(grab, t, x);
  box.append(head, body);
  wrap.append(dim, box);

  function close() {
    wrap.classList.remove('is-open');
    let gone = false;
    const done = () => {
      if (gone || wrap.classList.contains('is-open')) return;
      gone = true;
      wrap.hidden = true;
      o.onClosed?.();
    };
    box.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 400); // если перехода нет (уменьшенное движение)
  }
  dim.addEventListener('click', close);
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  // уходит вниз жестом за шапку
  let y0 = -1;
  head.addEventListener('touchstart', (e) => {
    y0 = e.touches[0].clientY;
  }, { passive: true });
  head.addEventListener('touchmove', (e) => {
    if (y0 < 0) return;
    const dy = Math.max(0, e.touches[0].clientY - y0);
    box.style.transition = 'none';
    box.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  head.addEventListener('touchend', (e) => {
    if (y0 < 0) return;
    const dy = e.changedTouches[0].clientY - y0;
    y0 = -1;
    box.style.transition = '';
    box.style.transform = '';
    if (dy > 70) close();
  });

  return {
    el: wrap,
    body,
    close,
    open(slide) {
      wrap.hidden = false;
      if (!slide) {
        wrap.classList.add('is-open', 'no-slide');
        requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove('no-slide')));
        return;
      }
      void box.offsetHeight; // начальное положение внизу, потом выезд
      wrap.classList.add('is-open');
    },
  };
}
