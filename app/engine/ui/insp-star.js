// ВДОХНОВЕНИЕ: падающая звезда, первая в нижнем ряду героя (foot.js heroRow). Алексей 2026-12-24: «красивая падающая
// звезда… чтобы она не сильно была похожа на кнопку, а как будто это часть интерфейса»; «уместить куда-то вниз… в ряд,
// где отдых, состояния, запасы, их немножечко сдвинуть и слева туда поставить».
//
// ЗАМЫСЕЛ
//  • Та же рука, что у знака уровня (level-sign.js): то же золото, грани, свет слева сверху, тёмная кромка.
//  • Есть вдохновение — звезда золотая, с хвостом. Нет — на том же месте её гнездо, выдавленное в листе (Алексей:
//    «как будто выгравированное, выдавленное»). Место и размер не меняются, рамки и подписи нет.
//  • Стоит внизу слева, потому что ей есть откуда падать: через весь лист, вдоль своего хвоста (insp-fx.js).
//  • Ничего не мигает и не переливается само.
// Здесь только рисунок; сама кнопка и её окно — insp.js, вид — kit.css (.insp-star).
const NS = 'http://www.w3.org/2000/svg';
let made = 0;
/** Середина звезды, концы и впадины лучей, поворот: звезда летит вниз и влево, хвост уходит вправо вверх. */
const CX = 16, CY = 28.5, R = 13.4, IN = 5.9, TURN = 9;
/** Где у рисунка середина звезды и куда от неё уходит хвост (угол к горизонтали, вверх вправо); длина хвоста. */
export const STAR = { x: CX, y: CY, r: R, way: -52 * Math.PI / 180, tail: 40 };
/** @param {number} i @param {number} r @returns {[number, number]} */
const at = (i, r) => { const a = ((TURN - 90 + i * 36) * Math.PI) / 180; return [+(CX + r * Math.cos(a)).toFixed(2), +(CY + r * Math.sin(a)).toFixed(2)]; };
const tips = Array.from({ length: 10 }, (_, i) => at(i, i % 2 ? IN : R));
const BODY = 'M' + tips.map((p) => p.join(' ')).join('L') + 'Z';
/** Грани: у каждого луча светлая и тёмная половина. @param {number} side 1 или -1 */
const facets = (side) => [0, 2, 4, 6, 8].map((i) => `M${CX} ${CY}L${tips[i].join(' ')}L${tips[(i + side + 10) % 10].join(' ')}Z`).join('');
/** Хвост: три следа, сходящиеся к звезде; сзади тоньше. */
const TRAIL = ['M24 24L40.5 -2.5L19 20Z', 'M17 18L27.5 1L13 16.5Z', 'M27.5 29.5L42 11.5L25 25Z'];

/** @param {boolean} on @returns {SVGElement} */
export function starSign(on) {
  const id = String(++made), svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 44');
  svg.setAttribute('class', on ? 'sg-star' : 'sg-nest'); // скин может положить сюда свой рисунок (cover.css)
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = on
    ? `<defs><linearGradient id="ig${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--sign-hi)"/><stop offset=".5" stop-color="var(--sign-mid)"/><stop offset="1" stop-color="var(--sign-lo)"/></linearGradient>`
      + `<linearGradient id="it${id}" gradientUnits="userSpaceOnUse" x1="40" y1="-2" x2="20" y2="23.5"><stop offset="0" stop-color="var(--sign-mid)" stop-opacity="0"/><stop offset="1" stop-color="var(--sign-ring-hi)" stop-opacity=".95"/></linearGradient>`
      + `<radialGradient id="ih${id}"><stop offset="0" stop-color="var(--sign-halo)" stop-opacity=".42"/><stop offset="1" stop-color="var(--sign-halo)" stop-opacity="0"/></radialGradient></defs>`
      + `<circle cx="${CX}" cy="${CY}" r="17" fill="url(#ih${id})"/>`
      + `<path class="is-t" d="${TRAIL.join('')}" fill="url(#it${id})"/>`
      + `<g class="is-b"><path d="${BODY}" fill="var(--sign-rim)" stroke="var(--sign-rim)" stroke-width="2.4" stroke-linejoin="round" opacity=".6"/>`
      + `<path d="${BODY}" fill="url(#ig${id})"/><path d="${facets(1)}" fill="var(--sign-shade)" opacity=".38"/>`
      + `<path d="${BODY}" fill="none" stroke="var(--sign-edge)" stroke-width=".7" stroke-linejoin="round" opacity=".8"/></g>`
    // выдавлено в листе: свет сверху слева, поэтому верхний край гнезда в тени, а нижний ловит свет
    // а след хвоста к концу мельчает
    : `<defs><linearGradient id="ig${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--nest-hi)"/><stop offset=".5" stop-color="var(--nest-mid)"/><stop offset="1" stop-color="var(--nest-lo)"/></linearGradient>`
      + `<linearGradient id="it${id}" gradientUnits="userSpaceOnUse" x1="40" y1="-2" x2="22" y2="21"><stop offset="0" stop-color="var(--nest-tail)" stop-opacity=".25"/><stop offset="1" stop-color="var(--nest-tail)" stop-opacity=".95"/></linearGradient></defs>`
      + `<g fill="var(--nest-edge)"><path d="${TRAIL.join('')}" transform="translate(.7 .8)" opacity=".16"/><path d="${BODY}" transform="translate(.8 1)" opacity=".34"/></g>`
      + `<path d="${TRAIL.join('')}" fill="url(#it${id})"/><path d="${BODY}" fill="url(#ig${id})"/>`;
  return svg;
}
