// ГЛАВНОЕ МЕНЮ. Сверху название, над долиной созвездие героя, внизу герои, «Создать героя» и вход.
// СНАЧАЛА ЗАГРУЗКА, ПОТОМ ПОКАЗ: пока долина не готова, меню закрыто экраном загрузки (onStep, onReady). Во второй раз ждать нечего:
// меню сразу встаёт на снимок прошлой долины (still.js), а живая сменяет его, когда построится.
// Карточка героя это общая строка (rows.js), нажал и открыл. Листаешь карточки или само небо: одно и то же движение (wheel.js), по кругу без конца.
// Пока человек не вошёл (locked), на экране только вход: ни героев, ни «Создать героя». Кого пускать, решает деталь входа, не меню.
import { pickRow, facePic } from '../rows.js';
import { classGlyph } from '../class-signs.js';
import { goldBtn, softBtn } from '../buttons.js';
import { skyOver } from './sky.js';
import { stillOf, keepStill } from './still.js';
import { LOOK } from './land.js';
import { wheel } from './wheel.js';

/** @typedef {{id: string, name: string, line: string, cls: string, face?: string, href: string}} Hero */

/**
 * @param {HTMLElement} root
 * @param {{heroes: Hero[], at?: number, account?: Element, locked?: boolean, art?: import('./paint.js').Art, etch?: Record<string, import('./etch-sign.js').Etch>, logos?: Record<string, string>, onStep?: (v: number) => void, onReady?: () => void, onMake: () => void, onAll: () => void, onOpen?: (h: Hero, e: MouseEvent) => void, onTurn?: (i: number) => void}} o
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
  let heroes = o.heroes, at = Math.min(o.at || 0, Math.max(0, heroes.length - 1)), locked = !!o.locked;
  /** @type {ReturnType<typeof skyOver>} */ let sky = null;

  const card = (/** @type {number} */ i) => {
    const h = heroes[i], a = pickRow(h.name, h.line, null, { href: h.href, pic: facePic(h.face, h.name, classGlyph(h.cls)), cls: 'hm-card' });
    a.setAttribute('aria-label', `Открыть героя: ${h.name}, ${h.line}`);
    a.draggable = false;
    a.addEventListener('click', (e) => { if (a.closest('.is-far')) { e.preventDefault(); return; } sky?.enter(); o.onOpen?.(h, e); });
    return a;
  };
  const run = wheel(strip, { card, reduce, onMove: (v) => sky?.look(v), onTurn: (i) => { at = i; mark(); save(); o.onTurn?.(i); } });
  const mark = () => [...dots.children].forEach((d, n) => d.classList.toggle('is-on', n === at));

  const fill = () => {
    const n = locked ? 0 : heroes.length;
    strip.hidden = !n; run.fill(n, at);
    dots.replaceChildren(...(n > 1 && n < 15 ? heroes.map(() => el('i', '')) : []));
    acts.hidden = locked;
    const make = (n ? softBtn : goldBtn)('Создать героя', o.onMake, 'go-add');
    make.dataset.press = '';
    acts.replaceChildren(make);
    if (n > 1) { const all = softBtn('', o.onAll, 'hm-all'); all.dataset.press = ''; all.append(el('span', '', 'Все герои'), el('span', 'home-ready-n', String(n))); acts.append(all); }
    mark();
  };
  const signs = () => (locked ? [] : heroes.map((h) => h.cls));
  fill();
  if (o.account) acc.replaceChildren(o.account);

  // чей снимок: размер экрана, созвездие, сама долина
  const key = () => [LOOK, o.art ? 'art' : '', o.logos ? 'logo' : o.etch ? 'etch' : '', innerWidth, innerHeight, signs()[at] || ''].join('-');
  let keep = 0, gone = false, open = false;
  const ready = () => { if (open || gone) return; open = true; clearTimeout(late); o.onReady?.(); };
  const late = setTimeout(ready, 15000); // видеокарта задумалась: меню работает и без долины
  /** Запомнить долину, когда на экране спокойно. */
  const save = () => { clearTimeout(keep); keep = window.setTimeout(() => { const k = key(); sky?.shot().then((b) => { if (k === key()) keepStill(k, b); }); }, 2500); };
  const start = async () => {
    const still = await stillOf(key()); if (gone) return;
    if (still) { still.className = 'hm-land is-on'; box.prepend(still); ready(); }
    sky = skyOver(box, { heroes: signs(), at, art: o.art, etch: o.etch, logos: o.logos, reduce, hurry: !still, onStep: o.onStep, onReady() { ready(); save(); if (still) setTimeout(() => still.remove(), 500); } });
    if (!sky) { box.classList.toggle('is-plain', !still); ready(); return; }
    if (still) box.prepend(still); // снимок под живой долиной
    // небо листают пальцем так же, как карточки
    run.grab(sky.el, () => Math.min(innerWidth * .8, 420), (e) => e.clientY < innerHeight * .5);
  };
  start();
  const wake = () => sky?.poke();
  low.addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);

  return {
    box, acc,
    get sky() { return sky; },
    /** Другие герои: вошли, вышли, создали, удалили. @param {Hero[]} list @param {number} [i] @param {boolean} [birth] */
    set(list, i = 0, birth) { heroes = list; at = Math.min(i, Math.max(0, list.length - 1)); fill(); sky?.heroes(signs(), at, birth && !locked); save(); },
    /** Закрыть героев до входа или впустить к ним. @param {boolean} v @param {boolean} [birth] звёзды сходятся в знак на глазах */
    lock(v, birth) { if (v === locked) return; locked = v; fill(); sky?.heroes(signs(), at, birth && !locked && !!heroes.length); save(); },
    fill,
    end() { gone = true; clearTimeout(keep); clearTimeout(late); removeEventListener('keydown', wake); run.end(); sky?.end(); box.remove(); },
  };
}
