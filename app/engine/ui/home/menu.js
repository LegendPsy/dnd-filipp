// ГЛАВНОЕ МЕНЮ. Сверху название, над долиной созвездие героя, внизу герои, «Создать героя» и вход.
// Слова и кнопки стоят сразу, долина строится под ними: в героя можно войти, не дожидаясь её.
// Карточка героя это общая строка (rows.js), нажал и открыл. Листаешь карточки или само небо: одно и то же движение.
import { pickRow, facePic } from '../rows.js';
import { classGlyph } from '../class-signs.js';
import { goldBtn, softBtn } from '../buttons.js';
import { skyOver } from './sky.js';

/** @typedef {{id: string, name: string, line: string, cls: string, face?: string, href: string}} Hero */

/**
 * @param {HTMLElement} root
 * @param {{heroes: Hero[], at?: number, account?: Element, quick?: boolean, onMake: () => void, onAll: () => void, onOpen?: (h: Hero, e: MouseEvent) => void, onTurn?: (i: number) => void}} o
 */
export function homeMenu(root, o) {
  const el = (/** @type {string} */ t, /** @type {string} */ c, /** @type {string} */ x = '') => { const e = document.createElement(t); e.className = c; if (x) e.textContent = x; return e; };
  const box = el('section', 'hm'), top = el('header', 'hm-top'), low = el('div', 'hm-low');
  top.append(el('h1', 'hm-title', 'Дневник героев'));
  const strip = el('div', 'hm-strip'), dots = el('div', 'hm-dots'), acts = el('div', 'hm-acts'), acc = el('div', 'hm-acc');
  strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Мои герои'); dots.setAttribute('aria-hidden', 'true');
  low.append(strip, dots, acts, acc);
  box.append(top, low);
  root.append(box);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let heroes = o.heroes, at = Math.min(o.at || 0, Math.max(0, heroes.length - 1)), holds = false;
  /** @type {ReturnType<typeof skyOver>} */ let sky = null;

  const step = () => { const a = /** @type {HTMLElement | null} */ (strip.children[0]), b = /** @type {HTMLElement | null} */ (strip.children[1]); return a && b ? b.offsetLeft - a.offsetLeft : 1; };
  const mark = (/** @type {number} */ i) => { [...dots.children].forEach((d, n) => d.classList.toggle('is-on', n === i)); [...strip.children].forEach((d, n) => d.classList.toggle('is-far', n !== i)); };
  const turned = () => { const v = heroes.length > 1 ? strip.scrollLeft / step() : 0; sky?.look(v); const i = Math.max(0, Math.min(heroes.length - 1, Math.round(v))); if (i !== at) { at = i; mark(i); o.onTurn?.(i); } };
  strip.addEventListener('scroll', turned, { passive: true });
  /** @param {number} i @param {boolean} [soft] */
  const to = (i, soft = true) => strip.scrollTo({ left: i * step(), behavior: soft && !reduce ? 'smooth' : 'instant' });
  strip.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const i = Math.max(0, Math.min(heroes.length - 1, at + d)); to(i); /** @type {HTMLElement} */ (strip.children[i])?.focus({ preventScroll: true }); } });

  const fill = () => {
    strip.replaceChildren(...heroes.map((h, i) => {
      const a = pickRow(h.name, h.line, null, { href: h.href, pic: facePic(h.face, h.name, classGlyph(h.cls)), cls: 'hm-card' });
      a.setAttribute('aria-label', `Открыть героя: ${h.name}, ${h.line}`);
      a.draggable = false;
      a.addEventListener('click', (e) => { if (i !== at) { e.preventDefault(); to(i); return; } sky?.enter(); o.onOpen?.(h, e); });
      return a;
    }));
    strip.hidden = !heroes.length; strip.classList.toggle('is-one', heroes.length < 2);
    dots.replaceChildren(...(heroes.length > 1 && heroes.length < 15 ? heroes.map(() => el('i', '')) : []));
    const make = heroes.length || (acc.firstElementChild || o.account)?.matches('[data-st=none], [data-st=error]') ? softBtn('Создать героя', o.onMake, 'go-add') : goldBtn('Создать героя', o.onMake, 'go-add');
    make.dataset.press = '';
    acts.replaceChildren(make);
    if (heroes.length > 1) { const all = softBtn('', o.onAll, 'hm-all'); all.dataset.press = ''; all.append(el('span', '', 'Все герои'), el('span', 'home-ready-n', String(heroes.length))); acts.append(all); }
    mark(at);
    if (at) requestAnimationFrame(() => to(at, false));
  };
  fill();
  if (o.account) acc.replaceChildren(o.account);

  // слова уже на экране, теперь долина
  const start = () => {
    sky = skyOver(box, { heroes: heroes.map((h) => h.cls), at, reduce, quick: o.quick });
    box.classList.toggle('is-plain', !sky);
    if (!sky) return;
    // небо листают пальцем так же, как карточки
    let x0 = 0, s0 = 0, v = 0, px = 0;
    const cv = sky.el;
    cv.addEventListener('pointerdown', (e) => { if (e.clientY > innerHeight * .5 || heroes.length < 2) return; holds = true; x0 = px = e.clientX; s0 = strip.scrollLeft; v = 0; strip.style.scrollSnapType = 'none'; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!holds) return; v = v * .6 + (e.clientX - px) * .4; px = e.clientX; strip.scrollLeft = s0 - (e.clientX - x0) * step() / Math.min(innerWidth * .8, 420); });
    const drop = () => { if (!holds) return; holds = false; const u = strip.scrollLeft / step(), i = Math.max(0, Math.min(heroes.length - 1, Math.round(u - v * .06))); to(i); setTimeout(() => { if (!holds) strip.style.scrollSnapType = ''; }, 420); };
    cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  };
  requestAnimationFrame(() => requestAnimationFrame(start));
  const wake = () => sky?.poke();
  low.addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);

  return {
    box, acc,
    get sky() { return sky; },
    /** Другие герои: вошли, вышли, создали, удалили. @param {Hero[]} list @param {number} [i] @param {boolean} [birth] */
    set(list, i = 0, birth) { heroes = list; at = i; fill(); to(i, false); sky?.heroes(list.map((h) => h.cls), i, birth); },
    fill,
    end() { removeEventListener('keydown', wake); sky?.end(); box.remove(); },
  };
}
