// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/heal-full.js
import { alliesOf } from './allies.js';
const DICE = /\d*d\d/;
export function fullFor(c, spell) {
    const sh = c.sheet();
    const dying = spell && sh.hints.some((h) => h.k === 'heal.max' && h.ask.includes('target:dying'));
    const on = (c.st.act || []).filter((a) => { var _a, _b; return a.src === 'spell' && ((_b = (_a = c.rules.spells.get(a.id)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.healFull); });
    return {
        dying,
        lit: on.map((a) => a.id),
        allies: new Set([...on.flatMap((a) => { var _a; return ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.allies) || []; }), ...(dying ? alliesOf(c.st).filter((x) => x.hp && x.hp.cur <= 0).map((x) => x.id) : [])]),
        who: [...(dying ? ['у кого 0 хитов'] : []), ...on.map((a) => `кто под действием «${c.rules.spells.get(a.id).n}»`)],
    };
}
export const rollsHeal = (heal) => DICE.test(String(heal !== null && heal !== void 0 ? heal : ''));
export const topOfRoll = (e) => e.total + (e.dice || []).reduce((s, x) => s + (x.d - x.v), 0);
export const fullOpts = (opts) => (opts.self === 'full' ? { ...opts, self: false, full: true } : opts);
export function fullWord(c, full) {
    if (full.who.length !== 1)
        return 'На максимум';
    return full.dying ? 'У кого 0 хитов' : 'Кто под «Маяком»';
}
