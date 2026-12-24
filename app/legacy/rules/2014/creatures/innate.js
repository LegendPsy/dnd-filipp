// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/innate.js
import { spells } from '../spells/index.js';
const BY_ID = new Map(spells.map((s) => [s.id, s]));
const AB = { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' };
const PER_DAY = ['', 'раз в день', 'дважды в день', 'трижды в день'];
const dice = (f, s, mod) => f.replace(/\(slot\)/g, String(s.lvl)).replace(/\(tier\)/g, '1').replace(/spell\.mod/g, String(mod));
export function innate(who, how, list, note = {}) {
    var _a, _b, _c;
    const out = { actions: [], bonus: [], reactions: [], traits: [] };
    const slow = [];
    for (const [per, ids] of Object.entries(list)) {
        const n = Number(per);
        for (const id of ids) {
            const s = BY_ID.get(id);
            if (!s)
                throw new Error(`врождённая магия ${who}: заклинания «${id}» нет`);
            const often = n ? PER_DAY[n] : 'сколько угодно раз';
            if (!['action', 'bonus', 'reaction'].includes(s.time)) {
                slow.push(`«${s.n}» (${often})`);
                continue;
            }
            const group = s.time === 'action' ? 'actions' : s.time === 'bonus' ? 'bonus' : 'reactions';
            const words = [`врождённая магия, ${often}`, s.conc ? 'держит концентрацию' : '', (_b = (_a = note[id]) !== null && _a !== void 0 ? _a : s.note) !== null && _b !== void 0 ? _b : ''].filter(Boolean);
            out[group].push({
                id: `${who}-${id}`, n: s.n, cost: s.time, ...(s.when ? { when: s.when } : {}),
                ...(s.range !== undefined ? { range: s.range } : {}), ...(s.area ? { area: s.area } : {}),
                ...(s.save ? { save: { ab: s.save.ab, dc: how.dc, ...(s.save.half ? { half: true } : {}) } } : {}),
                ...(s.dmg ? { dmg: s.dmg.map((d) => ({ d: dice(d.d, s, how.mod), t: d.t })) } : {}),
                ...(typeof s.heal === 'string' ? { heal: dice(s.heal, s, how.mod) } : {}),
                ...(n ? { use: { n, on: 'long' } } : {}),
                note: words.join('; '),
            });
        }
    }
    out.traits.push({
        id: `${who}-innate`, n: 'Врождённая магия',
        note: `накладывает без ячеек (${AB[how.ab]}, Сл ${how.dc}, ${(_c = how.comp) !== null && _c !== void 0 ? _c : 'без материальных компонентов'}): заклинания стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`,
    });
    return out;
}
