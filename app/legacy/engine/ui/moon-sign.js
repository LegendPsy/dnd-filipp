// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/moon-sign.js
const NS = 'http://www.w3.org/2000/svg';
let made = 0;
const C = { x: 30.5, y: 27.5 }, R = 14, C2 = { x: 24.6, y: 20.6 }, R2 = 11.2;
const D = Math.hypot(C.x - C2.x, C.y - C2.y), U = { x: (C.x - C2.x) / D, y: (C.y - C2.y) / D };
const A = (R2 * R2 - R * R + D * D) / (2 * D), H = Math.sqrt(R2 * R2 - A * A);
const M = { x: C2.x + U.x * A, y: C2.y + U.y * A };
const P = { x: M.x - U.y * H, y: M.y + U.x * H }, Q = { x: M.x + U.y * H, y: M.y - U.x * H };
const at = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
const arc = (s, back) => { const r = (H * H + s * s) / (2 * s); return `A${r.toFixed(2)} ${r.toFixed(2)} 0 ${s > r ? 1 : 0} ${back ? 1 : 0} ${at(back ? P : Q)}`; };
const OUT = D - A + R, INN = R2 - A, MID = (OUT + INN) / 2;
const BODY = `M${at(P)}${arc(OUT)}${arc(INN, true)}Z`;
const SHADE = `M${at(P)}${arc(OUT)}${arc(MID, true)}Z`;
const SLEEP = ([[14.4, 15.4, 7.8, 1], [5.6, 6, 5.8, .62]])
    .map(([x, y, w, o]) => `<path d="M${x} ${y}h${w}l${-w} ${(w * 1.06).toFixed(2)}h${w}" opacity="${o}"/>`).join('');
export const MOON = { x: C.x, y: C.y, r: R };
export function moonNest() {
    const id = String(++made), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 48 44');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><linearGradient id="mg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#08060c"/><stop offset=".5" stop-color="#15111c"/><stop offset="1" stop-color="#241e2e"/></linearGradient></defs>`
        + `<path d="${BODY}" transform="translate(.8 1)" fill="#cfc3e6" opacity=".34"/><path d="${BODY}" fill="url(#mg${id})"/>`;
    return svg;
}
export function moonSign() {
    const id = String(++made), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 48 44');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><linearGradient id="mg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#f6dca3"/><stop offset="1" stop-color="#cf9a48"/></linearGradient>`
        + `<radialGradient id="mh${id}"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".42"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient></defs>`
        + `<circle cx="${C.x + 1.5}" cy="${C.y + 1}" r="17" fill="url(#mh${id})"/>`
        + `<g class="is-z" fill="none" stroke="#f6dca3" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SLEEP}</g>`
        + `<g class="is-b"><path d="${BODY}" fill="#120d15" stroke="#120d15" stroke-width="2.4" stroke-linejoin="round" opacity=".6"/>`
        + `<path d="${BODY}" fill="url(#mg${id})"/><path d="${SHADE}" fill="#8a5a1e" opacity=".38"/>`
        + `<path d="${BODY}" fill="none" stroke="#ffeec2" stroke-width=".7" stroke-linejoin="round" opacity=".8"/></g>`;
    return svg;
}
