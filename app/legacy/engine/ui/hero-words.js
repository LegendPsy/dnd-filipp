// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/hero-words.js
export const CLASS_N = {
    artificer: 'Изобретатель', barbarian: 'Варвар', bard: 'Бард', cleric: 'Жрец', druid: 'Друид', fighter: 'Воин',
    monk: 'Монах', paladin: 'Паладин', ranger: 'Следопыт', rogue: 'Плут', sorcerer: 'Чародей', warlock: 'Колдун',
    wizard: 'Волшебник',
};
export function heroLine(hero) {
    var _a;
    const lv = Array.isArray((_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.lv) ? hero.build.lv : [];
    if (!lv.length)
        return '';
    const by = new Map();
    for (const l of lv)
        by.set(l === null || l === void 0 ? void 0 : l.cls, (by.get(l === null || l === void 0 ? void 0 : l.cls) || 0) + 1);
    const name = (c) => (CLASS_N)[c] || c;
    const cls = by.size === 1 ? name([...by.keys()][0]) : [...by].map(([c, n]) => `${name(c)}\u00a0${n}`).join(', ');
    return `${lv.length} уровень · ${cls}`;
}
export function mainClass(hero) {
    var _a, _b;
    const lv = Array.isArray((_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.lv) ? hero.build.lv : [];
    const by = new Map();
    for (const l of lv)
        by.set(l === null || l === void 0 ? void 0 : l.cls, (by.get(l === null || l === void 0 ? void 0 : l.cls) || 0) + 1);
    return ((_b = [...by].sort((x, y) => y[1] - x[1])[0]) === null || _b === void 0 ? void 0 : _b[0]) || '';
}
