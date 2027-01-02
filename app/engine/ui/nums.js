// @ts-check
// ПЛИТКА ЧИСЛА И ПЛАШКИ, одни на всё приложение: лист, шторки, окна, новый уровень, создание героя.
// Каталог одобрен Алексеем 2026-12-24 («её одну мы сделаем в разных цветах и размерах, но она будет одна»).
// Вид — kit.css, раздел «ПЛИТКА ЧИСЛА». Экран говорит, что за число и что по нажатию, вида не касается.
// Подключает только подгонку слов (fit-words.js): его берёт и создание героя.
//
//   numTile   сверху слово, под ним крупное число, рядом мелкая добавка (футы, прибавка), ниже —
//             строка пояснения. ab — золотистая (шесть характеристик), sm — маленькая (существо, плашки в карточке)
//   barPlate  «сколько из скольки»: слово, число и полоска; груз золотой, хиты красные
//   tagPlate  сверху о чём, под этим метки; вся плашка нажимается и открывает объяснение
//   fitTags   плашки с метками в ряд, метки одной строкой, остальные за «ещё N»
//   tagEl     метка: пилюля, нажатие открывает объяснение именно её
//   factBox   факты карточки плашками: «Попадание», «Урон», «Дальность» (addFact — ещё одна)
//   numTop    верх окна числа: сама плитка и рядом, откуда оно взялось
//   rollNum   кнопка-число в строке: слова слева, справа золотистое число; нажали — кубик полетел

import { keepFit } from './fit-words.js';

/** @param {string} tag @param {string} cls @param {string | Node} [text] */
function node(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.append(text);
  return e;
}
/** @param {string} cls @param {((e: MouseEvent) => void) | null} [onTap] нет дела — это не кнопка */
function box(cls, onTap) {
  const b = node(onTap ? 'button' : 'div', cls);
  if (onTap) { /** @type {HTMLButtonElement} */ (b).type = 'button'; b.addEventListener('click', onTap); }
  return b;
}
/** @param {string} [cls] */
const and = (cls) => (cls ? ' ' + cls : '');

/** Знак владения: кружок у навыка, щиток у спасброска. @param {number} prof 0, 0.5, 1, 2 @param {boolean} [save] */
export const profMark = (prof, save) => node('i', `prof prof-${String(prof).replace('.', '_')}${save ? ' is-shield' : ''}`);

/**
 * Плитка числа.
 * @param {{n: string | Node, v: string | Node, unit?: string | Node | null, mod?: string, note?: string | Node, ab?: boolean, sm?: boolean, prof?: number, save?: boolean}} o
 *   n — слово сверху; v — число; unit — мелко рядом («футов»); mod — прибавка в овале; note — строка под числом;
 *   ab — золотистая; sm — маленькая; prof — владение (save — щитком)
 * @param {((e: MouseEvent) => void) | null} [onTap] @param {string} [cls]
 */
export function numTile(o, onTap, cls) {
  const b = box('num-t' + (o.ab ? ' is-ab' : '') + (o.sm ? ' is-sm' : '') + and(cls), onTap);
  const l = node('span', 'num-l');
  if (o.prof !== undefined) l.append(profMark(o.prof, o.save));
  l.append(typeof o.n === 'string' ? node('span', 'num-lt', o.n) : o.n);
  const v = node('span', 'num-v');
  v.append(typeof o.v === 'string' ? node('b', 'num-n', o.v) : o.v);
  if (o.unit) v.append(typeof o.unit === 'string' ? node('small', 'num-u', o.unit) : o.unit);
  if (o.mod) v.append(node('i', 'num-m', o.mod));
  b.append(l, v);
  if (o.note) b.append(typeof o.note === 'string' ? node('small', 'num-s', o.note) : o.note);
  return /side-r/.test(cls || '') ? b : keepFit(b);
}

/**
 * Факт карточки: слово и значение. Пустое значение не ставится. @param {HTMLElement} dl @param {string} k
 * @param {string | Node | null | undefined | false} v
 */
export function addFact(dl, k, v) {
  if (!v) return;
  const dd = node('dd', '');
  dd.append(v);
  dl.append(node('dt', '', k), dd);
}

/** Факты карточки (заклинание, атака, умение, вещь, существо); плашками их одевает cards.js dressFacts. @param {[string, string | Node | null | undefined | false][]} [list] */
export function factBox(list = []) {
  const dl = node('dl', 'tk-facts');
  for (const [k, v] of list) addFact(dl, k, v);
  return dl;
}

/**
 * Верх окна числа (ОК-16): сама плитка, которую нажали, и рядом слова, откуда число взялось.
 * @param {Parameters<typeof numTile>[0]} o @param {string} from «Откуда −1: (8 − 10) ÷ 2, с округлением вниз»
 */
