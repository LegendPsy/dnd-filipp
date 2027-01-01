// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/foe-mark.js
import { el } from './tabs/parts.js';
import { markGain } from '../core/offers.js';
import { markedBy } from '../core/foes.js';
import { actRec } from '../core/ctx.js';
import { artAttr } from './sign-art.js';
export function flagSign() {
    const i = el('i', 'tk-mk tk-mk-flag');
    i.innerHTML = `<svg${artAttr('foe')} viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.6v12.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.9 2h8.6l-2.7 3.3 2.7 3.3H4.9z" fill="currentColor"/></svg>`;
    return i;
}
export const foeOf = (ctx, a) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((f) => { var _a; return f.id === ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe); }); };
export const foesOn = (ctx, a) => markedBy(a).map((id) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((f) => f.id === id); }).filter(Boolean);
export const foeName = (f) => (!(f === null || f === void 0 ? void 0 : f.n) || /^Враг( \d+)?$/.test(f.n) ? '' : f.n);
export const marksNow = (ctx) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).flatMap((a) => foesOn(ctx, a).filter((f) => !f.down).map((f) => ({ ...a, opts: { ...a.opts, foe: f.id } }))); };
export const markOf = (ctx, id) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((a) => { var _a, _b, _c; return a.id === id && ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe) && foeOf(ctx, a) && ((_c = (_b = actRec(ctx.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.foe); }); };
export function markWho(ctx, a) {
    const on = foesOn(ctx, a), f = on[0];
    if (on.length > 1)
        return on.some((x) => x.down) ? 'один враг упал' : on.every(foeName) ? `на: ${on.map(foeName).join(', ')}` : 'на двух врагах';
    return (f === null || f === void 0 ? void 0 : f.down) ? 'враг упал' : foeName(f) ? `на: ${foeName(f)}` : 'на враге';
}
const GAIN = new WeakMap();
export function gainWords(ctx, a, foe) {
    const by = a.uid || a.with, key = `${by}|${foe}`;
    let m = GAIN.get(ctx.hero);
    if (!m)
        GAIN.set(ctx.hero, m = new Map());
    const was = m.get(key);
    if (was !== undefined)
        return was;
    const g = markGain(ctx.hero, { with: by, foe }, ctx.rules);
    const sum = new Map();
    const rest = [];
    for (const d of (g === null || g === void 0 ? void 0 : g.dice) || []) {
        const x = /^(\d*)d(\d+)$/.exec(d);
        if (x)
            sum.set(x[2], (sum.get(x[2]) || 0) + Number(x[1] || 1));
        else
            rest.push(d.replace(/d/g, 'к'));
    }
    const dmg = [...[...sum].map(([f, n]) => `${n}к${f}`), ...rest, ...(g && g.plus > 0 ? [String(g.plus)] : [])];
    const w = !g ? '' : [dmg.length ? `+${dmg.join(' + ')} к урону` : '', g.adv ? 'преимущество' : '', g.crit ? 'критический удар' : ''].filter(Boolean).join(', ');
    m.set(key, w);
    return w;
}
export function flagFor(ctx, a) {
    if (a.away)
        return '';
    for (const m of marksNow(ctx)) {
        const w = gainWords(ctx, a, m.opts.foe);
        if (w)
            return w;
    }
    return '';
}
export const flagMark = (w) => ({
    k: ('mark'), mark: flagSign, say: w, title: 'Метка на враге',
    text: `Флажок: на враге стоит ваша метка. ${w === 'метка стоит' ? 'Нажмите плитку, чтобы сменить врага или снять метку.' : `По отмеченному врагу: ${w}. Перед ударом выберите, по кому бьёте.`}`,
});
