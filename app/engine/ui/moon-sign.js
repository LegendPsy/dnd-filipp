// ОТДЫХ: золотая луна, последняя в нижнем ряду героя (foot.js heroRow). Алексей 2026-12-24: «слева… падающая звезда, а
// справа, симметрично, у нас будет такая же… кнопка отдыха, вот эта луна… только отзеркаленная… без слов… она всегда
// будет активная».
//
// ЗАМЫСЕЛ
//  • Пара звезде (insp-star.js): та же рука, тот же рост, зеркально. Хвост звезды и сон луны уходят вверх к середине ряда.
//  • Горит всегда: отдохнуть можно в любой день. Сон («z») к концу бледнеет, как хвост у звезды.
//  • Ничего не мигает само.
// Здесь только рисунок; кнопка — foot.js, вид — kit.css (.rest-moon).

const NS = 'http://www.w3.org/2000/svg';
let made = 0;
/** Серп: круг с центром C и радиусом R, из которого с левого верхнего края вынут круг C2, R2. */
const C = { x: 30.5, y: 27.5 }, R = 14, C2 = { x: 24.6, y: 20.6 }, R2 = 11.2;
const D = Math.hypot(C.x - C2.x, C.y - C2.y), U = { x: (C.x - C2.x) / D, y: (C.y - C2.y) / D };
/** Рога: где круги пересекаются. */
const A = (R2 * R2 - R * R + D * D) / (2 * D), H = Math.sqrt(R2 * R2 - A * A);
const M = { x: C2.x + U.x * A, y: C2.y + U.y * A };
const P = { x: M.x - U.y * H, y: M.y + U.x * H }, Q = { x: M.x + U.y * H, y: M.y - U.x * H };
/** @param {{x: number, y: number}} p */
const at = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
/** Дуга от рога P к рогу Q (back — обратно) через точку на расстоянии s от их середины. @param {number} s @param {boolean} [back] */
const arc = (s, back) => { const r = (H * H + s * s) / (2 * s); return `A${r.toFixed(2)} ${r.toFixed(2)} 0 ${s > r ? 1 : 0} ${back ? 1 : 0} ${at(back ? P : Q)}`; };
const OUT = D - A + R, INN = R2 - A, MID = (OUT + INN) / 2;
const BODY = `M${at(P)}${arc(OUT)}${arc(INN, true)}Z`;
/** Наружный скат серпа, от света: темнее, как тёмные грани звезды. */
const SHADE = `M${at(P)}${arc(OUT)}${arc(MID, true)}Z`;
/** Сон: чем дальше от луны, тем мельче и бледнее. Букв две: «слишком много „з“… на одну меньше» (Алексей 2026-12-24). */
const SLEEP = /** @type {const} */ ([[14.4, 15.4, 7.8, 1], [5.6, 6, 5.8, .62]])
  .map(([x, y, w, o]) => `<path d="M${x} ${y}h${w}l${-w} ${(w * 1.06).toFixed(2)}h${w}" opacity="${o}"/>`).join('');

/** Где у рисунка середина луны и её радиус: отсюда она встаёт на долгом отдыхе (live/rest.js). */
export const MOON = { x: C.x, y: C.y, r: R };

/** Гнездо луны, пока она на небе: выдавлено в листе, как гнездо звезды (insp-star.js). @returns {SVGElement} */
export function moonNest() {
  const id = String(++made), svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 44');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><linearGradient id="mg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--nest-hi)"/><stop offset=".5" stop-color="var(--nest-mid)"/><stop offset="1" stop-color="var(--nest-lo)"/></linearGradient></defs>`
    + `<path d="${BODY}" transform="translate(.8 1)" fill="var(--nest-edge)" opacity=".34"/><path d="${BODY}" fill="url(#mg${id})"/>`;
  return svg;
}

/** @returns {SVGElement} */
export function moonSign() {
  const id = String(++made), svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 44');
  svg.setAttribute('class', 'sg-moon'); // скин может положить сюда свой рисунок (cover.css)
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><linearGradient id="mg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--sign-hi)"/><stop offset=".5" stop-color="var(--sign-mid)"/><stop offset="1" stop-color="var(--sign-lo)"/></linearGradient>`
    + `<radialGradient id="mh${id}"><stop offset="0" stop-color="var(--sign-halo)" stop-opacity=".42"/><stop offset="1" stop-color="var(--sign-halo)" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="${C.x + 1.5}" cy="${C.y + 1}" r="17" fill="url(#mh${id})"/>`
    + `<g class="is-z" fill="none" stroke="var(--sign-mid)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SLEEP}</g>`
    + `<g class="is-b"><path d="${BODY}" fill="var(--sign-rim)" stroke="var(--sign-rim)" stroke-width="2.4" stroke-linejoin="round" opacity=".6"/>`
    + `<path d="${BODY}" fill="url(#mg${id})"/><path d="${SHADE}" fill="var(--sign-shade)" opacity=".38"/>`
    + `<path d="${BODY}" fill="none" stroke="var(--sign-edge)" stroke-width=".7" stroke-linejoin="round" opacity=".8"/></g>`;
  return svg;
}
