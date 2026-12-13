// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/parts.js
export const AB6 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
export const except = (...not) => AB6.filter((a) => !not.includes(a));
export const dark = (p, ft = 60) => ({
    id: `${p}-darkvision`,
    n: ft > 60 ? 'Превосходное тёмное зрение' : 'Тёмное зрение',
    en: ft > 60 ? 'Superior Darkvision' : 'Darkvision',
    mods: [{ k: 'sense.darkvision', v: ft }],
});
export const resist = (id, n, en, dmg) => ({ id, n, en, mods: [].concat((dmg)).map((d) => ({ k: `res.${d}` })) });
export const weapons = (id, n, en, weapons) => ({ id, n, en, mods: weapons.map((w) => ({ k: `prof.weapon.${w}` })) });
export const tools = (id, n, en, tools) => ({ id, n, en, mods: tools.map((t) => ({ k: `prof.tool.${t}` })) });
export const skills = (id, n, en, skills) => ({ id, n, en, mods: skills.map((s) => ({ k: `skill.prof.${s}` })) });
export const sp = (id, ab, o = {}) => {
    const g = ({ id, how: 'innate', ab });
    if (o.at)
        g.at = o.at;
    if (o.slot)
        g.slot = o.slot;
    if (o.use)
        g.use = { n: 1, on: o.use };
    return g;
};
export const once = (id, ab, at, slot) => sp(id, ab, { at, slot, use: 'long' });
export const d4 = (id, n, en, note, skills) => ({
    id, n, en, mods: skills.map((s) => ({ k: `skill.${s}`, v: '1d4' })), note,
});
export const plus = (id, n, from = AB6) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from, n } });
export const anyLang = (id, count = 1) => ({ id, n: count > 1 ? 'Языки на выбор' : 'Язык на выбор', from: { langs: ('any') }, count });
export const markSpells = (id, n) => ({
    id, n: `Заклинания метки (${n})`, en: 'Spells of the Mark',
    note: 'если есть «Использование заклинаний» или «Магия договора», заклинания метки добавляются в список класса; таблица метки — в книге Эберрона (ждёт тредов классов)',
});
export const flexPlus = (id) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from: AB6, n: 3, flex: true } });
export const sizeChoice = (id) => ({
    id, n: 'Размер',
    from: { opts: [{ id: 'small', n: 'Маленький', en: 'Small' }, { id: 'medium', n: 'Средний', en: 'Medium', mods: [{ k: 'size', v: 1 }] }] },
});
