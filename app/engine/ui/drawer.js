// Шторка снизу: подробности поверх экрана, текущее занятие не сбрасывается.
// Закрывается нажатием на затемнение, кнопкой «Закрыть» и жестом вниз по самой шторке.
// Шапка и строки фактов (.tk-facts) получают разметку важного (marks.js); состояние в тексте нажимается
// и открывает своё правило.
// История (Алексей 2026-12-14: «Назад» должен вести ровно на шаг назад): push открывает новую страницу
// поверх, а прошлую откладывает целиком, как она есть (раскрытые строки, выпавшие кубики, набранное,
// прокрутка). Кнопка «Назад» внизу (back) возвращает именно её, без пересборки. show заменяет страницу
// и шаг назад не добавляет; push той же страницы (обновилась после дела) тоже заменяет; если show или push
// открывают шторку, которая уже лежит в истории (то же название),
// история срезается до неё, чтобы «Назад» не вёл на устаревшее. Закрытие шторки историю очищает.

import { markHead, markLive } from './marks.js';
import { tipSheet } from './tips.js';
import { descSheet } from './desc.js';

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
  /** @typedef {{ spec: DrawerSpec, title: string, sub: Node[], subHidden: boolean, subMk: string|undefined, nodes: Node[], top: number }} Page */
  /** Отложенные страницы: последняя — та, куда ведёт «Назад». @type {Page[]} */
  const stack = [];
  /** @type {DrawerSpec|null} */
  let cur = null;
  const hide = () => {
    stack.length = 0;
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

  /** Лист, к которому привязана шторка (bind): справке нужны его правила. @type {any} */
  let owner = null;
  // состояние или другое название в тексте: нажатие открывает его описание, «Назад» — ровно та страница, где нажали
  body.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc]')) : null;
    if (!t) return;
    if (t.dataset.tip) tipSheet({ drawer: api }, t.dataset.tip);
    else if (t.dataset.desc) descSheet(owner || { drawer: api }, t.dataset.desc);
  });

  const markBody = markLive(body);

  /** Отложить открытую страницу целиком (узлы уходят из шторки, но живут: обработчики и набранное целы). */
  const save = () => {
    if (!open || !cur) return;
    stack.push({
      spec: cur, title: title.textContent || '', sub: [...sub.childNodes], subHidden: sub.hidden, subMk: sub.dataset.mk,
      top: body.scrollTop, nodes: [...body.childNodes],
    });
    body.replaceChildren();
  };

  /** Кнопка «Назад» внизу страницы, когда есть куда вернуться. */
  const backBtn = () => {
    if (!stack.length) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'go go-2 drawer-back';
    b.textContent = 'Назад';
    b.addEventListener('click', () => api.back());
    body.append(b);
  };

  /** @param {DrawerSpec} spec */
  const render = (spec) => {
    cur = spec;
    title.textContent = spec.title;
    sub.textContent = spec.sub || '';
    sub.hidden = !spec.sub;
    delete sub.dataset.mk;
    body.replaceChildren();
    body.scrollTop = 0;
    spec.body(body);
    backBtn();
    markHead(sub);
    markBody();
    body.scrollTop = 0;
    layer.hidden = false;
    open = true;
    // кадр, чтобы шторка выехала, а не появилась сразу
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };

  const api = {
    /** Заменить открытую страницу (или открыть шторку). @param {DrawerSpec} spec */
    show(spec) {
      if (!open) stack.length = 0;
      // вернулись к шторке из истории другой дорогой (после дела, «Назад к списку») — история до неё уже не нужна
      const at = stack.findIndex((p) => p.title === spec.title);
      if (at >= 0) stack.length = at;
      render(spec);
    },
    /**
     * Открыть страницу поверх: прошлая откладывается как есть, «Назад» вернёт её. Та же страница
     * (обновилась после дела) или уже лежащая в истории — как show, без лишнего шага.
     * @param {DrawerSpec} spec
     */
    push(spec) {
      if (!open || cur?.title === spec.title || stack.some((p) => p.title === spec.title)) { api.show(spec); return; }
      save();
      render(spec);
    },
    /** Ровно на шаг назад: прошлая страница такой, какой её оставили. Некуда — шторка закрывается. */
    back() {
      const p = stack.pop();
      if (!p) { hide(); return; }
      cur = p.spec;
      title.textContent = p.title;
      sub.replaceChildren(...p.sub);
      sub.hidden = p.subHidden;
      if (p.subMk === undefined) delete sub.dataset.mk; else sub.dataset.mk = p.subMk;
      body.replaceChildren(...p.nodes);
      body.scrollTop = p.top;
    },
    /** Привязать к листу: справка по названиям берёт из него правила. @param {any} ctx */
    bind(ctx) { owner = ctx; },
    /** Название открытой страницы. */
    get title() { return open && cur ? cur.title : ''; },
    /** Сколько шагов назад можно сделать. */
    get depth() { return stack.length; },
    hide,
    get open() { return open; },
  };
  return api;
}
