// @ts-check
// НАБОР ОБЩИХ КНОПОК. Закон (Алексей 2026-12-23): «если есть кнопка, она везде должна быть одинаковая… искоренить…
// и чтобы в будущем это не повторилось случайно». Кнопка, которая стоит больше чем на одном экране, собирается здесь и
// только здесь; её вид — в kit.css. Экран берёт готовую кнопку и говорит ей лишь слова, число и что сделать по нажатию:
// размера, рамки, значка и шрифта экран не касается. Нужен другой вид — меняем здесь, и он меняется везде сразу.
// Проверка: tests/ui/same-buttons.test.js (одна подпись — один вид на всех экранах; два входа в одно дело на одном экране).
//
// Что где живёт:
//   здесь           — «−»/«+» (stepBtn), «Начать бой» (startBtn), общее действие (actTile), бросок (rollTile),
//                     состояние (condTile, у героя и у призванного),
//                     «Помеха | Преимущество» (advSwitch),
//                     три веса кнопок со словами (deedBtn, softBtn, riskBtn), монета с числом (coinEl)
//   modes.js        — переключатель режима (желобок с пластинкой); «Помеха | Преимущество» собрана на нём здесь
//   tabs/parts.js   — «Использовать» (useBtn)
//   tile.js         — плитка заклинания и умения

import { el, btn, soft } from './tabs/parts.js';
import { lineIcon, icon } from './icons.js';
import { signed, num } from './words.js';
import { costSign } from './tile.js';
import { condMark } from './marks.js';
import { modeSwitch } from './modes.js';
import { CONDITIONS } from '../format/dict.js';

/**
 * Шаг счёта: «−», «+», а где рядом стоят шаги разной величины — «−10», «−1», «+1», «+10».
 * @param {number} d на сколько (знак — направление) @param {() => void} onTap
 * @param {{off?: boolean, say?: string, num?: boolean}} [o] off — дальше некуда; say — что изменится, для чтения с экрана;
 *   num — писать число и у единицы (рядом стоит шаг в десять)
 */
export function stepBtn(d, onTap, o = {}) {
  const b = btn('k-step', onTap);
  b.textContent = (d < 0 ? '−' : '+') + (Math.abs(d) > 1 || o.num ? Math.abs(d) : '');
  b.disabled = !!o.off;
  if (o.say) b.setAttribute('aria-label', o.say);
  return b;
}

/** «Начать бой»: квадрат с мечами на месте монеты хода. @param {() => void} onTap */
export function startBtn(onTap) {
  const b = btn('ft-start', onTap);
  b.append(icon('tab-fight', 'ft-swords'), el('span', 'ft-start-t', 'Начать бой'));
  b.setAttribute('aria-label', 'Начать бой: лист начнёт считать ход');
  return b;
}

/** Плитки со значком, у которых ещё не мерили имя. @type {Set<HTMLElement>} */
const fresh = new Set();
/**
 * Имя плитки со значком — не длиннее двух строк: у телефонов шрифты разной ширины, и третья строка делала плитку выше
 * соседних. Длинному имени шрифт чуть меньше (не мельче 11), остальным ничего. Меряем все новые плитки разом.
 * @param {HTMLElement} name
 */
function twoLines(name) {
  if (!fresh.size) {
    requestAnimationFrame(() => {
      const list = [...fresh].filter((e) => e.isConnected);
      fresh.clear();
      const tall = (/** @type {HTMLElement} */ e, /** @type {number} */ px) => e.offsetHeight > px * 1.15 * 2 + 2;
      let px = 12.5;
      for (let long = list.filter((e) => tall(e, px)); long.length && px > 11; long = long.filter((e) => tall(e, px))) {
        px -= 0.5;
        for (const e of long) e.style.fontSize = `${px}px`;
      }
    });
  }
  fresh.add(name);
}

