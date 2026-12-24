// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/feats/parts.js
import { SKILLS, ABILITY_NAMES } from '../../../engine/format/dict.js';
import { weapons } from '../../2014/items/weapons.js';
import { tools } from '../../2014/items/tools.js';
export const AB6 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
export const MENTAL = ['int', 'wis', 'cha'];
export const ALL_LISTS = ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'];
export const half = (...from) => ({ from, n: 1 });
export const abPick = (id, from = MENTAL) => ({
    id, n: 'Характеристика заклинаний',
    from: { opts: from.map((a) => ({ id: `${id}-${a}`, n: (ABILITY_NAMES)[a], data: { ab: a } })) },
});
export const sp = (id, ab, use, slots) => ({ id, how: 'innate', ab, ...(use ? { use: { n: 1, on: use } } : {}), ...(slots ? { slots: true } : {}) });
export const cantrip = (id, ab) => ({ id, how: 'known', ...(ab ? { ab } : {}) });
export const spellPick = (id, n, spells, o = {}) => ({
    id, n, from: { spells }, ...(o.count && o.count > 1 ? { count: o.count } : {}),
    ...(o.total ? { total: o.total } : {}), ...(o.swap ? { swap: o.swap } : {}), ...(o.ab ? { ab: o.ab } : {}), ...(o.use ? { use: { n: 1, on: o.use } } : {}), ...(o.slots ? { slots: o.slots } : {}), ...(o.ritual ? { ritual: o.ritual } : {}),
});
export const CASTER_CLASSES = [
    ['bard', 'Бард', 'cha'], ['cleric', 'Жрец', 'wis'], ['druid', 'Друид', 'wis'],
    ['sorcerer', 'Чародей', 'cha'], ['warlock', 'Колдун', 'cha'], ['wizard', 'Волшебник', 'int'],
];
export const expertise = (id) => ({
    id, n: 'Компетентность в навыке, которым вы владеете',
    from: { opts: Object.entries(SKILLS).map(([k, v]) => { var _a; return ({ id: `${id}-${k}`, n: (_a = (v).n) !== null && _a !== void 0 ? _a : v, mods: [{ k: `skill.exp.${k}` }] }); }) },
});
export const skillOrTool = (id, count) => ({
    id, n: 'Навыки или инструменты на выбор', count,
    from: {
        opts: [
            ...Object.entries(SKILLS).map(([k, v]) => { var _a; return ({ id: `${id}-${k}`, n: (_a = (v).n) !== null && _a !== void 0 ? _a : v, mods: [{ k: `skill.prof.${k}` }] }); }),
            ...tools.map((t) => ({ id: `${id}-${t.id}`, n: t.n, mods: [{ k: `prof.tool.${t.id}` }] })),
        ],
    },
});
export const skillOrToolPlain = (id, count) => {
    const c = skillOrTool(id, count);
    return { ...c, from: { opts: c.from.opts.map((o) => ({ ...o, id: o.id.slice(id.length + 1) })) } };
};
export const weaponPick = (id, count, cats = ['simple', 'martial']) => ({
    id, n: 'Оружие на выбор', count,
    from: { opts: weapons.filter((w) => w.weapon && cats.includes(w.weapon.cat)).map((w) => ({ id: `${id}-${w.id}`, n: w.n, mods: [{ k: `prof.weapon.${w.id}` }] })) },
});
export const pbUses = (id, cost, more = {}) => ({ id, cost, use: { n: 'pb', on: 'long' }, ...more });
