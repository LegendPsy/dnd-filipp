// @ts-check
// НАБОР ОБЩИХ КНОПОК. Закон (Алексей 2026-12-23): «если есть кнопка, она везде должна быть одинаковая… искоренить…
// и чтобы в будущем это не повторилось случайно». Кнопка, которая стоит больше чем на одном экране, собирается здесь и
// только здесь; её вид — в kit.css. Экран берёт готовую кнопку и говорит ей лишь слова, число и что сделать по нажатию:
// размера, рамки, значка и шрифта экран не касается. Нужен другой вид — меняем здесь, и он меняется везде сразу.
// Проверка: tests/ui/same-buttons.test.js (одна подпись — один вид на всех экранах; два входа в одно дело на одном экране).
//
// Что где живёт:
//   здесь           — «−»/«+» (stepBtn), «Начать бой» (startBtn), бросок (rollTile),
//                     состояние (condTile, у героя и у призванного),
//                     «Помеха | Преимущество» (advSwitch),
//                     монета с числом (coinEl)
//   buttons.js      — кнопки со словами и знаки: главная, тихая, добавить, переход, крестик, «Читать целиком», «i»
//   modes.js        — переключатель режима (желобок с пластинкой); «Помеха | Преимущество» собрана на нём здесь
//   tabs/parts.js   — «Использовать» (useBtn)
//   tile.js         — главная плитка: заклинание, умение, вещь; общее действие (actTile) и чужой эффект (signTile)
//   nums.js         — плитка числа, плашка с полоской, плашка с метками, метка, кнопка-число

import { el, btn, soft } from './tabs/parts.js';
import { icon } from './icons.js';
import { signed, num } from './words.js';
import { modeSwitch } from './modes.js';
import { CONDITIONS } from '../format/dict.js';
import { infoEl } from './buttons.js';
import { numTile } from './nums.js';
import { pane } from './live/glass.js';
export { deedBtn, goldBtn, softBtn, foldBtn, riskBtn, addBtn, closeBtn, moreBtn, editBtn, linkBtn, infoEl } from './buttons.js';

/**
 * Полоса своего умения на «Бое»: имя, что сейчас, «›»; нажатие открывает его окно (псионика, безделушки души,
 * астральное тело). Стоит над плитками «Умений класса и расы».
 * @param {string} name @param {Node[]} state что справа @param {() => void} open @param {{say: string, cls?: string, pic?: Node, mat?: string, act?: string}} o
 *   mat — чей материал живёт под стеклом, пока дело длится; act — какое умение под ней: его сцена на «Бое» играет в самой полосе;
 *   say — вся полоса словами, для чтения с экрана; cls — чья (свой цвет рамки); pic — рисунок перед именем
 */
export function stripBar(name, state, open, o) {
  const b = btn('ps-bar' + (o.cls ? ' ' + o.cls : '') + (o.mat ? ' is-lv' : ''), open);
  if (o.mat) { b.dataset.mat = o.mat; pane(b, o.mat); }
  if (o.act) b.dataset.act = o.act;
  b.setAttribute('aria-label', o.say);
  if (o.pic) b.append(o.pic);
  b.append(el('span', 'ps-bar-n', name), ...state, el('span', 'ps-bar-g', '›'));
  return b;
}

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


/**
 * Бросок: общая плитка числа (nums.js), нажали — кубик полетел. Характеристика золотистая; у навыка кружок владения,
 * у спасброска щиток. Стоит в сетке .k-rolls по три в ряд.
 * @param {'check' | 'save' | 'skill' | 'init'} kind @param {string} label @param {number} v @param {(b: HTMLButtonElement) => void} onTap
 * @param {{prof?: number, sub?: string, note?: string}} [o] note — строка под числом («было +5»); prof — владение (0, 0.5, 1, 2); sub — чем этот бросок отличается от
 *   такого же рядом («слухом»). Характеристику навыка сюда не писать: мешает видеть (Алексей 2026-12-24)
 */
export function rollTile(kind, label, v, onTap, o = {}) {
  const b = /** @type {HTMLButtonElement} */ (numTile({
    n: el('span', 'num-lt side-r-t', soft(label)), v: el('b', 'num-n side-r-v', signed(v)),
    unit: o.sub, note: o.note, ab: kind === 'check', prof: o.prof, save: kind === 'save',
  }, () => onTap(b), `side-r is-${kind}`));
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
 * Состояние в окне «Состояния» (герой и призванный): нажатие отмечает, «i» справа открывает правило, закрашенный — что учесть.
 * @param {string} id @param {(e: MouseEvent) => void} onTap
 * @param {{n?: string, on?: boolean, held?: boolean, changed?: boolean, no?: boolean, warn?: boolean}} [o] on — отмечено; held — держится
 *   от другого состояния; changed — отмечено, но ещё не применено; no — не включится; warn — есть что учесть: «i» закрашен
 */
export function condTile(id, onTap, o = {}) {
  const n = o.n || CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (id)] || id;
  const t = btn('cond-tile', onTap);
  t.dataset.cond = id;
  t.setAttribute('aria-pressed', String(!!o.on));
  for (const k of /** @type {const} */ (['on', 'held', 'changed', 'no'])) t.classList.toggle('is-' + k, !!o[k]);
  t.append(el('b', 'cond-tile-n', n));
  // знак «i» один: правило состояния; закрашен — перед отметкой это надо учесть (тогда правило открывается из объяснения)
  const i = infoEl({ must: o.warn, cls: 'cond-tile-i' + (o.no ? ' is-no' : '') });
  if (o.warn) i.setAttribute('aria-label', o.no ? `Не включится: ${n}` : `Что учесть: ${n}`);
  else {
    i.dataset.tip = id;
    i.setAttribute('aria-label', `Правило: ${n}`);
  }
  i.dataset.small = 'знак на плитке, своя зона нажатия 44 точки';
  t.append(i);
  return t;
}

/** Монеты по порядку показа: золото первым, его ищут глазами. @type {[string, string][]} */
const PURSE = [['gp', 'Золото'], ['pp', 'Платина'], ['ep', 'Электрум'], ['sp', 'Серебро'], ['cp', 'Медь']];

/**
 * Кошелёк одной плашкой: деньги героя и казна партии. Золото видно всегда, остальные монеты, если они есть.
 * @param {Record<string, number>} money @param {string} label для чтения с экрана @param {() => void} onTap @param {string} [cls]
 */
export function pursePlate(money, label, onTap, cls) {
  const b = btn('purse' + (cls ? ' ' + cls : ''), onTap);
  b.setAttribute('aria-label', label);
  for (const [k, n] of PURSE) if (k === 'gp' || money[k]) b.append(coinEl(k, n, money[k] || 0));
  return b;
}

/** Монета и сколько их. @param {string} k pp, gp, ep, sp, cp @param {string} name @param {number} n */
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