/**
 * Плитка со значком: сверху знак, под ним имя. Стоит в «Общих действиях», «Призванных», «Классе доспеха» и «На меня
 * наложили». Цвет рамки говорит о деле (переменная --act-line), размер и шрифт одни.
 * @param {string} ic имя значка lineIcon @param {string} n @param {() => void} onTap @param {{sub?: string}} [o] sub — слово под именем
 */
export function signTile(ic, n, onTap, o = {}) {
  const card = el('div', 'ft-bact k-act');
  const head = btn('ft-bact-h', onTap);
  const t = el('span', 'ft-bact-t');
  const name = el('b', 'ft-bact-n', soft(n));
  t.append(name);
  twoLines(name);
  if (o.sub) t.append(el('span', '', o.sub));
  head.append(lineIcon(ic, 'ft-bact-ic'), t);
  card.append(head);
  return card;
}

/**
 * Общее действие боя (Рывок, Уклонение, Помощь…): цвет рамки — цена хода.
 * @param {{id: string, n: string}} a @param {() => void} onTap
 * @param {{cost?: string, spent?: boolean}} [o] cost: action, attack (вместо атаки), reaction, free
 */
export function actTile(a, onTap, o = {}) {
  const cost = o.cost || 'action';
  const card = signTile(`act-${a.id}`, a.n, onTap);
  card.dataset.basic = a.id;
  card.dataset.cost = cost;
  if (o.spent) card.classList.add('is-spent');
  const sign = costSign(cost === 'attack' ? 'action' : cost);
  if (sign) card.firstElementChild?.prepend(sign);
  return card;
}

/**
 * Бросок: название сверху, число справа внизу; под навыком — его характеристика. Стоит в сетке .k-rolls по три в ряд.
 * @param {'check' | 'save' | 'skill' | 'init'} kind @param {string} label @param {number} v @param {(b: HTMLButtonElement) => void} onTap
 * @param {{prof?: number, sub?: Node | string | null}} [o] prof — владение (0, 0.5, 1, 2): кружок у навыка, щиток у спасброска
 */
export function rollTile(kind, label, v, onTap, o = {}) {
  const b = btn(`side-r is-${kind}`, () => onTap(b));
  const nm = el('span', 'side-r-n');
  if (o.prof !== undefined) nm.append(el('i', 'prof prof-' + String(o.prof).replace('.', '_')));
  nm.append(el('span', 'side-r-t', soft(label)));
  if (o.sub) b.append(typeof o.sub === 'string' ? el('span', 'side-r-h', o.sub) : o.sub);
  // число идёт первым: оно прижато вправо-вниз, название обтекает его
  b.append(el('b', 'side-r-v', signed(v)), nm);
  return b;
}

/**
 * Названия бросков целиком при одном размере плитки: слово в одну строку чуть мельче (до 11); не вошло — по слогам в две.
 * Зовут после показа и шторка, и окно «Броски» призванного: иначе «Телосложение» в них разного размера.
 * @param {HTMLElement} box
 */
export function fitRolls(box) {
  const all = /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll('.side-r-t'));
  const cut = (/** @type {HTMLElement} */ t) => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > t.clientHeight + 2;
  /** @param {HTMLElement} t @param {number} min */
  const shrink = (t, min) => {
    let px = parseFloat(getComputedStyle(t).fontSize) || 12.5;
    while (cut(t) && px - 0.5 >= min) { px -= 0.5; t.style.fontSize = `${px}px`; }
    return !cut(t);
  };
  for (const t of all) { t.style.fontSize = ''; t.classList.add('is-line'); }
  // сначала один замер всех, потом подгонка только тех, кто не вошёл
  const long = [...all].filter(cut);
  /** @type {HTMLElement[]} */
  const tight = [];
  for (const t of long) if (!shrink(t, 11)) { t.style.fontSize = ''; t.classList.remove('is-line'); tight.push(t); }
  for (const t of tight) shrink(t, 11);
}

