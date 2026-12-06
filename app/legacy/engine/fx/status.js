// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/fx/status.js
import * as D from '../format/dict.js';
export const FX_WAITS = 'ждёт авторского эффекта';
export const fxState = (entry) => (entry.fx ? 'ready' : 'waits');
export function fxQueue(rules) {
    const spells = [...rules.spells.values()];
    const acts = [...rules.acts.values()].map((x) => x.a);
    return {
        spells: spells.filter((s) => fxState(s) === 'waits').map((s) => ({ id: s.id, n: s.n, lvl: s.lvl })),
        acts: acts.filter((a) => fxState(a) === 'waits').map((a) => { var _a; return ({ id: a.id, n: (_a = a.n) !== null && _a !== void 0 ? _a : a.id }); }),
        total: { spells: spells.length, acts: acts.length },
    };
}
export const ANSWER = {
    roll: { how: 'dice' },
    'hp.hit': { how: 'body' },
    'hp.heal': { how: 'number', later: true },
    'hp.temp': { how: 'number', later: true },
    'hp.zero': { how: 'number', later: true },
    'death.save': { how: 'dice' },
    'death.stable': { how: 'number' },
    'death.dead': { how: 'number', later: true },
    'slot.spend': { how: 'number' },
    'slot.gain': { how: 'number' },
    'res.spend': { how: 'number' },
    'res.gain': { how: 'number' },
    cast: { how: 'number', later: true },
    'conc.start': { how: 'number', later: true },
    'conc.check': { how: 'dice' },
    'conc.break': { how: 'number', later: true },
    'act.on': { how: 'number', later: true },
    'act.off': { how: 'number' },
    'cond.on': { how: 'number', later: true },
    'cond.off': { how: 'number' },
    exh: { how: 'number', later: true },
    rest: { how: 'number' },
    level: { how: 'number', later: true },
    'item.on': { how: 'number' },
    'item.off': { how: 'number' },
    'form.in': { how: 'number', later: true },
    'form.out': { how: 'number', later: true },
    'summon.in': { how: 'number', later: true },
    'summon.out': { how: 'number' },
    'summon.hp': { how: 'number', later: true },
    'summon.cond': { how: 'number', later: true },
    'summon.order': { how: 'number' },
    'summon.turn': { how: 'number' },
    turn: { how: 'number' },
    surge: { how: 'dice', later: true },
    use: { how: 'number', later: true },
    mode: { how: 'number' },
    'item.add': { how: 'number' },
    'item.drop': { how: 'number' },
    'item.spend': { how: 'number' },
    'item.attune': { how: 'number' },
    'charge.spend': { how: 'number' },
    'charge.gain': { how: 'number' },
    money: { how: 'number' },
    cost: { how: 'number' },
    insp: { how: 'number' },
    'who.about': { how: 'number' },
    'book.copy': { how: 'number' },
    'foe.add': { how: 'number' },
    'foe.name': { how: 'number' },
    'foe.down': { how: 'number' },
    'foe.off': { how: 'number' },
    mark: { how: 'number', later: true },
    time: { how: 'number' },
    undo: { how: 'number' },
};
export const unanswered = () => Object.keys(D.EVENTS).filter((t) => !ANSWER[t]);
