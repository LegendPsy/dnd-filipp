// Порядок нижних вкладок игрок меняет сам, как значки на рабочем столе iPhone (Алексей 2026-12-13).
//   Удержал вкладку полсекунды — режим правки: все вкладки покачиваются (только в этом режиме; покачивание
//   Алексей попросил сам), удержанная приподнимается. Повёл пальцем — она едет за ним, соседи отъезжают
//   в освободившееся место. Отпустил — ложится в свою ячейку. Ещё одно удержание (или касание мимо вкладок) —
//   покачивание затихает, вкладки закреплены. В режиме правки нажатие не переключает вкладку и не включает бой.
// Порядок помнит устройство (kv 'tab-order'), общий для всех героев. Скрытые вкладки («Призванные» без существ) стоят на своих местах: переставляются только видимые, между собой.
//
// Физический сценарий (скилл physical-truth-effects; это отклик интерфейса, без эффектов урона):
//   причина — палец держит плитку-вкладку и не двигается полсекунды;
//   носитель — сам палец; контакт — точка касания: плитка держится за неё 1:1 и не уплывает;
//   материал — лёгкие одинаковые плитки на полке: не гнутся, двигаются целиком;
//   последствие — поднятая плитка чуть крупнее и над соседями (светлый край, без тёмной тени);
//     соседи по одной отъезжают в пустую ячейку, каждая за то время, что палец пересёк её середину;
//   возврат — отпущенная плитка доезжает до ячейки и чуть перекатывается (пружина); при закреплении
//     покачивание не обрывается, а гаснет от того наклона, где плитку застали, до ровного.

const KEY = 'tab-order';
const HOLD = 480; // мс удержания до режима правки (и до закрепления)
const SLOP = 8; // точек: сдвинулся раньше — это не удержание (как у жеста шторок)

/**
 * @typedef {{getItem: (k: string) => string | null, setItem: (k: string, v: string) => void}} Kv
 */

/** Сохранённый порядок: известные id по сохранённому, новые на свои места из исходного порядка.
 * @param {string[]} ids исходный порядок @param {any} saved @returns {string[]} */
export function orderOf(ids, saved) {
  const out = Array.isArray(saved) ? saved.filter((/** @type {any} */ id, /** @type {number} */ i, /** @type {any[]} */ a) => ids.includes(id) && a.indexOf(id) === i) : [];
  ids.forEach((id, i) => {
    if (out.includes(id)) return;
    // новая вкладка встаёт сразу за той, что шла перед ней в исходном порядке
    const prev = ids.slice(0, i).reverse().find((p) => out.includes(p));
    out.splice(prev ? out.indexOf(prev) + 1 : 0, 0, id);
  });
  return out;
}

/** Видимые переставили: их ячейки в полном порядке заполняются новым порядком, скрытые стоят где стояли.
 * @param {string[]} full @param {string[]} visible новый порядок видимых @returns {string[]} */
export function placeVisible(full, visible) {
  const set = new Set(visible);
  let k = 0;
  return full.map((id) => (set.has(id) ? visible[k++] : id));
}

/**
 * @param {HTMLElement} app корень листа
 * @param {HTMLElement} bar полоса вкладок (кнопки .tab с data-tab)
 * @param {{ids: string[], kv?: Kv | null, moved?: () => void, still?: () => boolean}} o moved — вкладки легли в новом порядке;
 *   still — вкладки стоят столбиком сбоку, где не переставляют (wide.js)
 */