/**
 * Состояние в окне «Состояния» (герой и призванный): нажатие отмечает, «i» в углу открывает правило, «!» — что учесть.
 * @param {string} id @param {(e: MouseEvent) => void} onTap
 * @param {{on?: boolean, held?: boolean, changed?: boolean, no?: boolean, warn?: boolean}} [o] on — отмечено; held — держится
 *   от другого состояния; changed — отмечено, но ещё не применено; no — не включится; warn — показать «!»
 */
export function condTile(id, onTap, o = {}) {
  const n = CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (id)] || id;
  const t = btn('cond-tile', onTap);
  t.dataset.cond = id;
  t.setAttribute('aria-pressed', String(!!o.on));
  for (const k of /** @type {const} */ (['on', 'held', 'changed', 'no'])) t.classList.toggle('is-' + k, !!o[k]);
  t.append(el('b', 'cond-tile-n', n));
  if (o.warn) {
    const w = el('span', `cond-tile-w${o.no ? ' is-no' : ''}`, '!');
    w.setAttribute('role', 'button');
    w.setAttribute('aria-label', o.no ? `Не включится: ${n}` : `Что учесть: ${n}`);
    w.dataset.small = 'знак на плитке, своя зона нажатия 44 точки';
    t.append(w);
    return t; // правило целиком открывается из объяснения под «!»: второй знак на плитке не нужен
  }
  const i = condMark(el('span', 'mk-desc cond-tile-i', 'i'));
  i.dataset.tip = id;
  i.setAttribute('role', 'button');
  i.setAttribute('aria-label', `Правило: ${n}`);
  i.dataset.small = 'значок правила на плитке, своя зона нажатия 44 точки';
  t.append(i);
  return t;
}

/** Главное дело окна или раздела: нефрит. Одно на окно. @param {string} label @param {() => void} onTap @param {string} [cls] */
export function deedBtn(label, onTap, cls = '') {
  const b = btn('go' + (cls ? ' ' + cls : ''), onTap);
  b.textContent = label;
  return b;
}

/** Тихая кнопка: переход или второе дело, прозрачное стекло. @param {string} label @param {() => void} onTap @param {string} [cls] */
export function softBtn(label, onTap, cls = '') {
  const b = btn('go go-soft' + (cls ? ' ' + cls : ''), onTap);
  b.textContent = label;
  return b;
}

/** Опасная кнопка (выйти, удалить): тихая с красным словом. @param {string} label @param {() => void} onTap @param {string} [cls] */
export function riskBtn(label, onTap, cls = '') {
  const b = btn('go go-soft bg-drop' + (cls ? ' ' + cls : ''), onTap);
  b.textContent = label;
  return b;
}

/** Монета и сколько их: кошелёк героя и казна партии. @param {string} k pp, gp, ep, sp, cp @param {string} name @param {number} n */
export function coinEl(k, name, n) {
  const c = el('span', 'bg-cn bg-cn-' + k);
  const t = el('span', 'bg-cn-t');
  t.append(el('small', '', name), el('b', '', num(n)));
  c.append(el('i', 'bg-cn-ic'), t);
  return c;
}

/**
 * «Помеха | Преимущество» одним желобком. Третьей кнопки «Обычный» нет: не горит ни одна — бросок обычный, второе
 * нажатие на горящую гасит её. Режим дало умение (Поток хаоса) — его имя стоит мелко под словом.
 * @param {{on: number, by?: string[]}} st on: −1 помеха, 0 обычный, 1 преимущество; by — чьи умения его включили
 * @param {(v: number) => void} onPick что выбрали: −1, 1 или 0 (погасили)
 */
export function advSwitch(st, onPick) {
  const by = st.by?.length ? st.by[0] + (st.by.length > 1 ? ` +${st.by.length - 1}` : '') : undefined;
  return modeSwitch([
    { v: -1, n: 'Помеха', cls: 'is-dis', by: st.on === -1 ? by : undefined },
    { v: 1, n: 'Преимущество', cls: 'is-adv', by: st.on === 1 ? by : undefined },
  ], st.on || undefined, (v) => onPick(v || 0), { label: 'Режим броска', hide: true, off: true, key: 'adv' });
}
