// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/insp-star.js
const NS = 'http://www.w3.org/2000/svg';
let made = 0;
const CX = 16, CY = 28.5, R = 13.4, IN = 5.9, TURN = 9;
export const STAR = { x: CX, y: CY, r: R, way: -52 * Math.PI / 180, tail: 40 };
const at = (i, r) => { const a = ((TURN - 90 + i * 36) * Math.PI) / 180; return [+(CX + r * Math.cos(a)).toFixed(2), +(CY + r * Math.sin(a)).toFixed(2)]; };
const tips = Array.from({ length: 10 }, (_, i) => at(i, i % 2 ? IN : R));
const BODY = 'M' + tips.map((p) => p.join(' ')).join('L') + 'Z';
const facets = (side) => [0, 2, 4, 6, 8].map((i) => `M${CX} ${CY}L${tips[i].join(' ')}L${tips[(i + side + 10) % 10].join(' ')}Z`).join('');
const TRAIL = ['M24 24L40.5 -2.5L19 20Z', 'M17 18L27.5 1L13 16.5Z', 'M27.5 29.5L42 11.5L25 25Z'];
export function starSign(on) {
    const id = String(++made), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 48 44');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = on
        ? `<defs><linearGradient id="ig${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#f6dca3"/><stop offset="1" stop-color="#cf9a48"/></linearGradient>`
            + `<linearGradient id="it${id}" gradientUnits="userSpaceOnUse" x1="40" y1="-2" x2="20" y2="23.5"><stop offset="0" stop-color="#f6dca3" stop-opacity="0"/><stop offset="1" stop-color="#ffe9b8" stop-opacity=".95"/></linearGradient>`
            + `<radialGradient id="ih${id}"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".42"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient></defs>`
            + `<circle cx="${CX}" cy="${CY}" r="17" fill="url(#ih${id})"/>`
            + `<path class="is-t" d="${TRAIL.join('')}" fill="url(#it${id})"/>`
            + `<g class="is-b"><path d="${BODY}" fill="#120d15" stroke="#120d15" stroke-width="2.4" stroke-linejoin="round" opacity=".6"/>`
            + `<path d="${BODY}" fill="url(#ig${id})"/><path d="${facets(1)}" fill="#8a5a1e" opacity=".38"/>`
            + `<path d="${BODY}" fill="none" stroke="#ffeec2" stroke-width=".7" stroke-linejoin="round" opacity=".8"/></g>`
        : `<defs><linearGradient id="ig${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#08060c"/><stop offset=".5" stop-color="#15111c"/><stop offset="1" stop-color="#241e2e"/></linearGradient>`
            + `<linearGradient id="it${id}" gradientUnits="userSpaceOnUse" x1="40" y1="-2" x2="22" y2="21"><stop offset="0" stop-color="#0c0911" stop-opacity=".25"/><stop offset="1" stop-color="#0c0911" stop-opacity=".95"/></linearGradient></defs>`
            + `<g fill="#cfc3e6"><path d="${TRAIL.join('')}" transform="translate(.7 .8)" opacity=".16"/><path d="${BODY}" transform="translate(.8 1)" opacity=".34"/></g>`
            + `<path d="${TRAIL.join('')}" fill="url(#it${id})"/><path d="${BODY}" fill="url(#ig${id})"/>`;
    return svg;
}