export function mountTabOrder(app, bar, o) {
  /** @type {Kv | null} */
  let kv = o.kv || null;
  if (!kv) { try { kv = globalThis.localStorage; } catch { kv = null; } }
  const read = () => { try { return JSON.parse(kv?.getItem(KEY) || 'null'); } catch { return null; } };
  let full = orderOf(o.ids, read());

  const btn = (/** @type {string} */ id) => /** @type {HTMLElement | null} */ (bar.querySelector(`.tab[data-tab="${id}"]`));
  const tabs = () => /** @type {HTMLElement[]} */ ([...bar.querySelectorAll('.tab')]);
  const visible = () => tabs().filter((b) => !b.hidden);

  /** Расставить кнопки в полосе по порядку (без движения). */
  const apply = () => { for (const id of full) { const b = btn(id); if (b) bar.append(b); } };
  apply();

  let edit = false;
  let eatClick = false; // нажатие, которое было удержанием или перетаскиванием, не переключает вкладку
  /** @type {null | {id: number, x0: number, y0: number, tab: HTMLElement, timer: any, long: boolean}} */
  let press = null;
  /** @type {null | {tab: HTMLElement, vis: HTMLElement[], c: number[], i0: number, k: number, x0: number, y0: number}} */
  let drag = null;

  const setEdit = (/** @type {boolean} */ on) => {
    if (edit === on) return;
    edit = on;
    if (on) {
      // каждая плитка качается в свою фазу и чуть своим темпом, как на рабочем столе
      tabs().forEach((b, i) => {
        b.style.setProperty('--wg-d', `${(-Math.random() * 0.3).toFixed(3)}s`);
        b.style.setProperty('--wg-t', `${(0.24 + (i % 3) * 0.025 + Math.random() * 0.02).toFixed(3)}s`);
      });
      bar.classList.add('is-edit');
      app.dataset.tabEdit = '1';
      bar.setAttribute('aria-label', 'Вкладки листа: правка порядка. Удержите вкладку, чтобы закрепить');
      return;
    }
    // покачивание гаснет от того наклона, где его застали, — не обрывается
    for (const b of tabs()) {
      const r = getComputedStyle(b).rotate;
      b.style.rotate = r && r !== 'none' ? r : '0deg';
    }
    bar.classList.remove('is-edit');
    delete app.dataset.tabEdit;
    bar.setAttribute('aria-label', 'Вкладки листа');
    void bar.offsetWidth;
    for (const b of tabs()) { b.style.transition = 'rotate .2s cubic-bezier(.3, 1.4, .5, 1)'; b.style.rotate = '0deg'; }
    setTimeout(() => { for (const b of tabs()) { b.style.transition = ''; b.style.rotate = ''; } }, 240);
  };

  const lift = (/** @type {HTMLElement} */ t, /** @type {boolean} */ on) => {
    t.classList.remove('is-down');
    t.classList.toggle('is-lift', on);
  };

  /** Начать тащить плитку из точки (x, y). */
  const startDrag = (/** @type {HTMLElement} */ t, /** @type {number} */ x, /** @type {number} */ y) => {
    const vis = visible();
    const i0 = vis.indexOf(t);
    if (i0 < 0) return;
    const c = vis.map((b) => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; });
    drag = { tab: t, vis, c, i0, k: i0, x0: x, y0: y };
    lift(t, true);
    t.classList.add('is-drag');
    for (const b of vis) if (b !== t) b.classList.add('is-shift');
  };

  const moveDrag = (/** @type {number} */ x, /** @type {number} */ y) => {
    if (!drag) return;
    const { tab, vis, c, i0 } = drag;
    // плитка держится за палец; за крайними ячейками упирается (резина), вверх-вниз почти не уходит с полки
    const lo = c[0] - c[i0], hi = c[c.length - 1] - c[i0];
    let dx = x - drag.x0;
    if (dx < lo) dx = lo - 18 * (1 - 1 / (1 + (lo - dx) / 40));
    if (dx > hi) dx = hi + 18 * (1 - 1 / (1 + (dx - hi) / 40));
    const dyRaw = y - drag.y0;
    const dy = Math.sign(dyRaw) * 10 * (1 - 1 / (1 + Math.abs(dyRaw) / 30));
    tab.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    // ячейка — та, чья середина ближе всего к середине плитки
    const cx = c[i0] + dx;
    let k = 0;
    for (let i = 1; i < c.length; i++) if (Math.abs(c[i] - cx) < Math.abs(c[k] - cx)) k = i;
    if (k === drag.k) return;
    drag.k = k;
    vis.forEach((b, j) => {
      if (b === tab) return;
      let to = j;
      if (i0 < k && j > i0 && j <= k) to = j - 1;
      else if (k < i0 && j >= k && j < i0) to = j + 1;
      b.style.translate = to === j ? '' : `${(c[to] - c[j]).toFixed(1)}px 0`;
    });
  };

  const dropDrag = () => {
    if (!drag) return;
    const { tab, vis, c, i0, k } = drag;
    drag = null;
    // доезжает до своей ячейки и чуть перекатывается
    tab.classList.remove('is-drag');
    tab.classList.add('is-settle');
    tab.style.translate = `${(c[k] - c[i0]).toFixed(1)}px 0`;
    lift(tab, false);
    const order = vis.slice();
    order.splice(i0, 1);
    order.splice(k, 0, tab);
    setTimeout(() => {
      // ячейки встали: кнопки переставляются в полосе в том же кадре, где снимаются сдвиги — без скачка
      for (const b of vis) { b.style.transition = 'none'; b.style.translate = ''; b.classList.remove('is-shift', 'is-settle'); }
      full = placeVisible(full, order.map((b) => /** @type {string} */ (b.dataset.tab)));
      apply();
      o.moved?.();
      try { kv?.setItem(KEY, JSON.stringify(full)); } catch { /* хранилище закрыто */ }
      void bar.offsetWidth;
      for (const b of vis) b.style.transition = '';
    }, 230);
  };

  const clearPress = () => { if (press) clearTimeout(press.timer); press = null; };

  bar.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const t = /** @type {HTMLElement | null} */ (e.target instanceof Element ? e.target.closest('.tab') : null);
    if (!t || t.hidden || drag || o.still?.()) return;
    clearPress();
    const p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tab: t, long: false, timer: /** @type {any} */ (0) };
    p.timer = setTimeout(() => {
      if (press !== p) return;
      p.long = true;
      eatClick = true;
      if (!edit) {
        setEdit(true);
        lift(t, true); // поднял — можно сразу вести, не отпуская пальца
      } else setEdit(false);
    }, HOLD);
    press = p;
    try { t.setPointerCapture(e.pointerId); } catch { /* палец уже ушёл */ }
  });

  bar.addEventListener('pointermove', (e) => {
    if (drag) { e.preventDefault(); moveDrag(e.clientX, e.clientY); return; }
    if (!press || e.pointerId !== press.id) return;
    const far = Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > SLOP;
    if (!far) return;
    if (edit) {
      // в режиме правки: повёл вкладку — тащим (и после удержания, и новым касанием)
      const t = press.tab;
      clearTimeout(press.timer);
      eatClick = true;
      const { x0, y0 } = press;
      press = null;
      startDrag(t, x0, y0);
      moveDrag(e.clientX, e.clientY);
    } else clearPress(); // сдвинулся до срока — это не удержание (свайп шторки, промах)
  });

  const up = (/** @type {PointerEvent} */ e) => {
    if (drag) { dropDrag(); return; }
    if (!press || e.pointerId !== press.id) return;
    const t = press.tab;
    clearPress();
    if (t.classList.contains('is-lift')) lift(t, false);
  };
  bar.addEventListener('pointerup', up);
  bar.addEventListener('pointercancel', up);
  bar.addEventListener('lostpointercapture', (e) => { if (drag || press?.id === e.pointerId) up(e); });

  // нажатие-удержание и нажатие в режиме правки не переключают вкладку (ловим раньше кнопки)
  bar.addEventListener('click', (e) => {
    if (!eatClick && !edit) return;
    eatClick = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
  bar.addEventListener('contextmenu', (e) => e.preventDefault());

  // касание мимо вкладок закрепляет порядок
  document.addEventListener('pointerdown', (e) => {
    if (edit && !(e.target instanceof Node && bar.contains(e.target))) setEdit(false);
  }, true);

  return {
    get editing() { return edit; },
    get order() { return full.slice(); },
    stop: () => setEdit(false),
  };
}
