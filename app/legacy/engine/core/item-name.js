// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/item-name.js
export function itemName(rules, it) {
    var _a, _b, _c, _d, _e;
    const rec = it.id !== undefined ? rules.items.get(it.id) : undefined, n = (_b = (_a = rec === null || rec === void 0 ? void 0 : rec.n) !== null && _a !== void 0 ? _a : it.name) !== null && _b !== void 0 ? _b : 'Вещь';
    const b = it.base !== undefined && (rec === null || rec === void 0 ? void 0 : rec.base) && ((_d = (_c = rec.base.of) === null || _c === void 0 ? void 0 : _c.length) !== null && _d !== void 0 ? _d : 2) > 1 ? (_e = rules.items.get(it.base)) === null || _e === void 0 ? void 0 : _e.n : undefined;
    if (!b)
        return n;
    const plus = /^(?:Оружие|Доспех|Боеприпасы) (\+\d)$/.exec(n);
    if (!plus)
        return `${n}: ${b.toLowerCase()}`;
    const [thing, kind] = b.split(', ');
    return `${kind ? `${kind[0].toUpperCase()}${kind.slice(1)} ${thing.toLowerCase()}` : b} ${plus[1]}`;
}
