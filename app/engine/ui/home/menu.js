// ГЛАВНОЕ МЕНЮ. Сверху название и шестерёнка «Настройки», над долиной созвездие героя, внизу герои, «Создать героя» и вход.
// Кнопки здесь СЛОВАМИ, без плит: они часть ночной картинки и её не закрывают (Алексей 2026-12-27; вид в home-menu.css). Что в меню положить,
// решает ui/home.js: сюда приходят готовые герои и дела кнопок.
// СНАЧАЛА ЗАГРУЗКА, ПОТОМ ПОКАЗ: пока долина не готова, меню закрыто экраном загрузки (onReady). Во второй раз ждать нечего:
// меню сразу встаёт на снимок прошлой долины (still.js), а живая сменяет его, когда будет готова.
// Карточка героя это общая строка (rows.js), нажал и открыл. Листаешь карточки или само небо: одно и то же движение (wheel.js), по кругу без конца.
// Пока человек не вошёл (locked), на экране только вход: ни героев, ни «Создать героя». Кого пускать, решает деталь входа, не меню.
import { pickRow, facePic } from '../rows.js';
import { classGlyph } from '../class-signs.js';
import { goldBtn, softBtn } from '../buttons.js';
import { gearBtn } from '../gear.js';
import { skyOver } from './sky.js';
import { stillOf, keepStill } from './still.js';
import { CLASS_STARS } from './class-stars.js';
import { VERSION } from '../../shell/version.js';
import { wheel } from './wheel.js';

/** Картинки меню лежат рядом с приложением, адрес считается от страницы. @param {string} name */
const pic = (name) => new URL(`art/home/${name}.webp`, document.baseURI).href;
/** Видеокарта задумалась: столько ждём долину под экраном загрузки, мс. */
const LATE = 8000;

/** @typedef {{id: string, name: string, line: string, cls: string, face?: string, href: string}} Hero */

/**
 * @param {HTMLElement} root
 * @param {{heroes: Hero[], at?: number, account?: Element, locked?: boolean, draft?: boolean, onReady?: () => void, onMake: () => void, onSettings: () => void, onTurn?: (i: number) => void}} o
 *   draft — создание героя уже начато, кнопка зовёт его продолжить; onReady — меню можно показывать
 */