export function numTop(o, from) {
  const b = node('div', 'num-top');
  b.append(numTile(o, null), node('p', 'num-from', from));
  return b;
}

/** «Было → стало» на месте числа: «5 → 6», «5к6 → 6к6». @param {string} from пусто — раньше не было @param {string} to @param {boolean} [up] стало больше */
export function stepNum(from, to, up = true) {
  const v = node('span', 'num-step' + (from.length + to.length > 8 ? ' is-long' : '')); // «13к10 → 14к10» в треть ряда крупно не входит
  if (from) v.append(node('span', 'num-was', from), node('i', 'num-arr', '→'));
  v.append(node('b', `num-n ${up ? 'is-up' : 'is-low'}`, to));
  return v;
}

/**
 * Плашка с полоской.
 * @param {{n: string, v: string, of: string, part: number, hp?: boolean, over?: boolean}} o part — доля от 0 до 1; hp — хиты (красная); over — больше, чем можно
 * @param {(e: MouseEvent) => void} onTap @param {string} [cls]
 */
export function barPlate(o, onTap, cls) {
  const b = box('bar-p' + (o.hp ? ' is-hp' : '') + (o.over ? ' is-over' : '') + and(cls), onTap);
  const t = node('span', 'bar-t');
  t.append(node('small', 'bar-l', o.n), node('b', 'bar-n', o.v), node('small', 'bar-of', `из ${o.of}`));
  b.append(t, barLine(o.part));
  return b;
}

/**
 * Ряд «было и станет»: чей запас, сколько было и станет, полоска. Здоровье и запас всегда двумя рядами, у каждого свой знак
 * (Алексей 2026-12-24). Не нажимается: число меняют «−» и «+» под рядом.
 * @param {{n: string, sign: Node, kind?: string, under?: Node}} o kind — цвет полоски: hp — здоровье, pool — запас; under — вместо
 *   полоски сам запас знаками (кости псионики)
 */
export function fromTo(o) {
  const m = node('div', `ft-row${o.kind ? ` is-${o.kind}` : ''}`), i = node('i', 'ft-row-i', o.sign), n = node('span', 'ft-row-n', o.n), v = node('span', 'ft-row-v');
  const bar = node('span', 'ft-row-b'), was = node('u', ''), more = node('s', '');
  bar.append(was, more);
  m.append(i, n, v, o.under || bar);
  return {
    el: m,
    /**
     * @param {string} name @param {number | null} from нет — прибавка тому, чьё число приложение не знает
     * @param {number} to @param {number} max
     */
    set: (name, from, to, max) => {
      n.textContent = name;
      bar.hidden = from === null;
      v.replaceChildren(...(from === null ? [node('b', '', `+${to}`)] : from === to ? [node('b', '', String(to))] : [node('small', '', String(from)), ' → ', node('b', '', String(to))]));
      if (from === null || !max) return;
      was.style.width = `${(100 * Math.min(from, to)) / max}%`;
      more.style.width = `${(100 * Math.abs(to - from)) / max}%`;
    },
  };
}

/** Одна полоска: в плашке и сверху окна «Груз». @param {number} part сколько занято, 0–1 @param {string} [cls] */
export function barLine(part, cls) {
  const bar = node('span', 'bar-b' + and(cls)), fill = node('i', '');
  fill.style.width = `${Math.max(0, Math.min(100, part * 100))}%`;
  bar.append(fill);
  return bar;
}

/**
 * Плашка с метками: tags — куда их класть. Пустая с empty («+ вписать») стоит на том же месте.
 * Нажали на метку — откроется её объяснение (справка листа, desc.js), мимо меток — объяснение всей плашки.
 * @param {string} cap о чём @param {() => void} onTap @param {{cls?: string, text?: string, empty?: string}} [o] text — вместо меток слова игрока
 */
export function tagPlate(cap, onTap, o = {}) {
  const b = box('tag-p' + (o.empty ? ' is-empty' : '') + and(o.cls), (e) => { if (!(e.target instanceof Element && e.target.closest('.tag.is-tap'))) onTap(); });
  const l = node('span', 'tag-l', cap);
  // палец у подписи: телефон ищет рядом то, что нажимается само, и без своего слушателя отдал бы нажатие соседней метке
  l.addEventListener('click', () => {});
  b.append(l);
  const tags = node('span', 'tag-row');
  if (o.empty) b.append(node('span', 'tag-add', o.empty));
  else if (o.text) b.append(node('span', 'tag-tx', o.text));
  else b.append(tags);
  return { b, tags };
}

