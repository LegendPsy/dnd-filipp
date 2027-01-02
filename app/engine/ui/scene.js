// РИСУНОК СКИНА НА ПУСТОМ МЕСТЕ (Алексей 2027-01-02: «Когда внизу ничего нет, красиво выглядит рисунок фоновый, а вот когда есть
// элементы интерфейса, то это очень сильно мешает и создаёт грязь»).
//
// Страница скина (`--sheet-bg`) всегда ровная, под плитками на ней ничего нет. Рисунок (`--scene`) лежит отдельным слоем и
// показан только там, где на листе пусто: от низа последней плитки до низа экрана, верхний край тает. Пустого места мало или
// лист прокручивается: рисунка нет совсем. Место меряется по самому листу, поэтому вкладка, герой, телефон и раскладка
// любые, и новому экрану ничего сообщать не надо. Вид слоя: .scene (cover.css). Имена: skins/README.md.
// Проверка: tests/ui/scene.test.js.

/** Что считается занятым местом: слова, знаки, кнопки и рамки. Пустые обёртки тянутся до низа листа и не в счёт. */
const INK = 'button, a, input, textarea, img, svg, canvas, hr, .ft-field, .ft-cls, .tile, .card, .fld, .ps-bar';
/** Нижний ряд листа: рисунок проходит под ним, свободное место кончается над ним. */
const FOOT = '.foot-row, .p2-now, .rl-nav';
/** Пустого места меньше: рисунка нет. Фигуре целиком (--scene-fit: whole) нужно больше. Полная сила через FADE точек: бледная тень рисунка тоже грязь. */
const FROM = 100, FROM_WHOLE = 150, FADE = 24;
/** На сколько ниже начала рисунка стоит его главное: верхний край тает. */
const LOOK = 56;
/** Пустая полоска между последней плиткой и началом рисунка. */
const GAP = 6;

/** @param {DOMRect[]} l @returns {DOMRect} */
const span = (l) => { const x = Math.min(...l.map((r) => r.left)), y = l[0].top; return new DOMRect(x, y, Math.max(...l.map((r) => r.right)) - x, Math.min(...l.map((r) => r.bottom)) - y); };

/** Низ занятого места и низ свободного. @param {HTMLElement} pane @returns {{top: number, floor: number}} */
export function freeSpace(pane) {
  const box = pane.getBoundingClientRect(), feet = [...pane.querySelectorAll(FOOT)].filter((n) => n.getClientRects().length);
  const floor = Math.min(box.bottom, ...feet.map((n) => n.getBoundingClientRect().top));
  let top = box.top;
  for (const n of pane.querySelectorAll('*')) {
    if (n.closest('.sd-box') || feet.some((f) => f.contains(n)) || n.parentElement?.closest('svg')) continue;
    if (!n.matches(INK) && ![...n.childNodes].some((c) => c.nodeType === 3 && c.textContent?.trim())) continue;
    const r = n.getBoundingClientRect();
    if (r.width && r.height) top = Math.max(top, r.bottom);
  }
  // лист прокручивается: плитки есть и ниже видимого
  return { top: Math.min(top, floor), floor };
}

/**
 * Слой рисунка за каждым листом.
 * @param {HTMLElement} app корень листа (.sheet)
 * @returns {{paint: () => void}}
 */
export function mountScene(app) {
  /** @type {HTMLElement[]} */ const layers = [];
  /** @type {WeakSet<HTMLElement>} */ const seen = new WeakSet();
  let timer = 0;

  function paint() {
    timer = 0;
    if (!app.isConnected) return;
    const look = getComputedStyle(app), has = look.getPropertyValue('--scene').trim(), on = !!has && has !== 'none', whole = look.getPropertyValue('--scene-fit').trim() === 'whole';
    app.classList.toggle('has-scene', on);
    const panes = on ? /** @type {HTMLElement[]} */ ([...app.querySelectorAll(':scope > .sheet-pane')]).filter((p) => p.getClientRects().length) : [];
    for (const p of panes) if (!seen.has(p)) { seen.add(p); size?.observe(p); }
    // два листа рядом (планшет): рисунок один на оба, место считается по более полному
    const spots = panes.map((p) => ({ box: p.getBoundingClientRect(), ...freeSpace(p) })), one = spots.length > 1 && spots.every((q) => Math.abs(q.box.top - spots[0].box.top) < 4);
    const list = one ? [{ box: span(spots.map((q) => q.box)), top: Math.max(...spots.map((q) => q.top)), floor: Math.min(...spots.map((q) => q.floor)) }] : spots;
    while (layers.length > list.length) layers.pop()?.remove();
    const num = (/** @type {string} */ n, /** @type {number} */ or) => parseFloat(look.getPropertyValue(n)) || or;
    const home = app.getBoundingClientRect(), from = whole ? FROM_WHOLE : FROM;
    list.forEach(({ box, top, floor }, i) => {
      let l = layers[i];
      if (!l) { l = layers[i] = document.createElement('div'); l.className = 'scene'; l.setAttribute('aria-hidden', 'true'); app.prepend(l); }
      const room = Math.max(0, floor - top - GAP), power = Math.max(0, Math.min(1, (room - from) / FADE));
      l.style.opacity = power.toFixed(2);
      if (!power) return; // гаснет на прежнем месте
      // лист во всю ширину телефона: рисунок до краёв и под вкладками; узкая колонка на широком экране: только в ней
      const full = box.width > home.width - 40, px = (/** @type {number} */ v) => `${Math.round(v)}px`;
      l.classList.toggle('is-col', !full);
      l.classList.toggle('is-whole', whole);
      l.style.left = px(full ? 0 : box.left - home.left);
      l.style.width = px(full ? home.width : box.width);
      l.style.top = px(top + GAP - home.top);
      l.style.bottom = px(full ? 0 : home.bottom - box.bottom);
      if (!whole) {
        // пейзаж на полную ширину: главное (--scene-top, доля высоты картинки) поднято в пустое место, а не спрятано под нижним рядом;
        // низ картинки уходит за экран, но никогда не кончается раньше него
        const w = full ? home.width : box.width, h = (full ? home.bottom : box.bottom) - top - GAP, tall = w * num('--scene-tall', 1.18);
        l.style.setProperty('--at', px(Math.max(h - tall, LOOK - num('--scene-top', .3) * tall)));
      }
      l.style.setProperty('--room', px(room));
      l.style.setProperty('--under', px((full ? home.bottom : box.bottom) - floor));
    });
  }
  const soon = () => { if (!timer) timer = window.setTimeout(paint, 90); };
  const size = typeof ResizeObserver === 'function' ? new ResizeObserver(soon) : null;
  size?.observe(app);
  // раскрыли список или добавили вещь без перерисовки всего листа
  new MutationObserver((l) => { if (l.some((m) => /** @type {Element} */ (m.target).closest?.('.sheet-pane'))) soon(); }).observe(app, { childList: true, subtree: true });
  new MutationObserver(soon).observe(app, { attributes: true, attributeFilter: ['class', 'data-wide', 'data-two'] });
  return { paint: soon };
}
