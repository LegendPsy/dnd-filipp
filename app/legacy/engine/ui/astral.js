// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/astral.js
import { ASTRAL } from '../core/places.js';
import { listWords } from './words.js';
export const [ARMS, FACE, WAKE] = ASTRAL;
const actOf = (ctx, id) => (ctx.sheet.acts || []).find((a) => a.id === id);
export const monkLvl = (ctx) => { var _a; return ((_a = ctx.sheet.levels) === null || _a === void 0 ? void 0 : _a.monk) || 0; };
export const hasAstral = (ctx) => !!actOf(ctx, ARMS);
export function astralNow(ctx) {
    const on = (id) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((a) => a.id === id); };
    const wake = on(WAKE), arms = wake || on(ARMS), face = wake || on(FACE);
    return { wake, arms, face, body: arms && face && monkLvl(ctx) >= 11 };
}
export const astralLive = (n) => (n.wake ? WAKE : n.arms ? ARMS : n.face ? FACE : '');
export const partsN = (n) => (n.wake ? 'пробуждено' : listWords([n.arms ? 'руки' : '', n.face ? 'лик' : '', n.body ? 'торс' : ''].filter(Boolean)));
export function astralTile(ctx, a) {
    var _a;
    if (a.id !== ARMS)
        return null;
    const now = astralNow(ctx), on = partsN(now), r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a.ki, live = astralLive(now);
    return { n: 'Астральное тело', gist: on || 'призвать', res: on || !r ? null : { id: 'ki', r, price: 1 }, pay: [], more: [], spent: false, ...(live && live !== ARMS ? { live: ('act'), mat: live } : {}) };
}
export function atkName(ctx, a) {
    var _a;
    if (a.kind !== 'unarmed')
        return a.n || ((_a = ctx.rules.spells.get(a.with)) === null || _a === void 0 ? void 0 : _a.n) || a.with;
    return hasAstral(ctx) && astralNow(ctx).arms ? 'Астральные руки' : a.nat || 'Удар без оружия';
}
export function figure(p) {
    const c = (x) => (p[x] === 'go' ? ' is-go' : p[x] ? ' is-on' : '');
    const arm = '<path d="M73 55C90 54 99 44 103 27"/><path d="M75 62C94 66 107 60 114 46"/><path d="M73 69C88 78 103 79 113 71"/>';
    const hand = '<g class="h"><path d="M103 27l-5-9M103 27l1-11M103 27l7-8"/><path d="M114 46l-2-10M114 46l5-9M114 46l9-4"/><path d="M113 71l7-7M113 71l10-1M113 71l8 6"/></g>';
    return `<svg class="as-fig${p.wake ? ' is-wake' : ''}" viewBox="0 0 120 104" aria-hidden="true"><circle class="as-halo" cx="60" cy="50" r="46"/>
<g class="as-arm${c('arms')}">${arm}${hand}<g transform="matrix(-1 0 0 1 120 0)">${arm}${hand}</g></g>
<path class="as-man" d="M60 20a10 10 0 0 1 6 18c0 4 3 6 9 7 8 2 10 7 9 14l-3 17c14 4 22 9 22 15 0 5-8 7-17 7H34c-9 0-17-2-17-7 0-6 8-11 22-15l-3-17c-1-7 1-12 9-14 6-1 9-3 9-7a10 10 0 0 1 6-18z"/>
<g class="as-body${c('body')}"><path d="M44 47l16 6 16-6 4 10-6 21H46l-6-21z"/><path class="l" d="M60 53v25M47 60l13 5 13-5M48 69l12 4 12-4"/></g>
<g class="as-face${c('face')}"><path d="M46 16l6 5 8-11 8 11 6-5-2 19c-1 8-7 12-12 12s-11-4-12-12z"/><path class="l" d="M52 28l5 2M68 28l-5 2M56 38h8"/></g></svg>`;
}