/**
 * Метка-пилюля: «Огонь», «Общий», «Кинжал». С ref нажимается и открывает объяснение именно этой метки.
 * @param {string | Node} label @param {string} [ref] ссылка справки: 'dmg:fire', 'lang:common', 'item:dagger', 'cond:prone' @param {string} [cls]
 */
export function tagEl(label, ref, cls) {
  const t = node('span', 'tag' + and(cls), label);
  if (!ref) return t;
  t.classList.add('is-tap');
  t.setAttribute('role', 'button');
  t.tabIndex = 0;
  t.dataset.small = 'метка: пилюля в плашке, мимо неё откроется вся плашка';
  if (ref.startsWith('cond:')) t.dataset.tip = ref.slice(5); else t.dataset.desc = ref;
  return t;
}

/**
 * Плашки в ряд, метки одной строкой: что не вошло, прячется за «ещё N» (весь список в окне плашки). В одной из плашек не
 * вошла ни одна метка — плашки встают друг под другом. Меряется на экране: ширина букв у телефонов разная.
 * @param {HTMLElement} row ряд, внутри плашки tagPlate
 */
export function fitTags(row) {
  row.classList.add('tag-line');
  const plates = [...row.querySelectorAll('.tag-row')].map((r) => {
    const more = node('span', 'tag-more');
    const tags = /** @type {HTMLElement[]} */ ([...r.children]);
    r.append(more);
    return { r: /** @type {HTMLElement} */ (r), tags, more };
  });
  /** Вошла хоть одна метка. @param {typeof plates[number]} p */
  const fitOne = ({ r, tags, more }) => {
    for (const t of tags) t.hidden = false;
    more.hidden = true;
    const over = () => r.scrollWidth > r.clientWidth + 1;
    const count = (word = 'ещё ') => {
      const out = tags.filter((t) => t.hidden);
      more.hidden = !out.length;
      more.textContent = `${word}${out.length}`;
      more.classList.toggle('is-now', out.some((t) => t.classList.contains('is-now')));
    };
    const wide = new Map(tags.map((t) => [t, t.offsetWidth]));
    for (let n = tags.length; n > 0 && over();) { tags[--n].hidden = true; count(); }
    if (tags.some((t) => !t.hidden) || !tags.length) return true;
    // первая метка длинная: показываем самую короткую
    /** @type {HTMLElement[]} */ (tags).reduce((a, b) => (Number(wide.get(b)) < Number(wide.get(a)) ? b : a)).hidden = false;
    count();
    if (over()) count('+'); // широкие буквы: «+1» вместо «ещё 1»
    return !over();
  };
  const fit = () => {
    if (!row.clientWidth) return;
    row.classList.remove('is-tall');
    if (plates.map(fitOne).includes(false)) { row.classList.add('is-tall'); plates.forEach(fitOne); }
  };
  requestAnimationFrame(fit);
  document.fonts?.ready.then(() => requestAnimationFrame(fit));
}

/** Кнопка-число справа в строке: бросок. @param {string} v @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export function rollNum(v, onTap, cls) {
  const b = box('num-b' + and(cls), onTap);
  b.textContent = v;
  return /** @type {HTMLButtonElement} */ (b);
}

/**
 * Строка броска: слова слева, справа золотистое число; нажимается вся строка. Итог встаёт между ними (out).
 * @param {string} n @param {string} v @param {(e: MouseEvent) => void} onTap @param {{prof?: number}} [o]
 */
export function rollRow(n, v, onTap, o = {}) {
  const b = /** @type {HTMLButtonElement} */ (box('roll', onTap));
  const l = node('span', 'roll-n');
  if (o.prof !== undefined) l.append(profMark(o.prof));
  l.append(n);
  const out = node('span', 'roll-out');
  b.append(l, out, node('b', 'num-b', v));
  return { b, out };
}

/**
 * Итог броска в карточке и в шторке: слева крупное число, справа что оно значит и под ним, из чего сложилось. Тот же
 * порядок, что в окне броска. @param {string | number} v @param {{mean?: string, how?: string | Node, cls?: string}} [o]
 * @returns {{b: HTMLElement, v: HTMLElement}} v — само число: туда прилетает число из окна броска (rollAt)
 */
export function totalLine(v, o = {}) {
  const b = node('div', 'tot' + and(o.cls));
  const n = node('b', 'tot-v', String(v));
  const t = node('span', 'tot-t');
  if (o.mean) t.append(node('b', 'tot-m', o.mean));
  if (o.how) t.append(typeof o.how === 'string' ? node('small', 'tot-s', o.how) : o.how);
  b.append(n, t);
  return { b, v: n };
}
