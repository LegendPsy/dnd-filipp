// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/innate.js
import { spells } from '../spells/index.js';
const BY_ID = new Map(spells.map((s) => [s.id, s]));
const AB = { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' };
const PER_DAY = ['', 'раз в день', 'дважды в день', 'трижды в день'];
const dice = (f, lvl, mod, tier) => f
    .replace(/\((?:(\d+)\*)?(slot|tier)([+-]\d+)?\)/g, (_, k, w, add) => String(Number(k !== null && k !== void 0 ? k : 1) * (w === 'slot' ? lvl : tier) + Number(add !== null && add !== void 0 ? add : 0)))
    .replace(/spell\.mod/g, String(mod));
export function plate(who, s, how, o) {
    var _a, _b, _c, _d;
    const time = o.quick ? 'action' : s.time;
    if (!['action', 'bonus', 'reaction'].includes(time))
        return null;
    const group = time === 'action' ? 'actions' : time === 'bonus' ? 'bonus' : 'reactions';
    const lvl = (_a = o.lvl) !== null && _a !== void 0 ? _a : s.lvl;
    const words = [o.words, s.conc ? 'держит концентрацию' : '', (_c = (_b = o.note) !== null && _b !== void 0 ? _b : s.note) !== null && _c !== void 0 ? _c : ''].filter(Boolean);
    return {
        group,
        act: {
            id: `${who}-${s.id}`, n: s.n, cost: time, ...(s.when ? { when: s.when } : {}),
            ...(s.atk && how.hit !== undefined ? { atk: s.atk, hit: how.hit } : {}),
            ...(s.range !== undefined ? { range: s.range } : {}), ...(s.area ? { area: s.area } : {}),
            ...(s.save ? { save: { ab: s.save.ab, dc: how.dc, ...(s.save.half ? { half: true } : {}) } } : {}),
            ...(s.dmg ? { dmg: s.dmg.map((d) => { var _a; return ({ d: dice(d.d, lvl, how.mod, (_a = how.tier) !== null && _a !== void 0 ? _a : 1), t: d.t }); }) } : {}),
            ...(typeof s.heal === 'string' ? { heal: dice(s.heal, lvl, how.mod, (_d = how.tier) !== null && _d !== void 0 ? _d : 1) } : {}),
            ...(o.use ? { use: o.use } : {}),
            note: words.join('; '),
        },
    };
}
const spellOf = (who, id) => {
    const s = BY_ID.get(id);
    if (!s)
        throw new Error(`магия ${who}: заклинания «${id}» нет`);
    return s;
};
export function innate(who, how, list, note = {}, quick = []) {
    var _a;
    const out = { actions: [], bonus: [], reactions: [], traits: [] };
    const slow = [];
    for (const [per, ids] of Object.entries(list)) {
        const n = Number(per);
        const often = n ? PER_DAY[n] : 'сколько угодно раз';
        for (const id of ids) {
            const s = spellOf(who, id);
            const p = plate(who, s, how, { words: `врождённая магия, ${often}`, note: note[id], quick: quick.includes(id), ...(n ? { use: { n, on: 'long' } } : {}) });
            if (p)
                out[(p.group)].push(p.act);
            else
                slow.push(`«${s.n}» (${often})`);
        }
    }
    out.traits.push({
        id: `${who}-innate`, n: 'Врождённая магия',
        note: `накладывает без ячеек (${AB[how.ab]}, Сл ${how.dc}, ${(_a = how.comp) !== null && _a !== void 0 ? _a : 'без материальных компонентов'}): заклинания стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`,
    });
    return out;
}
export function caster(who, how, list, note = {}) {
    const out = { actions: [], bonus: [], reactions: [], traits: [] };
    const slow = [];
    const slots = [];
    const by = { ...how, tier: how.lvl >= 17 ? 4 : how.lvl >= 11 ? 3 : how.lvl >= 5 ? 2 : 1 };
    for (const [lv, row] of Object.entries(list)) {
        const lvl = Number(lv);
        if (lvl)
            slots.push(`${lvl} круга ${row.n}`);
        for (const id of row.ids) {
            const s = spellOf(who, id);
            const p = plate(who, s, by, { lvl, words: lvl ? `ячейка ${lvl} круга` : 'заговор', note: note[id] });
            if (p)
                out[(p.group)].push(p.act);
            else
                slow.push(`«${s.n}»`);
        }
    }
    out.traits.push({
        id: `${who}-casts`, n: 'Заклинания',
        note: `заклинатель ${how.lvl} уровня (${AB[how.ab]}, Сл ${how.dc}); ячейки: ${slots.join(', ')}, счёт за вами, возвращаются после ${how.pact ? 'короткого' : 'продолжительного'} отдыха; заклинания стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`,
    });
    return out;
}
