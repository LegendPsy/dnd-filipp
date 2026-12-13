// Шторка снизу: подробности поверх экрана, текущее занятие не сбрасывается.
// Закрывается нажатием на затемнение, кнопкой «Закрыть» и жестом вниз по самой шторке.
// Шапка и строки фактов (.tk-facts) получают разметку важного (marks.js); состояние в тексте нажимается
// и открывает своё правило, «Назад» возвращает прошлую шторку.

import { markHead, markLive } from './marks.js';
import { tipSheet } from './tips.js';

/**
 * @typedef {{ title: string, sub?: string, body: (box: HTMLElement) => void }} DrawerSpec
 */

/** @param {HTMLElement} host слой экрана, поверх которого выезжает шторка */
export function createDrawer(host) {
  const layer = document.createElement('div');
  layer.className = 'drawer-layer';
  layer.hidden = true;

  const dim = document.createElement('div');
  dim.className = 'drawer-dim';

  const sheet = document.createElement('section');
  sheet.className = 'drawer';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');

  const grip = document.createElement('div');
  grip.className = 'drawer-grip';

  const head = document.createElement('header');
  head.className = 'drawer-head';
  const title = document.createElement('h2');
  title.className = 'drawer-title';
  const sub = document.createElement('div');
  sub.className = 'drawer-sub';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'drawer-close';
  close.textContent = 'Закрыть';
  const titles = document.createElement('div');
  titles.append(title, sub);
  head.append(titles, close);

  const body = document.createElement('div');
  body.className = 'drawer-body';

  sheet.append(grip, head, body);
  layer.append(dim, sheet);
  host.append(layer);

  let open = false;
  /** @type {DrawerSpec|null} */
  let last = null;
  const hide = () => {
    if (!open) return;
    open = false;
    layer.classList.remove('is-open');
    sheet.style.transform = '';
    setTimeout(() => { if (!open) { layer.hidden = true; body.replaceChildren(); } }, 260);
  };
  dim.addEventListener('click', hide);
  close.addEventListener('click', hide);

  // Жест вниз по шторке: тянется за пальцем, отпустил ниже трети — закрылась.
  let y0 = 0, dy = 0, drag = false;
  sheet.addEventListener('pointerdown', (e) => {
    // прокрученный список (сама шторка или вкладка внутри неё) — палец листает его, а не тянет шторку
    if (e.target instanceof Node && body.contains(e.target)) {
      for (let n = /** @type {Node|null} */ (e.target); n && n !== sheet; n = n.parentNode) if (n instanceof HTMLElement && n.scrollTop > 0) return;
    }
    drag = true; y0 = e.clientY; dy = 0;
  });
  sheet.addEventListener('pointermove', (e) => {
    if (!drag) return;
    dy = Math.max(0, e.clientY - y0);
    if (dy > 6) { sheet.style.transition = 'none'; sheet.style.transform = `translateY(${dy}px)`; }
  });
  const end = () => {
    if (!drag) return;
    drag = false;
    sheet.style.transition = '';
    if (dy > sheet.offsetHeight / 3) hide();
    else sheet.style.transform = '';
  };
  sheet.addEventListener('pointerup', end);
  sheet.addEventListener('pointercancel', end);

  // состояние в тексте: нажатие открывает его правило, «Назад» — прошлую шторку
  body.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip]')) : null;
    if (!t || !t.dataset.tip) return;
    const prev = last;
    tipSheet({ drawer: api }, t.dataset.tip, prev ? () => api.show(prev) : undefined);
  });

  const markBody = markLive(body);

  const api = {
    /** @param {DrawerSpec} spec */
    show(spec) {
      last = spec;
      title.textContent = spec.title;
      sub.textContent = spec.sub || '';
      sub.hidden = !spec.sub;
      delete sub.dataset.mk;
      body.replaceChildren();
      body.scrollTop = 0;
      spec.body(body);
      markHead(sub);
      markBody();
      body.scrollTop = 0;
      layer.hidden = false;
      open = true;
      // кадр, чтобы шторка выехала, а не появилась сразу
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    },
    hide,
    get open() { return open; },
  };
  return api;
}
