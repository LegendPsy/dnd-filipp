// Режим изучения (Алексей 2026-12-14): «?» превращает открытый экран в поле для изучения. Куски экрана выделены
// рамками, остальное притушено; нажатие на кусок показывает внизу, что это и что с ним сделать. «Готово» — выйти.
// Без прокрутки: объяснение одного куска всегда короткое. Без звука, вибрации, мигания; отклик только на нажатие.

import { el, btn } from './tabs/parts.js';

/** @typedef {{ sel: string, n: string, t: string, tag?: boolean }} Spot  sel — один или несколько кусков (их общая рамка); tag: false — без ярлыка (мелкие детали шапки понятны сами) */

/** Текст с **главным** словом золотом. @param {string} cls @param {string} text */
function marked(cls, text) {
  const p = el('p', cls);
  text.split(/\*\*(.+?)\*\*/).forEach((t, i) => p.append(i % 2 ? el('b', 'hl', t) : t));
  return p;
}

/**
 * Открыть режим изучения поверх листа.
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {Spot[]} spots куски экрана по порядку
 * @param {string} hint что написано, пока ничего не выбрано
 */
export function learnMode(app, spots, hint) {
  app.querySelector('.learn')?.remove();
  const box = el('div', 'learn');
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'learn-dim');
  const mask = document.createElementNS(ns, 'mask');
  mask.id = 'learn-mask';
  const full = document.createElementNS(ns, 'rect');
  full.setAttribute('width', '100%'); full.setAttribute('height', '100%'); full.setAttribute('fill', 'white');
  mask.append(full);
  const shade = document.createElementNS(ns, 'rect');
  shade.setAttribute('width', '100%'); shade.setAttribute('height', '100%'); shade.setAttribute('mask', 'url(#learn-mask)');
  const defs = document.createElementNS(ns, 'defs');
  defs.append(mask);
  svg.append(defs, shade);
  box.append(svg);

  const host = { left: 0, top: 0 }; // слой во весь экран: координаты кусков — как на экране
  /** @type {HTMLElement[]} */ const frames = [];
  spots.forEach((s, i) => {
    const els = [...app.querySelectorAll(s.sel)].filter((x) => !x.closest('.learn') && /** @type {HTMLElement} */ (x).offsetParent);
    if (!els.length) return;
    const rs = els.map((x) => x.getBoundingClientRect());
    const l = Math.min(...rs.map((r) => r.left)) - host.left - 3, t = Math.min(...rs.map((r) => r.top)) - host.top - 3;
    const w = Math.max(...rs.map((r) => r.right)) - host.left + 3 - l, h = Math.max(...rs.map((r) => r.bottom)) - host.top + 3 - t;
    const hole = document.createElementNS(ns, 'rect');
    for (const [k, v] of /** @type {[string, number][]} */ ([['x', l], ['y', t], ['width', w], ['height', h], ['rx', 10]])) hole.setAttribute(k, String(v));
    hole.setAttribute('fill', 'black');
    mask.append(hole);
    const f = btn('learn-spot', () => pick(i));
    Object.assign(f.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` });
    f.setAttribute('aria-label', s.n);
    if (s.tag !== false) f.append(el('span', 'learn-tag', s.n));
    frames[i] = f;
    box.append(f);
  });

  const card = el('div', 'learn-card');
  const done = btn('go learn-done', () => box.remove());
  done.textContent = 'Готово';
  const say = el('div', 'learn-say');
  card.append(say, done);
  box.append(card);
  // нажатие мимо выделенного — снова подсказка
  svg.addEventListener('click', () => pick(-1));

  /** @param {number} i */
  function pick(i) {
    frames.forEach((f, k) => f?.classList.toggle('is-on', k === i));
    box.classList.toggle('has-pick', i >= 0);
    say.replaceChildren();
    if (i < 0) { say.append(marked('learn-t', hint)); return; }
    say.append(el('b', 'learn-n', spots[i].n), marked('learn-t', spots[i].t));
  }
  pick(-1);
  app.append(box);
  return box;
}