export function homeMenu(root, o) {
  const el = (/** @type {string} */ t, /** @type {string} */ c, /** @type {string} */ x = '') => { const e = document.createElement(t); e.className = c; if (x) e.textContent = x; return e; };
  const box = el('section', 'hm'), top = el('header', 'hm-top'), low = el('div', 'hm-low');
  top.append(el('h1', 'hm-title', 'Дневник героев'));
  const gear = gearBtn(o.onSettings);
  gear.setAttribute('aria-haspopup', 'dialog'); gear.dataset.press = '';
  const strip = el('div', 'hm-strip'), dots = el('div', 'hm-dots'), acts = el('div', 'hm-acts'), acc = el('div', 'hm-acc');
  strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Мои герои'); dots.setAttribute('aria-hidden', 'true');
  low.append(strip, dots, acts, acc);
  box.append(top, gear, low);
  root.append(box);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art = { tall: pic('tall'), wide: pic('wide'), wet: pic('water') }, logos = Object.fromEntries(Object.keys(CLASS_STARS).map((c) => [c, pic(c)]));
  let heroes = o.heroes, at = Math.min(o.at || 0, Math.max(0, heroes.length - 1)), locked = !!o.locked;
  /** @type {ReturnType<typeof skyOver>} */ let sky = null;

  const card = (/** @type {number} */ i) => {
    const h = heroes[i], a = pickRow(h.name, h.line, null, { href: h.href, pic: facePic(h.face, h.name, classGlyph(h.cls)), cls: 'hm-card' });
    a.setAttribute('aria-label', 'Открыть героя: ' + [h.name, h.line].filter(Boolean).join(', '));
    a.draggable = false;
    a.addEventListener('click', (e) => { if (a.closest('.is-far')) { e.preventDefault(); return; } sky?.enter(); });
    return a;
  };
  const run = wheel(strip, { card, reduce, onMove: (v) => sky?.look(v), onTurn: (i) => { at = i; mark(); save(); o.onTurn?.(i); } });
  // нажал на точку: приезжает её герой; точки мелкие, поэтому берётся ближайшая
  dots.addEventListener('click', (e) => {
    const far = [...dots.children].map((d) => { const r = d.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - e.clientX); });
    if (far.length) run.go(far.indexOf(Math.min(...far)));
  });
  const mark = () => [...dots.children].forEach((d, n) => d.classList.toggle('is-on', n === at));

  const fill = () => {
    const n = locked ? 0 : heroes.length;
    strip.hidden = !n; run.fill(n, at);
    dots.replaceChildren(...(n > 1 && n < 15 ? heroes.map(() => el('i', '')) : []));
    low.classList.toggle('is-door', locked); acts.hidden = gear.hidden = locked; acts.replaceChildren(); if (locked) return;
    // героев нет или один начат: это дело главное и крупное; герои есть: главное они сами
    const make = o.draft ? goldBtn('Продолжить создание героя', o.onMake, 'hm-make') : (n ? softBtn : goldBtn)('Создать героя', o.onMake, 'hm-make');
    make.dataset.press = '';
    acts.classList.toggle('is-draft', !!o.draft);
    acts.replaceChildren(make);
    mark();
  };
  const signs = () => (locked ? [] : heroes.map((h) => h.cls));
  fill();
  if (o.account) acc.replaceChildren(o.account);

  // чей снимок: размер экрана, созвездие, сама долина
  const key = () => [VERSION, innerWidth, innerHeight, signs()[at] || ''].join('-');
  let keep = 0, gone = false, open = false;
  const ready = () => { if (open || gone) return; open = true; clearTimeout(late); o.onReady?.(); };
  const late = setTimeout(ready, LATE);
  /** Запомнить долину, когда на экране спокойно. */
  const save = () => { clearTimeout(keep); keep = window.setTimeout(() => { const k = key(); sky?.shot().then((b) => { if (k === key()) keepStill(k, b); }); }, 2500); };
  /** Видеокарта не помогла: та же долина, только неподвижная. */
  const plain = () => { const i = new Image(); i.src = innerWidth > innerHeight ? art.wide : art.tall; i.alt = ''; i.className = 'hm-land is-on is-plain'; box.prepend(i); };
  const start = async () => {
    const still = await stillOf(key()); if (gone) return;
    if (still) { still.className = 'hm-land is-on'; box.prepend(still); ready(); }
    sky = skyOver(box, { heroes: signs(), at, art, logos, reduce, onReady() { if (!box.querySelector('canvas')) plain(); ready(); save(); if (still) setTimeout(() => still.remove(), 500); } });
    if (!sky) { plain(); ready(); return; }
    if (still) box.prepend(still); // снимок под живой долиной
    // небо листают пальцем так же, как карточки
    run.grab(sky.el, () => Math.min(innerWidth * .8, 420), (e) => e.clientY < innerHeight * .5);
  };
  start();
  const wake = () => sky?.poke();
  // нажал на слово: от пальца по воде идёт круг
  low.addEventListener('pointerdown', (e) => sky?.touch(e.clientX, e.clientY), { passive: true }); addEventListener('keydown', wake);

  return {
    box, low, acc,
    get sky() { return sky; },
    /** Другие герои: вошли, вышли, создали, удалили. @param {Hero[]} list @param {number} [i] @param {boolean} [birth] */
    set(list, i = 0, birth) { heroes = list; at = Math.min(i, Math.max(0, list.length - 1)); fill(); sky?.heroes(signs(), at, birth && !locked); save(); },
    /** Закрыть героев до входа или впустить к ним. @param {boolean} v @param {boolean} [birth] звёзды сходятся в знак на глазах */
    lock(v, birth) { if (v === locked) return; locked = v; fill(); sky?.heroes(signs(), at, birth && !locked && !!heroes.length); save(); },
    fill,
    end() { gone = true; clearTimeout(keep); clearTimeout(late); removeEventListener('keydown', wake); run.end(); sky?.end(); box.remove(); },
  };
}
