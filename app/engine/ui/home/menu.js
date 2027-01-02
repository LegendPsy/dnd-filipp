// ГЛАВНОЕ МЕНЮ: тот же лист, что у героя (Алексей 2027-01-01: «больше будет продолжать приложение. В том же стиле»). Шестерёнка слева сверху,
// где она и на портрете; посередине камень-к20 в золотой оправе (stone.js), под ним герои и «Создать героя»; под листом, на месте вкладок, вход.
// Что в меню положить, решает ui/home.js: сюда приходят готовые герои и дела кнопок.
// Карточка героя это общая строка (rows.js), нажал и открыл. Листаешь карточки или катишь сам камень: одно и то же движение (wheel.js), по кругу без конца.
// Пока человек не вошёл (locked), на экране только вход: ни героев, ни «Создать героя», камень спит. Кого пускать, решает деталь входа, не меню.
import { pickRow, facePic } from '../rows.js';
import { classGlyph } from '../class-signs.js';
import { goldBtn, softBtn } from '../buttons.js';
import { gearBtn } from '../gear.js';
import { soft } from '../tabs/parts.js';
import { CLASS_N } from '../hero-words.js';
import { stoneOn } from './stone.js';
import { tint } from './gem.js';
import { wheel } from './wheel.js';

/** Видеокарта задумалась: дольше меню её не ждёт, камень проступит сам, мс. */
const LATE = 2500;

/** @typedef {{id: string, name: string, line: string, cls: string, face?: string, href: string}} Hero */

/**
 * @param {HTMLElement} root
 * @param {{heroes: Hero[], at?: number, account?: Element, locked?: boolean, draft?: boolean, onReady?: () => void, onMake: () => void, onSettings: () => void, onTurn?: (i: number) => void}} o
 *   draft — создание героя уже начато, кнопка зовёт его продолжить; onReady — меню можно показывать
 */
export function homeMenu(root, o) {
  const el = (/** @type {string} */ t, /** @type {string} */ c, /** @type {string} */ x = '') => { const e = document.createElement(t); e.className = c; if (x) e.textContent = x; return e; };
  const box = el('section', 'hm'), leaf = el('div', 'hm-leaf'), top = el('header', 'hm-top'), stage = el('div', 'hm-stage'), low = el('div', 'hm-low');
  top.append(el('h1', 'hm-title', 'Дневник героев'));
  const gear = gearBtn(o.onSettings);
  gear.setAttribute('aria-haspopup', 'dialog'); gear.dataset.press = '';
  const strip = el('div', 'hm-strip'), dots = el('div', 'hm-dots'), acts = el('div', 'hm-acts'), acc = el('div', 'hm-acc');
  strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Мои герои'); dots.setAttribute('aria-hidden', 'true');
  low.append(strip, dots, acts);
  leaf.append(gear, top, stage, low); box.append(leaf, acc);
  root.append(box);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let heroes = o.heroes, at = Math.min(o.at || 0, Math.max(0, heroes.length - 1)), locked = !!o.locked;
  /** @type {ReturnType<typeof stoneOn>} */ let stone = null; /** @type {HTMLElement | null} */ let flat = null; // знак вместо камня

  const card = (/** @type {number} */ i) => {
    const h = heroes[i], a = pickRow(soft(h.name), h.line, null, { href: h.href, pic: facePic(h.face, h.name, classGlyph(h.cls)), cls: 'hm-card', go: true });
    a.setAttribute('aria-label', 'Открыть героя: ' + [h.name, h.line].filter(Boolean).join(', '));
    a.draggable = false;
    a.addEventListener('click', (e) => { if (a.closest('.is-far')) { e.preventDefault(); return; } stone?.enter(); });
    return a;
  };
  const run = wheel(strip, { card, reduce, onMove: (v) => stone?.look(v), onTurn: (i) => { at = i; mark(); plain(); o.onTurn?.(i); } });
  // нажал на точку: приезжает её герой; точки мелкие, поэтому берётся ближайшая
  dots.addEventListener('click', (e) => {
    const far = [...dots.children].map((d) => { const r = d.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - e.clientX); });
    if (far.length) run.go(far.indexOf(Math.min(...far)));
  });
  const mark = () => [...dots.children].forEach((d, n) => d.classList.toggle('is-on', n === at));

  /** @type {HTMLElement | null} */ let kind = null;
  const fill = () => {
    const n = locked ? 0 : heroes.length;
    strip.hidden = !n; run.fill(n, at);
    dots.replaceChildren(...(n > 1 && n < 15 ? heroes.map((h) => { const d = el('i', ''); d.style.setProperty('--hm-c', tint(h.cls)); return d; }) : []));
    low.classList.toggle('is-door', locked); acts.hidden = gear.hidden = locked; acts.replaceChildren(); kind = null; if (locked) return;
    // героев нет: камень перебирает классы и называет их
    if (!n && !o.draft) { const p = el('p', 'hm-who', 'Кем вы будете?'); p.setAttribute('aria-hidden', 'true'); kind = el('b', ''); p.append(kind); acts.append(p); }
    // героев нет или один начат: это дело главное; герои есть: главное они сами
    const make = o.draft ? goldBtn('Продолжить создание героя', o.onMake, 'hm-make') : (n ? softBtn : goldBtn)('Создать героя', o.onMake, 'hm-make');
    make.dataset.press = '';
    acts.append(make);
    mark();
  };
  const signs = () => (locked ? [] : heroes.map((h) => h.cls));
  /** Видеокарта не помогла: в оправе просто золотой знак класса. */
  function plain() { if (flat) flat.innerHTML = classGlyph(signs()[at]); }
  const noStone = () => { stone = null; flat = el('div', 'hm-flat'); flat.setAttribute('aria-hidden', 'true'); stage.append(flat); plain(); ready(); };
  fill();
  if (o.account) acc.replaceChildren(o.account);

  let open = false;
  const ready = () => { if (open) return; open = true; clearTimeout(late); o.onReady?.(); };
  const late = setTimeout(ready, LATE);
  stone = stoneOn(leaf, stage, { heroes: signs(), at, asleep: locked, reduce, onReady: ready, onDead: noStone, onKind: (c) => { if (kind) kind.textContent = CLASS_N[c] || ''; } });
  if (!stone) noStone();
  run.grab(stage, () => Math.min(innerWidth * .62, 300));
  const wake = () => stone?.poke();
  box.addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
  // прежнее меню хранило снимки своей картинки: они больше не нужны
  globalThis.caches?.delete('home-still').catch(() => {});

  return {
    box, low, acc,
    get stone() { return stone; },
    /** Другие герои: вошли, вышли, создали, удалили. @param {Hero[]} list @param {number} [i] @param {boolean} [birth] */
    set(list, i = 0, birth) { heroes = list; at = Math.min(i, Math.max(0, list.length - 1)); fill(); plain(); stone?.heroes(signs(), at, locked, birth && !locked); },
    /** Закрыть героев до входа или впустить к ним. @param {boolean} v @param {boolean} [birth] камень разгорается */
    lock(v, birth) { if (v === locked) return; locked = v; fill(); plain(); stone?.heroes(signs(), at, locked, birth && !locked); },
    fill,
    end() { clearTimeout(late); removeEventListener('keydown', wake); run.end(); stone?.end(); box.remove(); },
  };
}
