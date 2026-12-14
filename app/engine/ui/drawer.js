// Шторка снизу: подробности поверх экрана, текущее занятие не сбрасывается.
// Закрывается нажатием на затемнение (видный раздел), кнопкой «Закрыть» и жестом вниз по самой шторке.
// Шапка и строки фактов (.tk-facts) получают разметку важного (marks.js); состояние в тексте нажимается
// и открывает своё правило.
//
// СТОПКА (Алексей 2026-12-14: «шторка персонажа тоже оставалась сзади, затемнённая… нажмёшь назад — вернёт
// к той, что перед ней была; нажмёшь на ту, которую видно, — переключит на неё; видишь сам раздел — все уйдут»).
// Каждая страница — своя карточка (section.drawer). push кладёт новую сверху, прошлая остаётся живой как есть
// (раскрытые строки, выпавшие кубики, набранное, прокрутка): она отъезжает назад и выглядывает над новой
// затемнённым краем с названием. «Назад» снимает верхнюю карточку — она падает вниз, та, что под ней, выходит
// вперёд (одним движением). Нажатие на выглядывающую карточку снимает всё, что над ней. Нажатие на видимый
// раздел (затемнение) закрывает всю стопку. Жест вниз по верхней карточке = «Назад».
// show заменяет верхнюю страницу и шаг не добавляет; push той же страницы (обновилась после дела) тоже
// заменяет; если show или push открывают шторку, которая уже лежит в стопке (то же название), стопка
// срезается до неё, чтобы «Назад» не вёл на устаревшее. Закрытие очищает стопку.
// В DOM верхняя карточка стоит первой: document.querySelector('.drawer-title') и подобные находят её.
//
// Сценарий движения (физическая правда): карточки — листы одного веса, лежат друг на друге.
// Новая поднимается снизу и ложится сверху; та, что была, в тот же миг (один толчок) отодвигается назад:
// чуть уже, выше на полоску с названием, темнее, потому что на неё падает тень верхней. Снятая карточка
// падает вниз с ускорением и уходит за край. Ничего не мигает и не исчезает на месте.

import { markHead, markLive } from './marks.js';
import { tipSheet } from './tips.js';

/**
 * @typedef {{ title: string, sub?: string, body: (box: HTMLElement) => void }} DrawerSpec
 */

/**
 * Как выглядит стопка (пробы для выбора, 2026-12-14): a — карты стопкой (край с названием), b — корешки
 * (полоска с названием во всю ширину), c — глубина (лист отодвинут назад, виден только край).
 * peek — сколько точек выглядывает каждая карточка, narrow — на сколько уже каждая следующая, shade — тень.
 */
const LOOKS = {
  a: { peek: 46, narrow: 0.045, shade: 0.42, shadeStep: 0.12 },
  b: { peek: 34, narrow: 0, shade: 0.34, shadeStep: 0.08 },
  c: { peek: 12, narrow: 0.06, shade: 0.55, shadeStep: 0.1 },
};
/** Сколько карточек сзади видно; глубже лежат, но прячутся за последней видной. */
const SHOW_BEHIND = 3;
/** Сколько точек раздела остаётся видно над стопкой: туда можно нажать и закрыть всё. */
const KEEP_SECTION = 64;

