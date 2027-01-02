// ЗНАК УРОВНЯ: ромб в золотой оправе. На одной стороне плюс, на другой число уровня — это одна и та же вещь, поэтому и
// плюс в шапке, и «5 → 6» в окне уровня, и ступени «Пути героя» нарисованы здесь.
//
// ЗАМЫСЕЛ (Алексей 2026-12-23: «не словом на экране, а таким классным плюсиком… только чтобы было понятно, что это
// именно повышение уровня, а не медицинский плюсик, не лечение»)
//  • Лечение узнают по красному, белому, зелёному и по кресту с тупыми концами у сердца. Здесь всё наоборот: золото,
//    концы плюса заострены, как у клинка, вокруг ромб (кость, а не аптека), сверху стрелка «вверх».
//  • Место обвёл сам Алексей (2026-12-24): в шапке под полосой хитов, сразу за знаком «14 уровень». Слово рядом говорит,
//    что прибавится: уровень, а не хиты.
//  • Ничего не мигает и не переливается: знак лежит на листе, как печать.
// Вид — level.css.

import { btn } from './tabs/parts.js';

const NS = 'http://www.w3.org/2000/svg';
/** Середина ромба в сетке 48×48: сверху место под стрелку. */
const CX = 24, CY = 27.5;
let made = 0;

/** Заливки знака; имена свои у каждого рисунка (иначе спрятанный знак забирает краску у видимого). @param {string} id */
const defs = (id) => `<defs>`
  + `<linearGradient id="lg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--sign-hi)"/><stop offset=".45" stop-color="var(--sign-mid)"/><stop offset="1" stop-color="var(--sign-lo)"/></linearGradient>`
  + `<linearGradient id="lr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sign-ring-hi)"/><stop offset=".5" stop-color="var(--sign-ring-mid)"/><stop offset="1" stop-color="var(--sign-ring-lo)"/></linearGradient>`
  + `<linearGradient id="lb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sign-stone-hi)"/><stop offset="1" stop-color="var(--sign-stone-lo)"/></linearGradient></defs>`;

/** Оправа: тёмный камень в золотом ребре; золотая сторона проступает, когда уровень взят (.is-lit). @param {string} id */
const stone = (id) => {
  const d = `M${CX} ${CY - 20}L${CX + 20.5} ${CY}L${CX} ${CY + 20}L${CX - 20.5} ${CY}Z`;
  return `<path class="lv-m-b" d="${d}" fill="url(#lb${id})" stroke="url(#lr${id})" stroke-width="1.7"/>`
    + `<path class="lv-m-g" d="${d}" fill="url(#lg${id})" stroke="var(--sign-ring-lo)" stroke-width="1"/>`;
};

/** Плюс с заострёнными концами и гранью: свет слева сверху. @param {string} id */
const plus = (id) => {
  const a = 12.4, t = 2.5, s = 2.8;
  const p = [[0, -a], [t, -a + s], [t, -t], [a - s, -t], [a, 0], [a - s, t], [t, t], [t, a - s], [0, a], [-t, a - s], [-t, t], [-a + s, t], [-a, 0], [-a + s, -t], [-t, -t], [-t, -a + s]];
  const d = 'M' + p.map(([x, y]) => `${+(CX + x).toFixed(2)} ${+(CY + y).toFixed(2)}`).join('L') + 'Z';
  const dark = `M${CX} ${CY - a}L${CX + t} ${CY - a + s}V${CY - t}H${CX + a - s}L${CX + a} ${CY}H${CX}Z M${CX} ${CY}H${CX - a}L${CX - a + s} ${CY + t}H${CX - t}V${CY + a - s}L${CX} ${CY + a}Z`;
  return `<g class="lv-m-plus"><path d="${d}" fill="var(--sign-rim)" stroke="var(--sign-rim)" stroke-width="2.4" stroke-linejoin="round" opacity=".55"/><path d="${d}" fill="url(#lg${id})"/><path d="${dark}" fill="var(--sign-shade)" opacity=".36"/></g>`;
};

/** Стрелка «вверх» над ромбом. @param {string} id */
const crown = (id) => {
  const d = `M${CX - 10.5} 12.5L${CX} 2.2L${CX + 10.5} 12.5`;
  return `<g class="lv-m-up"><path d="${d}" fill="none" stroke="var(--sign-rim)" stroke-width="4.8" opacity=".5"/><path d="${d}" fill="none" stroke="url(#lg${id})" stroke-width="2.8"/></g>`;
};

/** @param {string} inner @param {string} cls */
function draw(inner, cls) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', cls);
  svg.innerHTML = inner;
  return svg;
}

/** Сторона с плюсом. @param {string} [cls] */
export function plusSign(cls = '') {
  const id = String(++made);
  return draw(defs(id) + stone(id) + plus(id) + crown(id), ('lv-m ' + cls).trim());
}

/** Сторона с числом. up — со стрелкой «вверх» (уровень, который берут). @param {number} n @param {{cls?: string, up?: boolean}} [o] */
export function medal(n, o = {}) {
  const id = String(++made);
  const two = n > 9;
  return draw(defs(id) + stone(id)
    + `<text class="lv-m-n${two ? ' is-2' : ''}" x="${CX}" y="${CY + (two ? 5.6 : 6.3)}" text-anchor="middle">${Number(n)}</text>` + (o.up ? crown(id) : ''), ('lv-m ' + (o.cls || '')).trim());
}

/**
 * Слова кнопки «Взять N уровень»: одни и те же в окне уровня и в «Пути героя».
 * @template {HTMLElement} T @param {T} b @param {number} lvl @param {string} [cls] чей уровень, когда классов может быть два @returns {T}
 */
export function takeWords(b, lvl, cls = '') {
  b.append(plusSign('lv-go-s'), `Взять ${lvl} уровень${cls ? `: ${cls}` : ''}`);
  return b;
}

/**
 * Плюс в шапке «Персонажа», перед «5 уровень»: открывает окно нового уровня. Начатый и не законченный уровень кнопка помнит.
 * @param {any} ctx
 */
export function levelPlus(ctx) {
  const to = ctx.sheet.lvl + 1;
  const b = btn('lv-plus', () => ctx.level(b));
  b.setAttribute('aria-label', ctx.levelBegun?.() ? `Продолжить ${to} уровень: ваши выборы сохранены` : `Взять ${to} уровень`);
  b.append(plusSign());
  return b;
}