/** @param {HTMLElement} host слой экрана, поверх которого выезжает шторка @param {{ stack?: string }} [opts] */
export function createDrawer(host, opts = {}) {
  const look = LOOKS[/** @type {'a'|'b'|'c'} */ (opts.stack)] ? /** @type {'a'|'b'|'c'} */ (opts.stack) : 'a';
  const L = LOOKS[look];

  const layer = document.createElement('div');
  layer.className = 'drawer-layer';
  layer.dataset.stack = look;
  layer.hidden = true;

  const dim = document.createElement('div');
  dim.className = 'drawer-dim';
  layer.append(dim);
  host.append(layer);

  /**
   * @typedef {{ sec: HTMLElement, title: HTMLElement, sub: HTMLElement, body: HTMLElement, spec: DrawerSpec|null, markBody: () => void }} Page
   */
  /** Стопка: последняя — верхняя (открытая). @type {Page[]} */
  const pages = [];
  let open = false;
  let hideTimer = 0;
  /** Лист, к которому привязана шторка (bind). @type {any} */
  let owner = null;

  const top = () => pages[pages.length - 1];
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;

  /** Новая карточка: своя шапка, текст, жест вниз, тень для поры, когда она сзади. */
  const mkPage = () => {
    const sec = document.createElement('section');
    sec.className = 'drawer';
    sec.setAttribute('role', 'dialog');
    sec.setAttribute('aria-modal', 'true');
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
    // тень верхней карточки: пока эта сзади, она темнее и вся ловит нажатие «перейти сюда»
    const shade = document.createElement('div');
    shade.className = 'drawer-shade';
    sec.append(grip, head, body, shade);
    /** @type {Page} */
    const page = { sec, title, sub, body, spec: null, markBody: markLive(body) };

    close.addEventListener('click', hide);
    shade.addEventListener('click', () => { const i = pages.indexOf(page); if (i >= 0 && i < pages.length - 1) goTo(i); });

    // Жест вниз по верхней карточке: тянется за пальцем, отпустил ниже трети — снята (шаг назад).
    let y0 = 0, dy = 0, drag = false;
    sec.addEventListener('pointerdown', (e) => {
      if (page !== top()) return;
      // прокрученный список (сама шторка или вкладка внутри неё) — палец листает его, а не тянет шторку
      if (e.target instanceof Node && body.contains(e.target)) {
        for (let n = /** @type {Node|null} */ (e.target); n && n !== sec; n = n.parentNode) if (n instanceof HTMLElement && n.scrollTop > 0) return;
      }
      drag = true; y0 = e.clientY; dy = 0;
    });
    sec.addEventListener('pointermove', (e) => {
      if (!drag) return;
      dy = Math.max(0, e.clientY - y0);
      if (dy > 6) { sec.style.transition = 'none'; sec.style.setProperty('--gy', `${dy}px`); }
    });
    const end = () => {
      if (!drag) return;
      drag = false;
      sec.style.transition = '';
      if (dy > sec.offsetHeight / 3) api.back();
      else sec.style.setProperty('--gy', '0px');
    };
    sec.addEventListener('pointerup', end);
    sec.addEventListener('pointercancel', end);

    // состояние в тексте: нажатие открывает его правило, «Назад» — ровно та страница, где нажали
    body.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip]')) : null;
      if (!t || !t.dataset.tip) return;
      tipSheet({ drawer: api }, t.dataset.tip);
    });

    // верхняя карточка стоит в DOM первой (сразу за затемнением)
    dim.after(sec);
    ro?.observe(sec);
    return page;
  };

  /** Карточка уходит: падает вниз за край и пропадает из DOM. @param {Page} p */
  const drop = (p) => {
    ro?.unobserve(p.sec);
    p.sec.classList.remove('is-in');
    p.sec.classList.add('is-out');
    p.sec.style.setProperty('--gy', '0px');
    p.sec.style.setProperty('--gs', '1');
    setTimeout(() => p.sec.remove(), 300);
  };

  /** Кнопка «Назад» внизу страницы, когда есть куда вернуться. @param {Page} p */
  const backBtn = (p) => {
    if (pages.length < 2) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'go go-2 drawer-back';
    b.textContent = 'Назад';
    b.addEventListener('click', () => api.back());
    p.body.append(b);
  };

  /** @param {Page} p @param {DrawerSpec} spec */
  const render = (p, spec) => {
    p.spec = spec;
    p.title.textContent = spec.title;
    p.sub.textContent = spec.sub || '';
    p.sub.hidden = !spec.sub;
    delete p.sub.dataset.mk;
    p.body.replaceChildren();
    p.body.scrollTop = 0;
    spec.body(p.body);
    backBtn(p);
    markHead(p.sub);
    p.markBody();
    p.body.scrollTop = 0;
  };

  /**
   * Разложить стопку: верхняя карточка на своём месте, каждая под ней выглядывает полоской над ней.
   * Верхней ставится предел высоты, чтобы над стопкой оставался кусок раздела (нажал — всё закрылось).
   */
  const layout = () => {
    if (!pages.length) return;
    const t = top();
    const behind = Math.min(SHOW_BEHIND, pages.length - 1);
    layer.classList.toggle('has-stack', behind > 0);
    t.sec.style.maxHeight = behind
      ? `calc(min(78%, 100% - var(--safe-t, 0px) - ${KEEP_SECTION + behind * L.peek}px))`
      : '';
    t.sec.removeAttribute('aria-hidden');
    t.sec.classList.remove('is-behind');
    t.sec.style.setProperty('--shade', '0');
    t.sec.style.zIndex = String(10 + pages.length);
    if (!t.sec.classList.contains('is-out') && t.sec.classList.contains('is-in')) {
      t.sec.style.setProperty('--gy', '0px');
      t.sec.style.setProperty('--gs', '1');
    }
    const hTop = t.sec.offsetHeight;
    for (let i = pages.length - 2; i >= 0; i--) {
      const p = pages[i];
      const k = Math.min(pages.length - 1 - i, SHOW_BEHIND); // 1 — сразу под верхней
      p.sec.classList.add('is-behind');
      p.sec.setAttribute('aria-hidden', 'true');
      p.sec.style.zIndex = String(10 + i + 1);
      const h = p.sec.offsetHeight;
      // верх этой карточки = верх верхней − k полосок
      p.sec.style.setProperty('--gy', `${h - hTop - L.peek * k}px`);
      p.sec.style.setProperty('--gs', String(1 - L.narrow * k));
      p.sec.style.setProperty('--shade', String(Math.min(0.8, L.shade + L.shadeStep * (k - 1))));
    }
  };

  /** Выехать: кадр, чтобы карточка поднялась снизу, а не появилась сразу. @param {Page} p */
  const rise = (p) => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!open || !pages.includes(p)) return;
      p.sec.classList.add('is-in');
      layout();
    }));
  };

  const openLayer = () => {
    clearTimeout(hideTimer);
    layer.hidden = false;
    open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };

  function hide() {
    if (!open) { pages.length = 0; return; }
    open = false;
    layer.classList.remove('is-open', 'has-stack');
    for (const p of pages) drop(p);
    pages.length = 0;
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => { if (!open) layer.hidden = true; }, 300);
  }
  dim.addEventListener('click', hide);

  /** Снять всё, что лежит над карточкой i: они падают вместе, i выходит вперёд. @param {number} i */
  function goTo(i) {
    while (pages.length > i + 1) drop(/** @type {Page} */ (pages.pop()));
    layout();
  }

  /** Убрать из стопки карточки под верхней, начиная с i (устарели): без падения, они и так за ней. @param {number} i */
  const cutBehind = (i) => {
    const t = top();
    for (const p of pages.splice(i, pages.length - 1 - i)) { ro?.unobserve(p.sec); p.sec.remove(); }
    // «Назад» на верхней больше некуда — убрать кнопку
    if (pages.length === 1) t.body.querySelector(':scope > .drawer-back')?.remove();
  };

  const api = {
    /** Заменить открытую страницу (или открыть шторку). @param {DrawerSpec} spec */
    show(spec) {
      if (!open) {
        for (const p of pages) p.sec.remove();
        pages.length = 0;
        for (const s of layer.querySelectorAll(':scope > .drawer')) s.remove();
      }
      // вернулись к шторке из стопки другой дорогой (после дела, «Назад к списку») — всё до неё уже не нужно
      const at = pages.slice(0, -1).findIndex((p) => p.spec?.title === spec.title);
      if (at >= 0) cutBehind(at);
      let p = top();
      const fresh = !p;
      if (!p) { p = mkPage(); pages.push(p); }
      render(p, spec);
      if (fresh) { openLayer(); rise(p); } else layout();
    },
    /**
     * Открыть страницу поверх: прошлая остаётся сзади как есть, «Назад» вернёт её. Та же страница
     * (обновилась после дела) или уже лежащая в стопке — как show, без лишнего шага.
     * @param {DrawerSpec} spec
     */
    push(spec) {
      const t = top();
      if (!open || !t || t.spec?.title === spec.title || pages.some((p) => p.spec?.title === spec.title)) { api.show(spec); return; }
      const p = mkPage();
      pages.push(p);
      render(p, spec);
      rise(p);
    },
    /** Ровно на шаг назад: прошлая страница такой, какой её оставили. Некуда — шторка закрывается. */
    back() {
      if (pages.length < 2) { hide(); return; }
      goTo(pages.length - 2);
    },
    /** Перейти к карточке стопки (0 — самая нижняя), всё над ней снять. @param {number} i */
    goTo(i) { if (i >= 0 && i < pages.length - 1) goTo(i); },
    /** Привязать к листу. @param {any} ctx */
    bind(ctx) { owner = ctx; },
    /** Лист, к которому привязана шторка. */
    get owner() { return owner; },
    /** Название открытой страницы. */
    get title() { return open && top()?.spec ? /** @type {DrawerSpec} */ (top().spec).title : ''; },
    /** Сколько шагов назад можно сделать. */
    get depth() { return Math.max(0, pages.length - 1); },
    hide,
    get open() { return open; },
  };
  return api;
}
